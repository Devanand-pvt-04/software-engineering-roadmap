"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState, useSyncExternalStore } from "react";
import { displayTitle, type NoteView } from "@/lib/notes/model";
import { isMac } from "@/lib/notes/shortcuts";
import { NI, NIcon } from "./icons";
import { Highlight } from "./note-card";

const RECENT_KEY = "ztd:nb-recent";
const noSub = () => () => {};

function readRecent(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, 6) : [];
  } catch {
    return [];
  }
}
function saveRecent(q: string) {
  const t = q.trim();
  if (t.length < 2) return;
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([t, ...readRecent().filter((x) => x.toLowerCase() !== t.toLowerCase())].slice(0, 6)));
  } catch {}
}

export interface SearchBoxHandle {
  focus: () => void;
}

/** Notes search: recent searches when empty, matching titles to jump straight to while typing. */
export const SearchBox = forwardRef<SearchBoxHandle, { value: string; onChange: (q: string) => void; notes: NoteView[]; onOpen: (id: string) => void }>(function SearchBox({ value, onChange, notes, onOpen }, ref) {
  const input = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [recent, setRecent] = useState<string[]>([]);
  const mac = useSyncExternalStore(noSub, isMac, () => false);
  useImperativeHandle(ref, () => ({ focus: () => (input.current?.focus(), input.current?.select()) }), []);

  const terms = value.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = terms.length
    ? notes
        .filter((n) => !n.deleted && terms.every((t) => displayTitle(n).toLowerCase().includes(t)))
        .slice(0, 5)
    : [];
  const items: { kind: "recent" | "note"; text: string; id?: string }[] = terms.length ? matches.map((n) => ({ kind: "note", text: displayTitle(n), id: n.id })) : recent.map((r) => ({ kind: "recent", text: r }));
  const show = open && items.length > 0;

  useEffect(() => {
    // Remember a search once typing settles, so a half-typed word isn't stored.
    if (!value.trim()) return;
    const t = setTimeout(() => saveRecent(value), 1500);
    return () => clearTimeout(t);
  }, [value]);

  const pick = (i: number) => {
    const it = items[i];
    if (!it) return;
    if (it.kind === "note" && it.id) {
      saveRecent(value);
      setOpen(false);
      onOpen(it.id);
    } else {
      onChange(it.text);
      setActive(-1);
    }
  };

  return (
    <div className="relative flex-1">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
        <NIcon d={NI.search} className="size-4" />
      </span>
      <input
        ref={input}
        className="input !pl-9 !pr-16"
        type="search"
        value={value}
        role="combobox"
        aria-expanded={show}
        aria-controls="nb-search-list"
        aria-autocomplete="list"
        aria-activedescendant={show && active >= 0 ? `nb-s-${active}` : undefined}
        onChange={(e) => (onChange(e.target.value), setActive(-1), setOpen(true))}
        onFocus={() => (setRecent(readRecent()), setOpen(true))}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if ((e.key === "ArrowDown" || e.key === "ArrowUp") && items.length) {
            e.preventDefault();
            setOpen(true);
            setActive((a) => (e.key === "ArrowDown" ? (a + 1) % items.length : a <= 0 ? items.length - 1 : a - 1));
          } else if (e.key === "Enter") {
            if (show && active >= 0) {
              e.preventDefault();
              pick(active);
            } else {
              saveRecent(value);
              setOpen(false);
            }
          } else if (e.key === "Escape") {
            if (show) setOpen(false);
            else if (value) onChange("");
            else input.current?.blur();
          }
        }}
        placeholder="Search titles, text and tags"
        aria-label="Search notes"
      />
      <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-line px-1.5 font-sans text-[11px] text-muted sm:block">{mac ? "⌘K" : "Ctrl K"}</kbd>
      {show && (
        <ul id="nb-search-list" role="listbox" className="absolute inset-x-0 top-full z-30 mt-1 overflow-hidden rounded-xl border border-line bg-panel p-1 shadow-xl">
          <li className="px-3 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted" role="presentation">
            {terms.length ? "Jump to a note" : "Recent searches"}
          </li>
          {items.map((it, i) => (
            <li
              key={it.kind + it.text + i}
              id={`nb-s-${i}`}
              role="option"
              aria-selected={active === i}
              onMouseDown={(e) => (e.preventDefault(), pick(i))}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm ${active === i ? "bg-panel-2" : ""}`}
            >
              <NIcon d={it.kind === "note" ? NI.notes : NI.clock} className="size-4 text-muted" />
              <span className="truncate">{it.kind === "note" ? <Highlight text={it.text} terms={terms} /> : it.text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
});
