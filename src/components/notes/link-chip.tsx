import type { LinkView } from "@/lib/notes/links";

const TONE = { main: "bg-main-soft text-main", java: "bg-java-soft text-java" } as const;

/** A note's link to the plan: the week in the track's colour, then what it points at. */
export function LinkChip({ l, max = 36 }: { l: LinkView; max?: number }) {
  const label = l.label.length > max ? l.label.slice(0, max).trimEnd() + "…" : l.label;
  return (
    <span className="inline-flex max-w-full items-center gap-1.5 rounded-md bg-panel-2 py-0.5 pl-0.5 pr-2 text-xs" title={`${l.week}: ${l.label}`}>
      <span className={`shrink-0 rounded px-1.5 py-px font-medium ${TONE[l.track]}`}>{l.week}</span>
      <span className="truncate text-muted">{label}</span>
    </span>
  );
}
