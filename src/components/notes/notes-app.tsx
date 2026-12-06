"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useContent } from "@/lib/content";
import { setEntries, useHydrated, useStore, useToday } from "@/lib/store";
import { dayKey } from "@/lib/schedule";
import { putImage, saveImage } from "@/lib/notes/assets";
import { STATUS_LABEL, displayTitle, type NoteStatus, type NoteView } from "@/lib/notes/model";
import { extractCards } from "@/lib/notes/cards";
import { TEMPLATES } from "@/lib/notes/templates";
import { createNote, dueCount, purgeNote, restoreNote, trashNote, updateNote, useNotes } from "@/lib/notes/use-notes";
import { NO_FILTERS, VIEW_LABEL, activeFilters, clearOne, filterNotes, searchTerms, viewCounts, type Filters, type Sort, type StatusF, type TrackF, type View } from "@/lib/notes/filter";
import { APP_SLUG } from "@/lib/brand";
import dynamic from "next/dynamic";
import { ExportMenu } from "./export-menu";
import { NI, NIcon } from "./icons";
import { NoteCard, NoteCardSkeleton } from "./note-card";
import { SearchBox, type SearchBoxHandle } from "./search-box";
import { ContinueLearning, StatTiles, TodayLearning, TrackProgress } from "./learning-panel";

// The editor, renderer and flashcard player are the heavy parts; the list loads without them.
const Loading = () => (
  <div className="space-y-3" aria-busy="true">
    <div className="h-10 w-1/2 animate-pulse rounded-lg bg-panel-2/70" />
    <div className="h-[60vh] animate-pulse rounded-xl bg-panel-2/60" />
  </div>
);
const NotePage = dynamic(() => import("./note-page").then((m) => m.NotePage), { ssr: false, loading: Loading });
const Flashcards = dynamic(() => import("./flashcards").then((m) => m.Flashcards), { ssr: false, loading: Loading });
import { JournalPanel } from "../journal-view";

const VIEWS: { id: View; d: string; short: string }[] = [
  { id: "all", d: NI.notes, short: "All" },
  { id: "pinned", d: NI.pin, short: "Pinned" },
  { id: "interview", d: NI.star, short: "Interview" },
  { id: "revise", d: NI.revise, short: "To revise" },
  { id: "cards", d: NI.cards, short: "Flashcards" },
  { id: "trash", d: NI.trash, short: "Trash" },
];
const PAGE = 60;

type Route = { kind: "list" } | { kind: "note"; id: string } | { kind: "study"; scope: string };
function parseHash(): Route {
  const h = decodeURIComponent(window.location.hash.slice(1));
  if (h.startsWith("note=")) return { kind: "note", id: h.slice(5) };
  if (h.startsWith("study")) return { kind: "study", scope: h.slice(6) || "all" };
  return { kind: "list" };
}
function go(hash: string) {
  if (window.location.hash.slice(1) === hash) return;
  if (hash) window.location.hash = hash;
  else history.pushState(null, "", window.location.pathname + window.location.search);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

type Toast = { id: number; text: string; tone?: "error"; action?: { label: string; run: () => void } };

export function NotesApp() {
  const c = useContent();
  const s = useStore();
  const hydrated = useHydrated();
  const notes = useNotes();
  const now = useToday();
  const today = now ? dayKey(now) : "";
  const [route, setRoute] = useState<Route>({ kind: "list" });

  // Coming back from a note lands where you were in the list, not at the top.
  const listY = useRef(0);
  const wasList = useRef(true);
  useEffect(() => {
    const on = () => {
      const r = parseHash();
      if (wasList.current && r.kind !== "list") listY.current = window.scrollY;
      wasList.current = r.kind === "list";
      setRoute(r);
      if (r.kind === "list") requestAnimationFrame(() => window.scrollTo(0, listY.current));
      else window.scrollTo(0, 0);
    };
    on();
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);

  const [f, setF] = useState<Filters>(NO_FILTERS);
  const patch = useCallback((p: Partial<Filters>) => setF((x) => ({ ...x, ...p })), []);
  const [limit, setLimit] = useState(PAGE);
  const [msg, setMsg] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const search = useRef<SearchBoxHandle>(null);
  const listTop = useRef<HTMLDivElement>(null);
  const toolsRef = useRef<HTMLDivElement>(null);

  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastId = useRef(0);
  const toast = useCallback((t: Omit<Toast, "id">) => {
    const id = ++toastId.current;
    setToasts((l) => [...l.slice(-2), { ...t, id }]);
    setTimeout(() => setToasts((l) => l.filter((x) => x.id !== id)), t.tone === "error" ? 10000 : 6000);
  }, []);

  const open = useCallback((id: string) => go(`note=${encodeURIComponent(id)}`), []);
  const showList = (p: Partial<Filters>) => {
    setF({ ...NO_FILTERS, sort: f.sort, ...p });
    setLimit(PAGE);
    go("");
    requestAnimationFrame(() => listTop.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const pickTag = useCallback((t: string) => {
    setF((x) => ({ ...x, tag: t, view: x.view === "trash" ? "all" : x.view }));
    go("");
  }, []);

  const live = useMemo(() => notes.filter((n) => !n.deleted), [notes]);
  const list = useMemo(() => filterNotes(notes, f, today), [notes, f, today]);
  const counts = useMemo(() => viewCounts(notes, today), [notes, today]);
  const tagCounts = useMemo(() => {
    const m = new Map<string, number>();
    for (const n of live) for (const t of n.allTags) m.set(t, (m.get(t) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  }, [live]);
  const trackCounts = { main: live.filter((n) => n.refs.some((r) => r.startsWith("main:"))).length, java: live.filter((n) => n.refs.some((r) => r.startsWith("java:"))).length };
  const cards = today ? dueCount(live, s.entries, today) : { due: 0, fresh: 0, total: 0 };
  const filters = activeFilters(f);
  const filtered = filters.length > 0;
  const terms = searchTerms(f.q);

  // Ctrl/⌘ K or / searches your notes while you're on the list; N starts a note.
  useEffect(() => {
    if (route.kind !== "list") return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      const typing = el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName);
      if ((e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        e.stopPropagation();
        search.current?.focus();
      } else if (!typing && !e.metaKey && !e.ctrlKey && !e.altKey && e.key.toLowerCase() === "n") {
        e.preventDefault();
        open(createNote({}));
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [route.kind, open]);

  // ---- import ----
  const fileRef = useRef<HTMLInputElement>(null);
  const importFiles = async (files: File[]) => {
    const [{ unzipSync, strFromU8 }, { isBackup, parseMarkdownFile }] = await Promise.all([import("fflate"), import("@/lib/notes/export")]);
    let made = 0;
    let restored = 0;
    for (const file of files) {
      if (/\.json$/i.test(file.name)) {
        let data: unknown;
        try {
          data = JSON.parse(await file.text());
        } catch {
          throw new Error(`${file.name} isn't valid JSON`);
        }
        if (!isBackup(data)) throw new Error(`${file.name} isn't a notes backup`);
        setEntries(Object.entries(data.entries).map(([key, e]) => ({ key, v: e.v, t: e.t })));
        for (const [id, url] of Object.entries(data.images)) if (url) await putImage(id, url);
        restored += Object.keys(data.entries).filter((k) => k.startsWith("nb:")).length;
      } else if (/\.zip$/i.test(file.name)) {
        const zip = unzipSync(new Uint8Array(await file.arrayBuffer()));
        const imgs = new Map<string, string>();
        for (const [path, bytes] of Object.entries(zip)) {
          if (!/\.(png|jpe?g|gif|webp|svg|avif)$/i.test(path)) continue;
          const type = path.endsWith(".svg") ? "image/svg+xml" : `image/${path.split(".").pop()!.toLowerCase().replace("jpg", "jpeg")}`;
          imgs.set(path.split("/").pop()!, await saveImage(new Blob([bytes as BlobPart], { type })));
        }
        for (const [path, bytes] of Object.entries(zip)) {
          if (!/\.(md|markdown|txt)$/i.test(path) || path.includes("__MACOSX")) continue;
          const p = parseMarkdownFile(path.split("/").pop()!, strFromU8(bytes));
          const body = p.body
            .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (all, alt, src) => {
              const id = imgs.get(decodeURIComponent(src).split("/").pop()!);
              return id ? `![${alt}](asset:${id})` : all;
            })
            .replace(/!\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g, (all, src) => {
              const id = imgs.get(src.split("/").pop()!);
              return id ? `![${src}](asset:${id})` : all;
            });
          createNote({ ...p, body });
          made++;
        }
      } else {
        createNote(parseMarkdownFile(file.name, await file.text()));
        made++;
      }
    }
    return { made, restored };
  };

  const studyNotes = (scope: string): { notes: NoteView[]; title: string } => {
    if (scope.startsWith("note:")) {
      const n = notes.find((x) => x.id === scope.slice(5));
      return { notes: n ? [n] : [], title: n ? displayTitle(n) : "Note" };
    }
    if (scope === "interview") return { notes: live.filter((n) => n.interview), title: "Interview pack" };
    if (scope.startsWith("tag:")) return { notes: live.filter((n) => n.allTags.includes(scope.slice(4))), title: `#${scope.slice(4)}` };
    return { notes: live, title: "All notes" };
  };

  const toastLayer = <Toasts toasts={toasts} onClose={(id) => setToasts((l) => l.filter((x) => x.id !== id))} />;

  if (!hydrated)
    return (
      <div className="space-y-5" aria-busy="true">
        <div className="h-9 w-40 animate-pulse rounded-lg bg-panel-2/70" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-panel-2/60" />
          ))}
        </div>
        <div className="grid gap-3 xl:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <NoteCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );

  if (route.kind === "note")
    return (
      <>
        <NotePage
          key={route.id}
          id={route.id}
          notes={notes}
          onBack={() => go("")}
          onOpen={open}
          onTag={pickTag}
          onStudy={(n) => go(`study=note:${n.id}`)}
          onTrashed={(id, title) => toast({ text: `“${title}” moved to trash`, action: { label: "Undo", run: () => restoreNote(c, id) } })}
        />
        {toastLayer}
      </>
    );
  if (route.kind === "study") {
    const st = studyNotes(route.scope);
    return <Flashcards notes={st.notes} title={st.title} onClose={() => go("")} onOpenNote={open} />;
  }

  const newFrom = (tid: string) => {
    const t = TEMPLATES.find((x) => x.id === tid)!;
    open(createNote({ title: t.title, body: t.body, tags: t.tags, interview: t.interview }));
  };
  const trash = (n: NoteView) => {
    trashNote(c, n.id);
    toast({ text: `“${displayTitle(n)}” moved to trash`, action: { label: "Undo", run: () => restoreNote(c, n.id) } });
  };
  const jumpTools = () => {
    setFiltersOpen(false);
    toolsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    toolsRef.current?.querySelector("details")?.setAttribute("open", "");
  };

  const statusSelect = (
    <select className="input !w-auto" value={f.status} onChange={(e) => patch({ status: e.target.value as StatusF })} aria-label="Filter by how well you know it">
      <option value="">Any status</option>
      {(Object.keys(STATUS_LABEL) as NoteStatus[]).map((k) => (
        <option key={k} value={k}>
          {STATUS_LABEL[k]}
        </option>
      ))}
      <option value="none">No status</option>
    </select>
  );
  const sortSelect = (
    <select className="input !w-auto" value={f.sort} onChange={(e) => patch({ sort: e.target.value as Sort })} aria-label="Sort">
      <option value="updated">Last edited</option>
      <option value="created">Newest</option>
      <option value="title">A–Z</option>
    </select>
  );
  const trackSelect =
    c.tracks.length > 1 ? (
      <select className="input !w-auto" value={f.track} onChange={(e) => patch({ track: e.target.value as TrackF })} aria-label="Track">
        <option value="">Any track</option>
        <option value="main">Main track</option>
        <option value="java">Java + DSA</option>
      </select>
    ) : null;

  const dashboard = !filtered && live.length > 0;

  return (
    <div className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-8">
      {/* ---- sidebar (desktop) ---- */}
      <aside className="hidden lg:block" aria-label="Notebook">
        <div className="sticky top-10 max-h-[calc(100vh-5rem)] space-y-5 overflow-y-auto pb-6 pr-1">
          <NavGroup label="Notebook">
            {VIEWS.map((v) => (
              <NavBtn key={v.id} d={v.d} label={VIEW_LABEL[v.id]} count={counts[v.id]} active={f.view === v.id && !f.track} onClick={() => (patch({ view: v.id, track: "" }), setLimit(PAGE))} warn={v.id === "revise" && counts.revise > 0} />
            ))}
          </NavGroup>
          {c.tracks.length > 0 && (
            <NavGroup label="Learning tracks">
              {c.tracks.map((t) => (
                <NavBtn key={t} d={t === "main" ? NI.track : NI.java} label={t === "main" ? "Main track" : "Java + DSA"} count={trackCounts[t]} active={f.track === t} onClick={() => patch({ track: f.track === t ? "" : t, view: f.view === "trash" ? "all" : f.view })} />
              ))}
            </NavGroup>
          )}
          {tagCounts.length > 0 && (
            <NavGroup label="Tags">
              <TagList tags={tagCounts} active={f.tag} onPick={(t) => patch({ tag: f.tag === t ? null : t })} />
            </NavGroup>
          )}
          <NavGroup label="Tools">
            <NavBtn d={NI.cards} label="Study flashcards" count={cards.due || undefined} onClick={() => go("study")} />
            <NavBtn d={NI.upload} label="Import and backup" onClick={jumpTools} />
            <NavBtn d={NI.book} label="Plan journals" onClick={jumpTools} />
          </NavGroup>
        </div>
      </aside>

      <div className="min-w-0 space-y-5">
        {/* ---- header ---- */}
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Notes</h1>
            <p className="mt-1 text-[15px] text-muted">Your study notes, flashcards and interview prep in one place.</p>
          </div>
          <NewMenu onPick={newFrom} />
        </header>

        {live.length > 0 && (
          <StatTiles
            tiles={[
              { label: "Notes", value: live.length, hint: `${tagCounts.length} tag${tagCounts.length === 1 ? "" : "s"}`, d: NI.notes, tone: "bg-panel-2 text-fg", onClick: () => showList({}) },
              { label: "Cards due", value: cards.due, hint: `${cards.fresh} new · ${cards.total} in all`, d: NI.cards, tone: "bg-accent-soft text-accent", onClick: () => go("study") },
              { label: "To revise", value: counts.revise, hint: counts.revise ? "Needs a look" : "Nothing stale", d: NI.revise, tone: "bg-warn-soft text-warn", onClick: () => showList({ view: "revise" }) },
              { label: "Interview pack", value: counts.interview, hint: "Starred notes", d: NI.star, tone: "bg-java-soft text-java", onClick: () => showList({ view: "interview" }) },
            ]}
          />
        )}

        {dashboard && (
          <div className="grid grid-cols-1 gap-3 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <div className="min-w-0 space-y-3">
              <ContinueLearning notes={live.slice().sort((a, b) => b.updated - a.updated).slice(0, 3)} onOpen={open} onAll={() => listTop.current?.scrollIntoView({ behavior: "smooth" })} />
              <div className="max-md:hidden">
                <TrackProgress notes={live} onPick={(t, st) => showList({ track: t, status: st ?? "" })} />
              </div>
            </div>
            <TodayLearning notes={live} entries={s.entries} today={today} onStudy={() => go("study")} onStudyNote={(id) => go(`study=note:${id}`)} />
          </div>
        )}

        {/* ---- your notes ---- */}
        <section ref={listTop} className="scroll-mt-20 space-y-3" aria-labelledby="nb-list">
          <h2 id="nb-list" className="text-lg font-semibold tracking-tight">
            {f.view === "all" ? "Your notes" : VIEW_LABEL[f.view]}
          </h2>

          {/* mobile: views as a strip, the rest in a drawer */}
          <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-0.5 [scrollbar-width:none] lg:hidden" role="tablist" aria-label="Views">
            {VIEWS.map((v) => (
              <button
                key={v.id}
                role="tab"
                aria-selected={f.view === v.id}
                onClick={() => (patch({ view: v.id }), setLimit(PAGE))}
                className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] ${f.view === v.id ? "border-accent bg-accent-soft font-medium text-accent" : "border-line bg-panel text-muted"}`}
              >
                <NIcon d={v.d} className="size-3.5" fill={v.id === "interview" && f.view === v.id} />
                {v.short}
                <span className="tabular-nums opacity-70">{counts[v.id]}</span>
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <SearchBox ref={search} value={f.q} onChange={(q) => (patch({ q }), setLimit(PAGE))} notes={notes} onOpen={open} />
            <div className="hidden gap-2 sm:flex">
              <span className="lg:hidden">{trackSelect}</span>
              {statusSelect}
              {sortSelect}
            </div>
            <button className={`btn relative !px-3 max-sm:!flex sm:!hidden ${filtersOpen ? "!border-accent !text-accent" : ""}`} onClick={() => setFiltersOpen(!filtersOpen)} aria-expanded={filtersOpen} aria-controls="nb-filters">
              <NIcon d={NI.filter} />
              <span className="sr-only">Filters</span>
              {(f.track || f.status || f.tag) && <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-accent" aria-hidden />}
            </button>
          </div>

          {filtersOpen && (
            <div id="nb-filters" className="space-y-3 rounded-xl border border-line bg-panel p-3 sm:hidden lg:hidden">
              <div className="grid grid-cols-2 gap-2 [&_select]:!w-full">
                {trackSelect}
                {statusSelect}
                <div className="col-span-2">{sortSelect}</div>
              </div>
              {tagCounts.length > 0 && (
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">Tags</p>
                  <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto">
                    {tagCounts.map(([t, n]) => (
                      <button key={t} className={`chip ${f.tag === t ? "!border-accent !text-accent" : ""}`} aria-pressed={f.tag === t} onClick={() => patch({ tag: f.tag === t ? null : t })}>
                        #{t} <b>{n}</b>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <button className="text-sm text-muted hover:text-fg" onClick={jumpTools}>
                  Import, backup and journals
                </button>
                <button className="btn !py-1.5 text-[13px]" onClick={() => setFiltersOpen(false)}>
                  Done
                </button>
              </div>
            </div>
          )}

          {/* why the list is what it is */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 text-xs text-muted" aria-live="polite">
            <span>
              {filtered ? `${list.length} of ${f.view === "trash" ? counts.trash : live.length}` : list.length} note{list.length === 1 ? "" : "s"}
              {filtered && " · filtered by"}
            </span>
            {filters.map((x) => (
              <button key={x.key} className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent-soft px-2 py-0.5 font-medium text-accent hover:border-accent" onClick={() => setF(clearOne(f, x.key))} aria-label={`Remove filter ${x.label}`}>
                {x.label}
                <NIcon d={NI.x} className="size-3" />
              </button>
            ))}
            {filters.length > 1 && (
              <button className="font-medium text-fg underline-offset-2 hover:underline" onClick={() => setF({ ...NO_FILTERS, sort: f.sort })}>
                Clear all
              </button>
            )}
            <span className="ml-auto flex items-center gap-1.5">
              {f.view === "trash" && list.length > 0 && (
                <button className="chip !py-1.5 text-danger" onClick={() => confirm(`Delete ${list.length} notes for good? This can't be undone.`) && list.forEach((n) => purgeNote(n.id))}>
                  Empty trash
                </button>
              )}
              {f.view !== "trash" && list.some((n) => extractCards(n.body).length) && (
                <button className="chip !py-1.5" onClick={() => go(f.view === "interview" ? "study=interview" : f.tag ? `study=tag:${f.tag}` : "study")}>
                  <NIcon d={NI.cards} className="size-3.5" /> Study these
                </button>
              )}
              {f.view !== "trash" && list.length > 0 && (
                <ExportMenu notes={list} label={list.length === live.length ? "Export all" : "Export these"} title={f.view === "interview" ? "Interview pack" : f.tag ? `#${f.tag} notes` : undefined} className="chip !py-1.5" />
              )}
            </span>
          </div>

          {list.length === 0 ? (
            <EmptyState
              kind={live.length === 0 && f.view !== "trash" ? "first" : f.view === "trash" && !filters.some((x) => x.key !== "view") ? "trash" : "nomatch"}
              filters={filters}
              onClear={(k) => setF(clearOne(f, k))}
              onClearAll={() => setF({ ...NO_FILTERS, sort: f.sort })}
              onTemplate={newFrom}
              q={f.q}
            />
          ) : (
            <>
              <ul className="grid grid-cols-1 gap-3 xl:grid-cols-2">
                {list.slice(0, limit).map((n) => (
                  <li key={n.id}>
                    <NoteCard
                      n={n}
                      terms={terms}
                      a={{
                        onOpen: () => open(n.id),
                        onTag: pickTag,
                        onPin: () => updateNote(c, n.id, { pinned: !n.pinned }, false),
                        onStar: () => updateNote(c, n.id, { interview: !n.interview }, false),
                        onTrash: () => trash(n),
                        ...(n.deleted
                          ? {
                              onRestore: () => (restoreNote(c, n.id), toast({ text: `“${displayTitle(n)}” restored` })),
                              onPurge: () => confirm(`Delete “${displayTitle(n)}” for good? This can't be undone.`) && purgeNote(n.id),
                            }
                          : {}),
                      }}
                    />
                  </li>
                ))}
              </ul>
              {list.length > limit && (
                <div className="text-center">
                  <button className="btn" onClick={() => setLimit(limit + PAGE)}>
                    Show {Math.min(PAGE, list.length - limit)} more of {list.length - limit}
                  </button>
                </div>
              )}
            </>
          )}
        </section>

        {/* ---- import / backup and journals ---- */}
        <div ref={toolsRef} className="scroll-mt-20 space-y-3 pt-2">
          <details className="group card">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
              <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted group-hover:text-fg">
                <NIcon d={NI.upload} /> Import and backup
              </span>
              <span className="text-xs text-muted transition-transform group-open:rotate-90">›</span>
            </summary>
            <div className="space-y-3 px-5 pb-5 text-sm">
              <p className="text-muted">
                Bring in Markdown files (.md, .txt), a folder zipped up (.zip, e.g. an Obsidian vault, images included), or a backup made here. A backup holds every note,
                sketch, image and flashcard schedule.
              </p>
              <div className="flex flex-wrap gap-2">
                <button className="btn" onClick={() => fileRef.current?.click()}>
                  Import files
                </button>
                <button
                  className="btn"
                  onClick={async () => {
                    const { download, exportBackup } = await import("@/lib/notes/export");
                    download(`${APP_SLUG}-notes-backup-${today}.json`, await exportBackup(s), "application/json");
                    toast({ text: "Backup downloaded" });
                  }}
                >
                  Download backup (.json)
                </button>
              </div>
              {msg && <p className="text-sm">{msg}</p>}
              <input
                ref={fileRef}
                type="file"
                hidden
                multiple
                accept=".md,.markdown,.txt,.json,.zip,text/markdown,text/plain,application/json,application/zip"
                onChange={async (e) => {
                  const files = [...(e.target.files ?? [])];
                  e.target.value = "";
                  try {
                    const { made, restored } = await importFiles(files);
                    const text = [made && `${made} note${made === 1 ? "" : "s"} imported`, restored && `${restored} note${restored === 1 ? "" : "s"} restored from backup`].filter(Boolean).join(", ") || "Nothing to import in those files.";
                    setMsg(text);
                    toast({ text, action: made || restored ? { label: "Show", run: () => showList({ sort: "updated" }) } : undefined });
                  } catch (err) {
                    const why = err instanceof Error ? err.message : String(err);
                    const text = `Import failed: ${why}. Nothing was changed. Pick .md, .txt or .zip files, or a .json backup downloaded from this page, and try again.`;
                    setMsg(text);
                    toast({ text, tone: "error", action: { label: "Try again", run: () => fileRef.current?.click() } });
                  }
                }}
              />
            </div>
          </details>
          <JournalPanel />
        </div>
      </div>
      {toastLayer}
    </div>
  );
}

function NavGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1 px-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted/80">{label}</p>
      <div className="flex flex-col gap-0.5">{children}</div>
    </div>
  );
}

function NavBtn({ d, label, count, active, warn, onClick }: { d: string; label: string; count?: number; active?: boolean; warn?: boolean; onClick: () => void }) {
  return (
    <button onClick={onClick} aria-current={active ? "true" : undefined} className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[13px] ${active ? "bg-accent-soft font-medium text-accent" : "text-muted hover:bg-panel-2 hover:text-fg"}`}>
      <NIcon d={d} className="size-4" />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      {count !== undefined && <span className={`text-xs tabular-nums ${warn ? "rounded-full bg-warn-soft px-1.5 font-semibold text-warn" : ""}`}>{count}</span>}
    </button>
  );
}

function TagList({ tags, active, onPick }: { tags: [string, number][]; active: string | null; onPick: (t: string) => void }) {
  const [all, setAll] = useState(false);
  const shown = all ? tags : tags.slice(0, 8);
  return (
    <>
      {shown.map(([t, n]) => (
        <button key={t} onClick={() => onPick(t)} aria-pressed={active === t} className={`flex items-center gap-2 rounded-lg px-2.5 py-1 text-left text-[13px] ${active === t ? "bg-accent-soft font-medium text-accent" : "text-muted hover:bg-panel-2 hover:text-fg"}`}>
          <span className="opacity-60">#</span>
          <span className="min-w-0 flex-1 truncate">{t}</span>
          <span className="text-xs tabular-nums">{n}</span>
        </button>
      ))}
      {tags.length > 8 && (
        <button className="px-2.5 py-1 text-left text-xs font-medium text-accent hover:underline" onClick={() => setAll(!all)}>
          {all ? "Show fewer" : `Show all ${tags.length}`}
        </button>
      )}
    </>
  );
}

function EmptyState({ kind, filters, onClear, onClearAll, onTemplate, q }: { kind: "first" | "trash" | "nomatch"; filters: ReturnType<typeof activeFilters>; onClear: (k: keyof Filters) => void; onClearAll: () => void; onTemplate: (id: string) => void; q: string }) {
  if (kind === "first")
    return (
      <section className="rounded-xl border border-dashed border-line bg-panel p-8 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-xl bg-accent-soft text-accent">
          <NIcon d={NI.notes} className="size-6" />
        </span>
        <p className="mt-3 font-semibold">Start your notebook</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted">Pick a template, or open any week and write in its notes box. Notes you write on a week page show up here too.</p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          {TEMPLATES.slice(1, 5).map((t) => (
            <button key={t.id} className="btn" onClick={() => onTemplate(t.id)}>
              {t.name}
            </button>
          ))}
        </div>
      </section>
    );
  if (kind === "trash")
    return (
      <section className="rounded-xl border border-dashed border-line bg-panel p-8 text-center text-sm text-muted">
        <NIcon d={NI.trash} className="mx-auto size-6" />
        <p className="mt-2">The trash is empty.</p>
      </section>
    );
  return (
    <section className="rounded-xl border border-dashed border-line bg-panel p-6 text-center">
      <NIcon d={NI.search} className="mx-auto size-6 text-muted" />
      <p className="mt-2 font-semibold">No notes match {q.trim() ? `“${q.trim()}”` : "these filters"}</p>
      {filters.length > 0 && (
        <>
          <p className="mt-1 text-sm text-muted">These are narrowing the list. Remove one to see more:</p>
          <div className="mt-3 flex flex-wrap justify-center gap-1.5">
            {filters.map((x) => (
              <button key={x.key} className="chip !py-1.5" onClick={() => onClear(x.key)}>
                {x.label} <NIcon d={NI.x} className="size-3" />
              </button>
            ))}
          </div>
          <button className="btn mt-3" onClick={onClearAll}>
            Clear all filters
          </button>
        </>
      )}
    </section>
  );
}

function Toasts({ toasts, onClose }: { toasts: Toast[]; onClose: (id: number) => void }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] z-[60] flex flex-col items-center gap-2 px-4 lg:bottom-6" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-xl px-4 py-3 text-sm shadow-2xl ${t.tone === "error" ? "border border-danger bg-panel text-fg" : "bg-fg text-bg"}`}
        >
          {t.tone === "error" && <NIcon d={NI.alert} className="mt-0.5 size-4 text-danger" />}
          <span className="min-w-0 flex-1">{t.text}</span>
          {t.action && (
            <button className={`shrink-0 font-semibold ${t.tone === "error" ? "text-accent" : "text-accent-soft"} hover:underline`} onClick={() => (t.action!.run(), onClose(t.id))}>
              {t.action.label}
            </button>
          )}
          <button className="shrink-0 opacity-60 hover:opacity-100" aria-label="Dismiss" onClick={() => onClose(t.id)}>
            <NIcon d={NI.x} className="size-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

function NewMenu({ onPick }: { onPick: (id: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    if (!open) return;
    items.current[0]?.focus();
    const off = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, [open]);
  const onKey = (e: React.KeyboardEvent) => {
    const list = items.current.filter(Boolean) as HTMLButtonElement[];
    const i = list.indexOf(document.activeElement as HTMLButtonElement);
    const focusAt = (j: number) => {
      e.preventDefault();
      list[(j + list.length) % list.length]?.focus();
    };
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      toggle.current?.focus();
    } else if (e.key === "ArrowDown") focusAt(i + 1);
    else if (e.key === "ArrowUp") focusAt(i - 1);
    else if (e.key === "Home") focusAt(0);
    else if (e.key === "End") focusAt(list.length - 1);
    else if (e.key === "Tab") setOpen(false);
  };
  return (
    <div ref={ref} className="relative flex" onKeyDown={open ? onKey : undefined}>
      <button className="btn btn-primary rounded-r-none" onClick={() => onPick("blank")} title="New note (N)">
        <NIcon d={NI.plus} /> New note
      </button>
      <button
        ref={toggle}
        className="btn btn-primary rounded-l-none border-l border-l-white/30 !px-2"
        onClick={() => setOpen(!open)}
        onKeyDown={(e) => e.key === "ArrowDown" && (e.preventDefault(), setOpen(true))}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="New from a template"
      >
        ▾
      </button>
      {open && (
        <div className="absolute right-0 top-full z-40 mt-1 w-72 rounded-xl border border-line bg-panel p-1 shadow-xl" role="menu" aria-label="Templates">
          <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-muted">Start from a template</p>
          {TEMPLATES.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                items.current[i] = el;
              }}
              role="menuitem"
              className="block w-full rounded-lg px-3 py-2 text-left outline-none hover:bg-panel-2 focus:bg-panel-2"
              onClick={() => (setOpen(false), onPick(t.id))}
            >
              <span className="block text-sm font-medium">{t.name}</span>
              <span className="block text-xs text-muted">{t.hint}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

