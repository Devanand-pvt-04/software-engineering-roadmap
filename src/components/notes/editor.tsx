"use client";

import { useEffect, useRef } from "react";
import { EditorState, EditorSelection, Compartment, StateEffect, StateField, type Extension } from "@codemirror/state";
import { EditorView, keymap, placeholder as cmPlaceholder, drawSelection, dropCursor, highlightActiveLine, Decoration, ViewPlugin, showTooltip, type DecorationSet, type Tooltip, type ViewUpdate } from "@codemirror/view";
import { RangeSetBuilder } from "@codemirror/state";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { searchKeymap, highlightSelectionMatches } from "@codemirror/search";
import { autocompletion, completionKeymap, closeBrackets, closeBracketsKeymap, type CompletionContext, type CompletionResult } from "@codemirror/autocomplete";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { languages } from "@codemirror/language-data";
import { HighlightStyle, syntaxHighlighting, indentOnInput, bracketMatching, syntaxTree, foldGutter, foldKeymap, codeFolding } from "@codemirror/language";
import { tags as t } from "@lezer/highlight";
import { SNIPPETS } from "@/lib/notes/templates";
import { FORMATS, FORMAT, isMac, keyLabel, type FormatId } from "@/lib/notes/shortcuts";
import { livePreview } from "./live-preview";

export interface EditorApi {
  /** Inserts text at the cursor. "|" in the text marks where the cursor ends up. `block` puts it on its own line. */
  insert: (text: string, block?: boolean) => void;
  /** Wraps the selection (or a placeholder word) in before/after. */
  wrap: (before: string, after?: string, fallback?: string) => void;
  /** Adds a prefix to each selected line (toggles it off if all have it). */
  linePrefix: (prefix: string) => void;
  /** Applies a formatting action from the shortcuts table. */
  format: (id: FormatId) => void;
  focus: () => void;
  gotoLine: (line: number) => void;
  /** Replaces a whole range of text, e.g. a sketch link. */
  replace: (from: string, to: string) => void;
}

const theme = EditorView.theme({
  "&": { fontSize: "15px", backgroundColor: "transparent", color: "var(--text)", height: "100%" },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": { fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif", lineHeight: "1.7", overflow: "auto" },
  ".cm-underline": { textDecoration: "underline", textUnderlineOffset: "3px" },
  ".cm-line.cm-codeline": { fontFamily: "var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: "13.5px", marginLeft: "12px", marginRight: "12px", paddingLeft: "14px", paddingRight: "14px" },
  ".cm-line.cm-codeline-first": { borderTopLeftRadius: "10px", borderTopRightRadius: "10px", paddingTop: "4px", fontSize: "12px" },
  ".cm-line.cm-codeline-last": { borderBottomLeftRadius: "10px", borderBottomRightRadius: "10px", paddingBottom: "4px", fontSize: "12px" },
  ".cm-codeline .cm-selectionMatch": { backgroundColor: "rgb(130 170 255 / .25)" },
  ".cm-inline-code": { fontFamily: "var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: "0.88em", fontWeight: "500", color: "var(--code-inline)", backgroundColor: "var(--code-inline-bg)", borderRadius: "5px", padding: "0.1em 0.3em" },
  ".cm-content": { padding: "14px 0 40vh", caretColor: "var(--accent)", maxWidth: "100%" },
  ".cm-line": { padding: "0 16px" },
  ".cm-cursor": { borderLeftColor: "var(--accent)", borderLeftWidth: "2px" },
  ".cm-selectionBackground, &.cm-focused .cm-selectionBackground, ::selection": { backgroundColor: "var(--accent-soft) !important" },
  ".cm-activeLine": { backgroundColor: "color-mix(in srgb, var(--panel-2) 60%, transparent)" },
  ".cm-placeholder": { color: "var(--muted)", fontStyle: "italic" },
  ".cm-tooltip": { border: "1px solid var(--border)", background: "var(--panel)", borderRadius: "10px", overflow: "hidden", boxShadow: "0 8px 24px rgb(0 0 0 / .12)" },
  ".cm-tooltip-autocomplete > ul": { fontFamily: "var(--font-geist-sans), system-ui, sans-serif", maxHeight: "16em" },
  ".cm-tooltip-autocomplete > ul > li": { padding: "4px 10px !important", lineHeight: "1.5" },
  ".cm-tooltip-autocomplete > ul > li[aria-selected]": { background: "var(--accent-soft)", color: "var(--text)" },
  ".cm-completionDetail": { color: "var(--muted)", fontStyle: "normal", marginLeft: "0.8em", fontSize: "12px" },
  ".cm-completionIcon": { display: "none" },
  ".cm-panels": { background: "var(--panel-2)", color: "var(--text)", borderColor: "var(--border)" },
  ".cm-panel.cm-search": { padding: "6px 10px", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" },
  ".cm-panel.cm-search input, .cm-panel.cm-search button": { fontSize: "13px", borderRadius: "6px", border: "1px solid var(--border)", background: "var(--panel)", color: "var(--text)", padding: "2px 8px" },
  ".cm-searchMatch": { backgroundColor: "var(--warn-soft)", outline: "1px solid var(--warn)" },
  ".cm-selectionMatch": { backgroundColor: "var(--accent-soft)" },
});

const highlight = HighlightStyle.define([
  { tag: t.heading1, fontWeight: "700", fontSize: "1.3em", color: "var(--text)" },
  { tag: t.heading2, fontWeight: "700", fontSize: "1.15em", color: "var(--text)" },
  { tag: [t.heading3, t.heading4, t.heading5, t.heading6], fontWeight: "700", color: "var(--text)" },
  { tag: t.strong, fontWeight: "700" },
  { tag: t.emphasis, fontStyle: "italic" },
  { tag: t.strikethrough, textDecoration: "line-through" },
  { tag: t.link, color: "var(--accent)" },
  { tag: t.url, color: "var(--muted)" },
  { tag: [t.processingInstruction, t.contentSeparator, t.meta], color: "var(--muted)" },
  { tag: t.quote, color: "var(--muted)", fontStyle: "italic" },
  { tag: t.keyword, color: "var(--hl-kw, #cf222e)" },
  { tag: [t.string, t.special(t.string), t.regexp], color: "var(--hl-str, #0a3069)" },
  { tag: [t.number, t.bool, t.null, t.atom], color: "var(--hl-num, #0550ae)" },
  { tag: [t.comment, t.lineComment, t.blockComment], color: "var(--hl-com, #6e7781)", fontStyle: "italic" },
  { tag: [t.function(t.variableName), t.function(t.propertyName), t.function(t.definition(t.variableName))], color: "var(--hl-fn, #8250df)" },
  { tag: [t.className, t.typeName, t.namespace, t.standard(t.variableName)], color: "var(--hl-type, var(--hl-fn, #8250df))" },
  { tag: [t.propertyName, t.attributeName, t.tagName, t.definition(t.propertyName)], color: "var(--hl-var, #953800)" },
  { tag: [t.annotation, t.modifier, t.operatorKeyword, t.self], color: "var(--hl-meta, var(--hl-kw, #cf222e))" },
  { tag: [t.operator, t.derefOperator], color: "var(--hl-meta, inherit)" },
]);

// Fenced code blocks look like a small dark code window, like the rendered note; `inline code` gets a tinted chip.
const codeLine = Decoration.line({ class: "cm-codeline" });
const codeFirst = Decoration.line({ class: "cm-codeline cm-codeline-first" });
const codeLast = Decoration.line({ class: "cm-codeline cm-codeline-last" });
const codeOnly = Decoration.line({ class: "cm-codeline cm-codeline-first cm-codeline-last" });
const inlineCode = Decoration.mark({ class: "cm-inline-code" });
function codeLines(view: EditorView): DecorationSet {
  const b = new RangeSetBuilder<Decoration>();
  const { doc } = view.state;
  for (const { from, to } of view.visibleRanges)
    syntaxTree(view.state).iterate({
      from,
      to,
      enter: (n) => {
        if (n.name === "InlineCode") {
          b.add(n.from, n.to, inlineCode);
          return false;
        }
        if (n.name !== "FencedCode") return;
        const first = doc.lineAt(n.from).number;
        const last = doc.lineAt(n.to).number;
        for (let l = first; l <= last; l++) {
          const line = doc.line(l);
          b.add(line.from, line.from, first === last ? codeOnly : l === first ? codeFirst : l === last ? codeLast : codeLine);
        }
        return false;
      },
    });
  return b.finish();
}
const codeLinePlugin = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;
    constructor(v: EditorView) {
      this.decorations = codeLines(v);
    }
    update(u: ViewUpdate) {
      if (u.docChanged || u.viewportChanged || syntaxTree(u.startState) !== syntaxTree(u.state)) this.decorations = codeLines(u.view);
    }
  },
  { decorations: (v) => v.decorations },
);

function wrapCmd(view: EditorView, before: string, after = before, fallback = "text") {
  view.dispatch(
    view.state.changeByRange((r) => {
      const text = view.state.sliceDoc(r.from, r.to);
      // Already wrapped just outside the selection (e.g. the word inside **bold**): unwrap.
      if (view.state.sliceDoc(r.from - before.length, r.from) === before && view.state.sliceDoc(r.to, r.to + after.length) === after && r.from >= before.length) {
        return { changes: [{ from: r.from - before.length, to: r.from, insert: "" }, { from: r.to, to: r.to + after.length, insert: "" }], range: EditorSelection.range(r.from - before.length, r.to - before.length) };
      }
      if (text.startsWith(before) && text.endsWith(after) && text.length >= before.length + after.length) {
        const inner = text.slice(before.length, text.length - after.length);
        return { changes: { from: r.from, to: r.to, insert: inner }, range: EditorSelection.range(r.from, r.from + inner.length) };
      }
      const inner = text || fallback;
      return { changes: { from: r.from, to: r.to, insert: before + inner + after }, range: EditorSelection.range(r.from + before.length, r.from + before.length + inner.length) };
    }),
  );
  view.focus();
  return true;
}

function insertCmd(view: EditorView, text: string, block = false) {
  const { state } = view;
  const r = state.selection.main;
  let ins = text;
  if (block) {
    const line = state.doc.lineAt(r.from);
    const before = state.sliceDoc(line.from, r.from);
    if (before.trim()) ins = "\n\n" + ins;
    else if (line.number > 1 && state.doc.line(line.number - 1).text.trim()) ins = "\n" + ins;
    const lineAfter = state.doc.lineAt(r.to);
    if (state.sliceDoc(r.to, lineAfter.to).trim()) ins += "\n";
  }
  const caret = ins.indexOf("|");
  ins = ins.replace("|", "");
  view.dispatch({ changes: { from: r.from, to: r.to, insert: ins }, selection: { anchor: r.from + (caret < 0 ? ins.length : caret) }, scrollIntoView: true });
  view.focus();
}

// A list or quote marker at the start of a line (after any indent).
const BLOCK_MARK = /^(\s*)(- \[[ xX]\] |[-*+] \[[ xX]\] |[-*+] |\d+[.)] |> ?)/;

function selectedLines(view: EditorView) {
  const { state } = view;
  const lines = new Set<number>();
  for (const r of state.selection.ranges) for (let l = state.doc.lineAt(r.from).number; l <= state.doc.lineAt(r.to).number; l++) lines.add(l);
  return [...lines].map((n) => state.doc.line(n));
}

/** Turns the selected lines into a list or quote, switching from another kind, or back to plain text if they already are one. */
function prefixCmd(view: EditorView, prefix: string) {
  const all = selectedLines(view);
  const kind = (t: string) => {
    const m = BLOCK_MARK.exec(t)?.[2] ?? "";
    return /^\d/.test(m) ? "1. " : /\[/.test(m) ? "- [ ] " : /^[-*+]/.test(m) ? "- " : m.startsWith(">") ? "> " : "";
  };
  const has = all.every((l) => kind(l.text) === prefix);
  let n = 0;
  view.dispatch({
    changes: all.map((l) => {
      const m = BLOCK_MARK.exec(l.text);
      const indent = m?.[1] ?? /^\s*/.exec(l.text)![0];
      const from = l.from + indent.length;
      const to = m ? l.from + m[0].length : from;
      if (has) return { from, to, insert: "" };
      if (!l.text.trim() && all.length > 1) return { from, to };
      n++;
      return { from, to, insert: prefix === "1. " ? `${n}. ` : prefix };
    }),
  });
  view.focus();
  return true;
}

/** Sets the selected lines to a heading level (0 = normal text); the same level again turns it off. */
function headingCmd(view: EditorView, level: number) {
  const all = selectedLines(view);
  const cur = (t: string) => /^(#{1,6})\s/.exec(t)?.[1].length ?? 0;
  const off = level === 0 || all.every((l) => cur(l.text) === level);
  view.dispatch({
    changes: all.map((l) => {
      const m = /^#{1,6}\s+/.exec(l.text);
      return { from: l.from, to: l.from + (m?.[0].length ?? 0), insert: off ? "" : "#".repeat(level) + " " };
    }),
  });
  view.focus();
  return true;
}

function formatCmd(view: EditorView, id: FormatId): boolean {
  switch (id) {
    case "bold":
      return wrapCmd(view, "**");
    case "italic":
      return wrapCmd(view, "_");
    case "underline":
      return wrapCmd(view, "++");
    case "strike":
      return wrapCmd(view, "~~");
    case "highlight":
      return wrapCmd(view, "==");
    case "code":
      return wrapCmd(view, "`", "`", "code");
    case "link":
      return wrapCmd(view, "[", "](https://)", "link");
    case "wiki":
      return wrapCmd(view, "[[", "]]", "Note title");
    case "math":
      return wrapCmd(view, "$", "$", "O(n \\log n)");
    case "h1":
    case "h2":
    case "h3":
      return headingCmd(view, Number(id[1]));
    case "paragraph":
      return headingCmd(view, 0);
    case "bullet":
      return prefixCmd(view, "- ");
    case "numbered":
      return prefixCmd(view, "1. ");
    case "task":
      return prefixCmd(view, "- [ ] ");
    case "quote":
      return prefixCmd(view, "> ");
    case "codeblock": {
      const r = view.state.selection.main;
      if (r.empty) {
        insertCmd(view, "```java\n|\n```", true);
        return true;
      }
      // Fence whole lines around the selection.
      const from = view.state.doc.lineAt(r.from).from;
      const to = view.state.doc.lineAt(r.to).to;
      const fence = "```\n" + view.state.sliceDoc(from, to) + "\n```";
      view.dispatch({ changes: { from, to, insert: fence }, selection: { anchor: from + fence.length }, scrollIntoView: true });
      view.focus();
      return true;
    }
    case "card":
      insertCmd(view, "Q: |\nA: ", true);
      return true;
  }
}

// ---- Tables: Tab and Shift+Tab move between cells; Tab in the last cell adds a row.
const isRow = (t: string) => /^\s*\|/.test(t);
const isRule = (t: string) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(t);
/** [from, to] of each cell's text (trimmed) on a table line, relative to the line start. */
function cells(t: string): [number, number][] {
  const pipes: number[] = [];
  for (let i = 0; i < t.length; i++) if (t[i] === "|" && t[i - 1] !== "\\") pipes.push(i);
  const out: [number, number][] = [];
  for (let k = 0; k + 1 < pipes.length; k++) {
    let a = pipes[k] + 1;
    let b = pipes[k + 1];
    while (a < b && t[a] === " ") a++;
    while (b > a && t[b - 1] === " ") b--;
    out.push([a, b]);
  }
  return out;
}

function tableTab(view: EditorView, dir: 1 | -1): boolean {
  const { state } = view;
  const r = state.selection.main;
  const line = state.doc.lineAt(r.head);
  if (!isRow(line.text) || state.selection.ranges.length > 1) return false;
  const select = (ln: { from: number; text: string }, i: number) => {
    const c = cells(ln.text);
    const [a, b] = c[Math.max(0, Math.min(i, c.length - 1))];
    view.dispatch({ selection: EditorSelection.range(ln.from + a, ln.from + b), scrollIntoView: true });
    return true;
  };
  const here = cells(line.text);
  const col = here.findIndex(([, b], i) => r.head - line.from <= b || i === here.length - 1);
  if (col < 0) return false;
  const step = (n: number) => {
    let ln = n;
    while (ln >= 1 && ln <= state.doc.lines && isRule(state.doc.line(ln).text)) ln += dir;
    return ln >= 1 && ln <= state.doc.lines && isRow(state.doc.line(ln).text) ? state.doc.line(ln) : null;
  };
  if (dir === 1 && col + 1 < here.length) return select(line, col + 1);
  if (dir === -1 && col > 0) return select(line, col - 1);
  const next = step(line.number + dir);
  if (next) return select(next, dir === 1 ? 0 : cells(next.text).length - 1);
  if (dir === -1) return true;
  // Past the last cell of the last row: add a row.
  const row = "\n|" + "  |".repeat(here.length);
  view.dispatch({ changes: { from: line.to, insert: row }, selection: { anchor: line.to + 3 }, scrollIntoView: true });
  return true;
}

// ---- A small formatting bar above selected text, like Notion's.
const BUBBLE: { id: FormatId; text: string; style?: string }[] = [
  { id: "bold", text: "B", style: "font-weight:700" },
  { id: "italic", text: "I", style: "font-style:italic;font-family:Georgia,serif" },
  { id: "underline", text: "U", style: "text-decoration:underline" },
  { id: "strike", text: "S", style: "text-decoration:line-through" },
  { id: "highlight", text: "H", style: "background:var(--warn-soft);border-radius:3px;padding:0 3px" },
  { id: "code", text: "</>", style: "font-family:var(--font-geist-mono),monospace;font-size:11px" },
  { id: "link", text: "Link" },
  { id: "h2", text: "H2" },
  { id: "bullet", text: "List" },
];

function bubbleTip(state: EditorState): readonly Tooltip[] {
  const r = state.selection.main;
  if (r.empty || state.selection.ranges.length > 1) return [];
  return [
    {
      pos: r.from,
      end: r.to,
      above: true,
      arrow: false,
      create: (view) => {
        const dom = document.createElement("div");
        dom.className = "cm-bubble";
        dom.setAttribute("role", "toolbar");
        dom.setAttribute("aria-label", "Format selection");
        const mac = isMac();
        for (const b of BUBBLE) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.textContent = b.text;
          if (b.style) btn.setAttribute("style", b.style);
          const label = `${FORMAT[b.id].label} (${keyLabel(FORMAT[b.id].key, mac)})`;
          btn.title = label;
          btn.setAttribute("aria-label", label);
          btn.addEventListener("mousedown", (e) => e.preventDefault());
          btn.addEventListener("click", () => formatCmd(view, b.id));
          dom.appendChild(btn);
        }
        return { dom, offset: { x: 0, y: 6 } };
      },
    },
  ];
}

// Shown once the mouse is released, so it doesn't jump around while dragging a selection.
const dragging = StateField.define<boolean>({
  create: () => false,
  update: (v, tr) => {
    for (const e of tr.effects) if (e.is(setDragging)) return e.value;
    return v;
  },
});
const setDragging = StateEffect.define<boolean>();
const bubbleField = StateField.define<readonly Tooltip[]>({
  create: bubbleTip,
  update: (tips, tr) => (tr.state.field(dragging) ? [] : tr.docChanged || tr.selection || tr.effects.some((e) => e.is(setDragging)) ? bubbleTip(tr.state) : tips),
  provide: (f) => showTooltip.computeN([f], (s) => s.field(f)),
});
const bubble: Extension = [
  dragging,
  bubbleField,
  EditorView.domEventHandlers({
    mousedown: (e, v) => {
      if (e.button !== 0) return false;
      v.dispatch({ effects: setDragging.of(true) });
      const up = () => {
        document.removeEventListener("mouseup", up);
        v.dispatch({ effects: setDragging.of(false) });
      };
      document.addEventListener("mouseup", up);
      return false;
    },
  }),
  EditorView.theme({
    ".cm-tooltip.cm-tooltip-above:has(.cm-bubble), .cm-tooltip:has(> .cm-bubble)": { border: "1px solid var(--border)", borderRadius: "10px", background: "var(--panel)", boxShadow: "0 6px 20px rgb(0 0 0 / .14)" },
    ".cm-bubble": { display: "flex", gap: "1px", padding: "3px" },
    ".cm-bubble button": { minWidth: "28px", height: "28px", padding: "0 6px", borderRadius: "6px", fontSize: "13px", color: "var(--text)", background: "transparent", border: "0", cursor: "pointer", fontFamily: "var(--font-geist-sans), system-ui, sans-serif" },
    ".cm-bubble button:hover": { background: "var(--panel-2)" },
  }),
];

// ---- Folding: headings fold their section, lists and code blocks fold too.
const folding: Extension = [
  codeFolding({ placeholderText: "…" }),
  foldGutter({
    markerDOM: (open) => {
      const s = document.createElement("span");
      s.className = "cm-fold-mark";
      s.textContent = open ? "▾" : "▸";
      s.title = open ? "Fold" : "Unfold";
      return s;
    },
  }),
  EditorView.theme({
    ".cm-gutters": { background: "transparent", border: "0", color: "var(--muted)" },
    ".cm-foldGutter": { width: "18px" },
    ".cm-foldGutter .cm-gutterElement": { display: "flex", justifyContent: "center", cursor: "pointer" },
    ".cm-fold-mark": { opacity: "0", transition: "opacity .12s", fontSize: "12px" },
    "&:hover .cm-fold-mark": { opacity: ".45" },
    ".cm-gutterElement:hover .cm-fold-mark, .cm-fold-mark[title=Unfold]": { opacity: "1" },
    ".cm-foldPlaceholder": { background: "var(--panel-2)", border: "1px solid var(--border)", color: "var(--muted)", borderRadius: "5px", padding: "0 6px", margin: "0 4px" },
  }),
];

export function NoteEditor({
  value,
  onChange,
  apiRef,
  titles,
  tags,
  onFiles,
  placeholder = "Start writing… type / for blocks, [[ to link a note, # for a tag",
  className = "",
  autoFocus,
  live = true,
}: {
  value: string;
  onChange: (v: string) => void;
  apiRef?: React.RefObject<EditorApi | null>;
  titles: () => string[];
  tags: () => string[];
  /** Pasted or dropped image files. Resolve with Markdown to insert. */
  onFiles?: (files: File[]) => Promise<string>;
  placeholder?: string;
  className?: string;
  autoFocus?: boolean;
  /** Hide Markdown symbols except on the line being edited. */
  live?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const liveConf = useRef(new Compartment());
  const view = useRef<EditorView | null>(null);
  const emitted = useRef(value);
  const cb = useRef({ onChange, titles, tags, onFiles });
  useEffect(() => {
    cb.current = { onChange, titles, tags, onFiles };
  });

  useEffect(() => {
    if (!host.current) return;
    const complete = (ctx: CompletionContext): CompletionResult | null => {
      const wiki = ctx.matchBefore(/\[\[[^\]\n]*/);
      if (wiki) {
        const close = ctx.state.sliceDoc(ctx.pos, ctx.pos + 2) === "]]";
        return {
          from: wiki.from + 2,
          options: cb.current.titles().map((t) => ({ label: t, apply: close ? t : t + "]]", detail: "note" })),
          validFor: /^[^\]\n]*$/,
        };
      }
      const tag = ctx.matchBefore(/(^|[\s(])#[\w/-]*/);
      if (tag && !/^#{1,6}\s/.test(ctx.state.doc.lineAt(ctx.pos).text)) {
        const start = tag.text.indexOf("#");
        const word = tag.text.slice(start + 1);
        if (!word && !ctx.explicit) return null;
        return { from: tag.from + start + 1, options: cb.current.tags().map((x) => ({ label: x, detail: "tag" })), validFor: /^[\w/-]*$/ };
      }
      const slash = ctx.matchBefore(/^\s*\/[\w-]*$/);
      if (slash) {
        const from = slash.from + slash.text.indexOf("/");
        return {
          from,
          filter: false,
          options: SNIPPETS.filter((s) => (s.label + s.id).toLowerCase().includes(slash.text.trim().slice(1).toLowerCase())).map((s) => ({
            label: "/" + s.label,
            detail: s.hint,
            apply: (v: EditorView, _c: unknown, f: number, to: number) => {
              v.dispatch({ changes: { from: f, to, insert: "" } });
              insertCmd(v, s.text);
            },
          })),
        };
      }
      return null;
    };

    const ext: Extension[] = [
      history(),
      drawSelection(),
      dropCursor(),
      indentOnInput(),
      bracketMatching(),
      closeBrackets(),
      highlightActiveLine(),
      highlightSelectionMatches(),
      EditorView.lineWrapping,
      markdown({ base: markdownLanguage, codeLanguages: languages }),
      syntaxHighlighting(highlight),
      codeLinePlugin,
      liveConf.current.of(livePreview(live)),
      bubble,
      folding,
      autocompletion({ override: [complete], icons: false, activateOnTyping: true }),
      cmPlaceholder(placeholder),
      EditorView.contentAttributes.of({ spellcheck: "true", autocorrect: "on", autocapitalize: "sentences", "aria-label": "Note text" }),
      keymap.of([
        ...FORMATS.map((f) => ({ key: f.key, run: (v: EditorView) => formatCmd(v, f.id), preventDefault: true })),
        { key: "Tab", run: (v) => tableTab(v, 1) },
        { key: "Shift-Tab", run: (v) => tableTab(v, -1) },
        ...foldKeymap,
        ...closeBracketsKeymap,
        ...completionKeymap,
        ...searchKeymap,
        ...historyKeymap,
        ...defaultKeymap,
        indentWithTab,
      ]),
      theme,
      EditorView.updateListener.of((u) => {
        if (!u.docChanged) return;
        emitted.current = u.state.doc.toString();
        cb.current.onChange(emitted.current);
      }),
      EditorView.domEventHandlers({
        paste(e, v) {
          const files = [...(e.clipboardData?.files ?? [])].filter((f) => f.type.startsWith("image/"));
          if (!files.length || !cb.current.onFiles) return false;
          e.preventDefault();
          cb.current.onFiles(files).then((md) => md && insertCmd(v, md + "|", true));
          return true;
        },
        drop(e, v) {
          const files = [...(e.dataTransfer?.files ?? [])].filter((f) => f.type.startsWith("image/"));
          if (!files.length || !cb.current.onFiles) return false;
          e.preventDefault();
          const pos = v.posAtCoords({ x: e.clientX, y: e.clientY });
          if (pos !== null) v.dispatch({ selection: { anchor: pos } });
          cb.current.onFiles(files).then((md) => md && insertCmd(v, md + "|", true));
          return true;
        },
      }),
    ];
    const v = new EditorView({ parent: host.current, state: EditorState.create({ doc: value, extensions: ext }) });
    view.current = v;
    if (autoFocus) v.focus();
    return () => {
      v.destroy();
      view.current = null;
    };
    // The editor is created once per mount; later `value` changes are applied below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    view.current?.dispatch({ effects: liveConf.current.reconfigure(livePreview(live)) });
  }, [live]);

  // Outside changes (another device, a restored version, a ticked box in the preview).
  useEffect(() => {
    const v = view.current;
    if (!v || value === emitted.current) return;
    emitted.current = value;
    const cur = v.state.doc.toString();
    if (cur !== value) {
      const sel = v.state.selection.main;
      v.dispatch({ changes: { from: 0, to: cur.length, insert: value }, selection: { anchor: Math.min(sel.anchor, value.length) } });
    }
  }, [value]);

  useEffect(() => {
    if (!apiRef) return;
    apiRef.current = {
      insert: (text, block) => view.current && insertCmd(view.current, text, block),
      wrap: (b, a, f) => view.current && wrapCmd(view.current, b, a ?? b, f),
      linePrefix: (p) => view.current && prefixCmd(view.current, p),
      format: (id) => view.current && formatCmd(view.current, id),
      focus: () => view.current?.focus(),
      gotoLine: (n) => {
        const v = view.current;
        if (!v) return;
        const line = v.state.doc.line(Math.min(v.state.doc.lines, n + 1));
        v.dispatch({ selection: { anchor: line.from }, effects: EditorView.scrollIntoView(line.from, { y: "start", yMargin: 20 }) });
        v.focus();
      },
      replace: (from, to) => {
        const v = view.current;
        if (!v) return;
        const doc = v.state.doc.toString();
        const i = doc.indexOf(from);
        if (i >= 0) v.dispatch({ changes: { from: i, to: i + from.length, insert: to } });
      },
    };
    return () => {
      apiRef.current = null;
    };
  }, [apiRef]);

  return <div ref={host} className={`nb-editor min-h-0 ${className}`} />;
}
