// The notebook's views and filters, kept apart from the page so the list, the sidebar counts and the
// "why is this list short" summary all agree.
import { extractCards } from "./cards";
import { STATUS_LABEL, daysSince, displayTitle, type NoteStatus, type NoteView } from "./model";

export type View = "all" | "pinned" | "interview" | "revise" | "cards" | "trash";
export const VIEW_LABEL: Record<View, string> = {
  all: "All notes",
  pinned: "Pinned",
  interview: "Interview pack",
  revise: "To revise",
  cards: "With flashcards",
  trash: "Trash",
};
export type TrackF = "" | "main" | "java";
export type StatusF = "" | NoteStatus | "none";
export type Sort = "updated" | "created" | "title";

export interface Filters {
  view: View;
  tag: string | null;
  track: TrackF;
  status: StatusF;
  q: string;
  sort: Sort;
}
export const NO_FILTERS: Filters = { view: "all", tag: null, track: "", status: "", q: "", sort: "updated" };

/** Too stale to trust: in the interview pack but not gone over in this many days. */
export const STALE_DAYS = 30;

export const needsRevision = (n: NoteView, today: string) =>
  n.status === "revise" || (!!n.interview && daysSince(n.revisedAt ?? new Date(n.updated).toISOString().slice(0, 10), today) > STALE_DAYS);

export const searchTerms = (q: string) => q.toLowerCase().split(/\s+/).filter(Boolean);

function inView(n: NoteView, view: View, today: string) {
  if (view === "trash") return !!n.deleted;
  if (n.deleted) return false;
  if (view === "pinned") return !!n.pinned;
  if (view === "interview") return !!n.interview;
  if (view === "revise") return needsRevision(n, today);
  if (view === "cards") return extractCards(n.body).length > 0;
  return true;
}

export function filterNotes(notes: NoteView[], f: Filters, today: string): NoteView[] {
  const terms = searchTerms(f.q);
  const l = notes.filter((n) => {
    if (!inView(n, f.view, today)) return false;
    if (f.tag && !n.allTags.includes(f.tag)) return false;
    if (f.track && !n.refs.some((r) => r.startsWith(f.track + ":"))) return false;
    if (f.status === "none" ? !!n.status : f.status && n.status !== f.status) return false;
    if (terms.length) {
      const hay = `${displayTitle(n)}\n${n.body}\n${n.allTags.join(" ")}`.toLowerCase();
      if (!terms.every((t) => hay.includes(t))) return false;
    }
    return true;
  });
  const by =
    f.sort === "title"
      ? (a: NoteView, b: NoteView) => displayTitle(a).localeCompare(displayTitle(b))
      : f.sort === "created"
        ? (a: NoteView, b: NoteView) => b.created - a.created
        : (a: NoteView, b: NoteView) => b.updated - a.updated;
  return l.sort((a, b) => (f.view !== "trash" && !!b.pinned !== !!a.pinned ? (b.pinned ? 1 : -1) : by(a, b)));
}

export function viewCounts(notes: NoteView[], today: string): Record<View, number> {
  const out = { all: 0, pinned: 0, interview: 0, revise: 0, cards: 0, trash: 0 } as Record<View, number>;
  for (const n of notes) for (const v of Object.keys(out) as View[]) if (inView(n, v, today)) out[v]++;
  return out;
}

/** Each filter that's narrowing the list, with how to undo just that one. */
export function activeFilters(f: Filters): { key: keyof Filters; label: string }[] {
  const out: { key: keyof Filters; label: string }[] = [];
  if (f.view !== "all") out.push({ key: "view", label: VIEW_LABEL[f.view] });
  if (f.track) out.push({ key: "track", label: f.track === "main" ? "Main track" : "Java + DSA" });
  if (f.status) out.push({ key: "status", label: f.status === "none" ? "No status" : STATUS_LABEL[f.status] });
  if (f.tag) out.push({ key: "tag", label: `#${f.tag}` });
  if (f.q.trim()) out.push({ key: "q", label: `“${f.q.trim()}”` });
  return out;
}

export function clearOne(f: Filters, key: keyof Filters): Filters {
  return { ...f, [key]: NO_FILTERS[key] };
}
