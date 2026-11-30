// Live preview for the note editor, in the spirit of Obsidian: Markdown symbols (**, ##, >, [ ](url), ==, ++ …)
// are hidden on every line except the ones the cursor or selection is on, so a note reads as formatted text
// while it stays plain Markdown underneath. Code blocks and math are left exactly as written.
import { syntaxTree } from "@codemirror/language";
import type { Range } from "@codemirror/state";
import { Decoration, EditorView, ViewPlugin, WidgetType, type DecorationSet, type ViewUpdate } from "@codemirror/view";

const hide = Decoration.replace({});
const linkText = Decoration.mark({ class: "cm-lp-link" });
const markText = Decoration.mark({ class: "cm-lp-mark" });
const underText = Decoration.mark({ class: "cm-underline" });
const quoteLine = Decoration.line({ class: "cm-lp-quote" });
const faint = Decoration.mark({ class: "cm-lp-faint" });

class BulletWidget extends WidgetType {
  eq() {
    return true;
  }
  toDOM() {
    const s = document.createElement("span");
    s.className = "cm-lp-bullet";
    s.textContent = "•";
    return s;
  }
}
const bullet = Decoration.replace({ widget: new BulletWidget() });

class RuleWidget extends WidgetType {
  eq() {
    return true;
  }
  toDOM() {
    const s = document.createElement("span");
    s.className = "cm-lp-hr";
    return s;
  }
}
const rule = Decoration.replace({ widget: new RuleWidget() });

/** A real checkbox for "- [ ]" that ticks the box in the text. */
class CheckWidget extends WidgetType {
  constructor(
    readonly checked: boolean,
    readonly pos: number,
  ) {
    super();
  }
  eq(o: CheckWidget) {
    return o.checked === this.checked && o.pos === this.pos;
  }
  toDOM(view: EditorView) {
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = this.checked;
    box.className = "cm-lp-check";
    box.setAttribute("aria-label", this.checked ? "Done" : "To do");
    box.addEventListener("mousedown", (e) => {
      e.preventDefault();
      view.dispatch({ changes: { from: this.pos + 1, to: this.pos + 2, insert: this.checked ? " " : "x" } });
    });
    return box;
  }
  ignoreEvent() {
    return true;
  }
}

// ==highlight== and ++underline++ aren't in the Markdown grammar, so they're found by pattern.
const EXTRA = /(==|\+\+)(?=\S)([^\n]*?\S)\1/g;

function build(view: EditorView, live: boolean): DecorationSet {
  const { state } = view;
  const tree = syntaxTree(state);
  const active = new Set<number>();
  if (live && view.hasFocus)
    for (const r of state.selection.ranges) for (let l = state.doc.lineAt(r.from).number; l <= state.doc.lineAt(r.to).number; l++) active.add(l);
  const shown = (pos: number) => !live || active.has(state.doc.lineAt(pos).number);
  const withSpace = (to: number) => (state.sliceDoc(to, to + 1) === " " ? to + 1 : to);
  const out: Range<Decoration>[] = [];

  for (const { from, to } of view.visibleRanges) {
    if (live)
      tree.iterate({
        from,
        to,
        enter: (n) => {
          switch (n.name) {
            case "FencedCode":
            case "CodeBlock":
            case "HTMLBlock":
            case "Image":
              return false;
            case "HeaderMark":
              if (n.node.parent?.name.startsWith("ATXHeading") && !shown(n.from)) out.push(hide.range(n.from, withSpace(n.to)));
              return;
            case "EmphasisMark":
            case "StrikethroughMark":
            case "CodeMark":
              if (!shown(n.from)) out.push(hide.range(n.from, n.to));
              return;
            case "Link": {
              if (shown(n.from)) return false;
              const marks: { from: number; to: number }[] = [];
              for (let c = n.node.firstChild; c; c = c.nextSibling) if (c.name === "LinkMark") marks.push(c);
              // [label](url): hide everything but the label. Bare <urls> and [refs] are left alone.
              if (marks.length < 3 || state.sliceDoc(marks[0].from, marks[0].to) !== "[") return false;
              out.push(hide.range(marks[0].from, marks[0].to), linkText.range(marks[0].to, marks[1].from), hide.range(marks[1].from, n.to));
              return false;
            }
            case "QuoteMark": {
              const line = state.doc.lineAt(n.from);
              if (!out.some((d) => d.from === line.from && d.value === quoteLine)) out.push(quoteLine.range(line.from));
              if (!shown(n.from)) out.push(hide.range(n.from, withSpace(n.to)));
              return;
            }
            case "ListMark": {
              if (shown(n.from) || n.node.parent?.parent?.name !== "BulletList") return;
              // A task's checkbox stands in for its bullet.
              if (n.node.nextSibling?.name === "Task") out.push(hide.range(n.from, withSpace(n.to)));
              else out.push(bullet.range(n.from, n.to));
              return;
            }
            case "TaskMarker":
              if (!shown(n.from)) out.push(Decoration.replace({ widget: new CheckWidget(/x/i.test(state.sliceDoc(n.from + 1, n.from + 2)), n.from) }).range(n.from, n.to));
              return;
            case "TableDelimiter":
              out.push(faint.range(n.from, n.to));
              return;
            case "HorizontalRule":
              if (!shown(n.from)) out.push(rule.range(n.from, n.to));
              return;
          }
        },
      });

    // A callout's [!TIP] marker reads as a quiet label.
    if (live)
      for (let pos = from; pos <= to; ) {
        const line = state.doc.lineAt(pos);
        const m = /^(\s*>\s*)(\[!\w+\][+-]?)/.exec(line.text);
        if (m) out.push(Decoration.mark({ class: "cm-lp-callout" }).range(line.from + m[1].length, line.from + m[0].length));
        pos = line.to + 1;
      }

    // Highlight and underline are styled even in raw mode; their symbols hide like the others.
    const text = state.sliceDoc(from, to);
    for (const m of text.matchAll(EXTRA)) {
      const a = from + m.index!;
      const b = a + m[0].length;
      const inner = tree.resolveInner(a, 1);
      if (/Code|Comment|URL/.test(inner.name) || /Code/.test(inner.parent?.name ?? "")) continue;
      out.push((m[1] === "==" ? markText : underText).range(a + 2, b - 2));
      if (!shown(a)) out.push(hide.range(a, a + 2), hide.range(b - 2, b));
    }
  }
  return Decoration.set(out, true);
}

export function livePreview(live: boolean) {
  return [
    ViewPlugin.fromClass(
      class {
        decorations: DecorationSet;
        constructor(v: EditorView) {
          this.decorations = build(v, live);
        }
        update(u: ViewUpdate) {
          if (u.docChanged || u.viewportChanged || u.selectionSet || u.focusChanged || syntaxTree(u.startState) !== syntaxTree(u.state)) this.decorations = build(u.view, live);
        }
      },
      { decorations: (v) => v.decorations },
    ),
    EditorView.theme({
      ".cm-lp-link": { color: "var(--accent)", textDecoration: "underline", textUnderlineOffset: "2px" },
      ".cm-lp-mark": { backgroundColor: "var(--warn-soft)", borderRadius: "3px", padding: "0 1px" },
      ".cm-lp-quote": { borderLeft: "3px solid var(--border)", paddingLeft: "13px !important", color: "var(--muted)" },
      ".cm-lp-bullet": { color: "var(--accent)", display: "inline-block", width: "0.9em", fontWeight: "700" },
      ".cm-lp-check": { width: "15px", height: "15px", margin: "0 0.45em 0 0", verticalAlign: "-2px", accentColor: "var(--accent)", cursor: "pointer" },
      ".cm-lp-callout": { fontStyle: "normal", fontSize: "0.8em", fontWeight: "650", letterSpacing: ".04em", color: "var(--accent)", textTransform: "uppercase" },
      ".cm-lp-faint": { color: "var(--muted)", opacity: ".6" },
      ".cm-lp-hr": { display: "inline-block", width: "100%", borderTop: "1px solid var(--border)", verticalAlign: "middle" },
    }),
  ];
}
