// One small line-icon set for the notebook, so status and actions read the same everywhere.
export const NI = {
  notes: "M5 2h10v16H5zM8 6h4M8 9h4M8 12h2",
  pin: "M7 3h6M8 3v5l-3 4h10l-3-4V3M10 12v6",
  star: "M10 2.5l2.3 4.7 5.2.8-3.7 3.6.9 5.2L10 14.3l-4.7 2.5.9-5.2L2.5 8l5.2-.8z",
  revise: "M4 10a6 6 0 0110.5-4M16 10a6 6 0 01-10.5 4M14.5 2v4h-4M5.5 18v-4h4",
  cards: "M3 6h11v10H3zM6 3h11v10",
  trash: "M4 6h12M8 6V4h4v2M6 6l1 11h6l1-11",
  track: "M3 3h14v4H3zM3 9h14v4H3zM3 15h9v2H3z",
  java: "M6 4L2 10l4 6M14 4l4 6-4 6M11 3L9 17",
  tag: "M3 3h7l7 7-7 7-7-7zM7 7h.01",
  search: "M9 15a6 6 0 100-12 6 6 0 000 12zM13.5 13.5L18 18",
  clock: "M10 18a8 8 0 100-16 8 8 0 000 16zM10 6v4l3 2",
  check: "M4 10l4 4 8-9",
  x: "M5 5l10 10M15 5L5 15",
  filter: "M3 5h14M6 10h8M8.5 15h3",
  upload: "M10 14V3M6 7l4-4 4 4M3 14v3h14v-3",
  book: "M3 4h5a2 2 0 012 2v11a2 2 0 00-2-2H3zM17 4h-5a2 2 0 00-2 2v11a2 2 0 012-2h5z",
  focus: "M3 7V3h4M17 7V3h-4M3 13v4h4M17 13v4h-4",
  arrow: "M4 10h12M11 5l5 5-5 5",
  alert: "M10 3l8 14H2zM10 8v4M10 14.5v.01",
  plus: "M10 4v12M4 10h12",
  calendar: "M3 5h14v12H3zM3 9h14M7 3v4M13 3v4",
};

export function NIcon({ d, className = "size-4", fill = false }: { d: string; className?: string; fill?: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className={`shrink-0 ${className}`} fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}
