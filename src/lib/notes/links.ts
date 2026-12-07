// What a note can point at in the plan. Links are optional, and a note can hold any number of them,
// across weeks and across both tracks.
//
// - An item is one thing you tick on a study day: a step of a session's "Exactly what to do" list, or the
//   session itself when it has no separate steps. Its ref is the progress key of that checkbox
//   (`sp:M3:1.2`, `ss:M3:0`, `cl:M4:Mon`), so a note link never drifts when weeks are reordered.
// - Older notes may link a whole week (`main:M3`) or one topic in it (`main:M3:2`). Those keep working
//   and show as a week link; new links are made to items.
import type { ClientContent } from "../content";
import { allSessions, stepKey } from "../sessions";
import type { Track } from "../roadmap";
import type { NoteView } from "./model";

export interface PlanItem {
  ref: string;
  track: Track;
  weekId: string;
  /** Week position in its track, from 1. */
  n: number;
  weekTitle: string;
  /** The session it belongs to, e.g. "Learn: arrays". */
  session: string;
  text: string;
}

export interface LinkView {
  ref: string;
  kind: "item" | "week";
  track: Track;
  weekId: string;
  n: number;
  /** "Main W3" */
  week: string;
  /** What the link points at, in words. */
  label: string;
  href: string;
}

export const trackShort = (t: Track) => (t === "main" ? "Main" : "Java");
export const isItemRef = (ref: string) => /^[a-z]{2}:/.test(ref);

const catalogs = new WeakMap<ClientContent, { list: PlanItem[]; byRef: Map<string, PlanItem> }>();

function catalog(c: ClientContent) {
  const hit = catalogs.get(c);
  if (hit) return hit;
  const list: PlanItem[] = [];
  for (const x of allSessions(c)) {
    if (x.track === "review") continue;
    const w = c.weeks[x.track]?.[x.n - 1];
    if (!w) continue;
    const base = { track: x.track, weekId: x.weekId, n: x.n, weekTitle: w.title, session: x.label };
    const steps = x.plan?.steps ?? [];
    if (x.steps && steps.length >= 2) steps.forEach((st, i) => list.push({ ...base, ref: stepKey(x.key, i), text: st.t }));
    else list.push({ ...base, ref: x.key, text: steps[0]?.t ?? x.label });
  }
  const out = { list, byRef: new Map(list.map((i) => [i.ref, i])) };
  catalogs.set(c, out);
  return out;
}

/** Every tickable item in the plan, in plan order. */
export const planItems = (c: ClientContent): PlanItem[] => catalog(c).list;

export function linkView(c: ClientContent, ref: string): LinkView | null {
  if (isItemRef(ref)) {
    const it = catalog(c).byRef.get(ref);
    if (!it) return null;
    return { ref, kind: "item", track: it.track, weekId: it.weekId, n: it.n, week: `${trackShort(it.track)} W${it.n}`, label: it.text, href: `/${it.track}/${it.n}` };
  }
  const [t, weekId, topic] = ref.split(":");
  const track = t as Track;
  const w = (c.weeks[track] ?? []).find((x) => x.id === weekId);
  if (!w) return null;
  const tp = topic !== undefined ? w.mustKnow[Number(topic)]?.t : undefined;
  return { ref, kind: "week", track, weekId, n: w.n, week: `${trackShort(track)} W${w.n}`, label: tp ?? w.title, href: `/${track}/${w.n}` };
}

/** The note's links that still exist in the plan. */
export const noteLinks = (c: ClientContent, n: Pick<NoteView, "refs">): LinkView[] => n.refs.map((r) => linkView(c, r)).filter((v): v is LinkView => !!v);

/** Live notes linked to a week, either directly or through one of its items. */
export function notesForWeek(c: ClientContent, notes: NoteView[], track: Track, weekId: string): NoteView[] {
  const p = `${track}:${weekId}`;
  return notes.filter((n) => !n.deleted && n.refs.some((r) => r === p || r.startsWith(p + ":") || (isItemRef(r) && catalog(c).byRef.get(r)?.weekId === weekId)));
}

/** Live notes linked to one item. */
export const notesForItem = (notes: NoteView[], ref: string): NoteView[] => notes.filter((n) => !n.deleted && n.refs.includes(ref));
