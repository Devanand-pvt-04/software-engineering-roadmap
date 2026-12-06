"use client";

import { Fragment } from "react";
import { useContent } from "@/lib/content";
import { extractCards } from "@/lib/notes/cards";
import { STATUS_LABEL, bodyAfterTitle, displayTitle, refView, snippet, type NoteStatus, type NoteView } from "@/lib/notes/model";
import { NI, NIcon } from "./icons";

const TAGS_SHOWN = 3;

export const STATUS_STYLE: Record<NoteStatus, { badge: string; bar: string; dot: string }> = {
  learning: { badge: "bg-accent-soft text-accent", bar: "bg-accent", dot: "bg-accent" },
  revise: { badge: "bg-warn-soft text-warn", bar: "bg-warn", dot: "bg-warn" },
  confident: { badge: "bg-ok-soft text-ok", bar: "bg-ok", dot: "bg-ok" },
};

export function StatusBadge({ status, className = "" }: { status: NoteStatus; className?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${STATUS_STYLE[status].badge} ${className}`}>
      <span className={`size-1.5 rounded-full ${STATUS_STYLE[status].dot}`} aria-hidden />
      {STATUS_LABEL[status]}
    </span>
  );
}

/** Wraps every search term found in `text` in <mark>. */
export function Highlight({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return <>{text}</>;
  const re = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  const parts = text.split(re);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <mark key={i} className="rounded-sm bg-warn-soft px-0.5 text-fg">
            {p}
          </mark>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}

/** A snippet that starts near the first match, so the reason a note is in the results is visible. */
function matchSnippet(body: string, terms: string[]) {
  const flat = snippet(body, 4000);
  if (!terms.length) return flat.slice(0, 160);
  const at = Math.min(...terms.map((t) => flat.toLowerCase().indexOf(t)).filter((i) => i >= 0), Infinity);
  if (!isFinite(at) || at < 60) return flat.slice(0, 160);
  return "…" + flat.slice(at - 40, at + 120);
}

export interface CardActions {
  onOpen: () => void;
  onPin?: () => void;
  onStar?: () => void;
  onTrash?: () => void;
  onRestore?: () => void;
  onPurge?: () => void;
  onTag?: (t: string) => void;
}

export function NoteCard({ n, terms, a }: { n: NoteView; terms: string[]; a: CardActions }) {
  const c = useContent();
  const cards = extractCards(n.body).length;
  const refs = [...new Map(n.refs.map((r) => refView(c, r)).filter((v): v is NonNullable<typeof v> => !!v).map((v) => [`${v.track}${v.n}`, v])).values()];
  const title = displayTitle(n);
  const text = matchSnippet(bodyAfterTitle(n), terms);
  const extra = n.allTags.length - TAGS_SHOWN;
  return (
    <article className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-line bg-panel p-4 pl-5 transition-colors hover:border-muted/60 focus-within:border-accent">
      {n.status && <span className={`absolute inset-y-0 left-0 w-1 ${STATUS_STYLE[n.status].bar}`} aria-hidden />}
      <div className="flex items-start gap-2">
        <h3 className="min-w-0 flex-1 font-semibold leading-snug">
          <button
            onClick={a.onOpen}
            className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-xl after:content-[''] focus-visible:after:ring-2 focus-visible:after:ring-accent"
          >
            {n.pinned && (
              <span className="mr-1.5 inline-flex align-[-2px] text-accent" title="Pinned">
                <NIcon d={NI.pin} className="size-3.5" />
                <span className="sr-only">Pinned. </span>
              </span>
            )}
            {n.interview && (
              <span className="mr-1.5 inline-flex align-[-2px] text-java" title="In the interview pack">
                <NIcon d={NI.star} className="size-3.5" fill />
                <span className="sr-only">Interview pack. </span>
              </span>
            )}
            <Highlight text={title} terms={terms} />
          </button>
        </h3>
        {n.status && <StatusBadge status={n.status} />}
      </div>
      {(text || !n.body.trim()) && (
        <p className="mt-1 line-clamp-2 text-sm text-muted">{text ? <Highlight text={text} terms={terms} /> : <i>Empty note</i>}</p>
      )}
      {n.allTags.length > 0 && (
        <div className="relative z-10 mt-2 flex flex-wrap gap-1 self-start">
          {n.allTags.slice(0, TAGS_SHOWN).map((t) => (
            <button key={t} onClick={() => a.onTag?.(t)} className="rounded-md bg-panel-2 px-1.5 py-0.5 text-xs text-muted hover:text-accent" aria-label={`Show notes tagged ${t}`}>
              #{t}
            </button>
          ))}
          {extra > 0 && (
            <span className="px-1 py-0.5 text-xs text-muted" title={n.allTags.slice(TAGS_SHOWN).map((t) => "#" + t).join(" ")}>
              +{extra}
            </span>
          )}
        </div>
      )}
      <div className="mt-auto flex items-center gap-x-3 pt-3 text-xs text-muted">
        {refs.slice(0, 2).map((v) => (
          <span key={v.ref} className={`inline-flex items-center gap-1 whitespace-nowrap font-medium ${v.track === "main" ? "text-main" : "text-java"}`}>
            <NIcon d={v.track === "main" ? NI.track : NI.java} className="size-3.5" />
            {v.track === "main" ? "Main" : "Java"} · Week {v.n}
          </span>
        ))}
        {cards > 0 && (
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <NIcon d={NI.cards} className="size-3.5" />
            {cards} card{cards === 1 ? "" : "s"}
          </span>
        )}
        <span className="ml-auto whitespace-nowrap">
          <span className="max-sm:hidden">{n.deleted ? "Trashed" : "Updated"} </span>
          {new Date(n.deleted ?? n.updated).toLocaleDateString(undefined, { day: "numeric", month: "short" })}
        </span>
        <span className="relative z-10 -my-1 flex items-center gap-0.5 transition-opacity lg:pointer-events-none lg:w-0 lg:overflow-hidden lg:opacity-0 lg:group-focus-within:pointer-events-auto lg:group-focus-within:w-auto lg:group-focus-within:opacity-100 lg:group-hover:pointer-events-auto lg:group-hover:w-auto lg:group-hover:opacity-100">
          {a.onRestore ? (
            <>
              <button className="rounded-md px-2 py-1 font-medium text-fg hover:bg-panel-2" onClick={a.onRestore}>
                Restore
              </button>
              <button className="rounded-md px-2 py-1 font-medium text-danger hover:bg-panel-2" onClick={a.onPurge}>
                Delete forever
              </button>
            </>
          ) : (
            <>
              <CardBtn label={n.pinned ? "Unpin" : "Pin to top"} d={NI.pin} on={!!n.pinned} onClick={a.onPin} />
              <CardBtn label={n.interview ? "Remove from interview pack" : "Add to interview pack"} d={NI.star} on={!!n.interview} fill={!!n.interview} onClick={a.onStar} tone="text-java" />
              <CardBtn label="Move to trash" d={NI.trash} onClick={a.onTrash} tone="hover:!text-danger" />
            </>
          )}
        </span>
      </div>
    </article>
  );
}

function CardBtn({ label, d, onClick, on, fill, tone = "text-accent" }: { label: string; d: string; onClick?: () => void; on?: boolean; fill?: boolean; tone?: string }) {
  return (
    <button title={label} aria-label={label} aria-pressed={on} onClick={onClick} className={`grid size-7 place-items-center rounded-md hover:bg-panel-2 ${on ? tone : "text-muted hover:text-fg"} ${tone.startsWith("hover") ? tone : ""}`}>
      <NIcon d={d} className="size-4" fill={fill} />
    </button>
  );
}

export function NoteCardSkeleton() {
  return (
    <div className="flex h-36 flex-col rounded-xl border border-line bg-panel p-4" aria-hidden>
      <div className="h-4 w-2/3 animate-pulse rounded bg-panel-2" />
      <div className="mt-3 h-3 w-full animate-pulse rounded bg-panel-2" />
      <div className="mt-2 h-3 w-4/5 animate-pulse rounded bg-panel-2" />
      <div className="mt-auto flex gap-2">
        <div className="h-3 w-16 animate-pulse rounded bg-panel-2" />
        <div className="h-3 w-12 animate-pulse rounded bg-panel-2" />
      </div>
    </div>
  );
}
