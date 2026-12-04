import { Suspense } from "react";
import type { Metadata } from "next";
import { CheatSheet } from "@/components/cheat-sheet";
import { Missing } from "@/components/missing";
import { TRACKS, TRACK_LABEL, type Track } from "@/lib/roadmap";
import { allWeeks, weekFor } from "@/server/content";
import { sheetFor, sheetIds } from "@/server/interview";

const isTrack = (t: string): t is Track => t === "main" || t === "java";
const withSheet = (track: Track) => allWeeks(track).filter((w) => sheetIds().has(w.id));

/** Every sheet is known at build time, so each page prerenders. */
export function generateStaticParams() {
  return TRACKS.flatMap((track) => withSheet(track).map((w) => ({ track, n: String(w.n) })));
}

export async function generateMetadata({ params }: PageProps<"/interview/[track]/[n]">): Promise<Metadata> {
  const { track, n } = await params;
  if (!isTrack(track)) return { title: "Not found" };
  const w = weekFor(track, Number(n));
  return { title: w ? `Interview: ${w.title} (${TRACK_LABEL[track]} W${n})` : "Not found" };
}

export default function Page({ params }: PageProps<"/interview/[track]/[n]">) {
  return (
    <Suspense fallback={<div className="h-96" aria-busy="true" />}>
      <Sheet params={params} />
    </Suspense>
  );
}

async function Sheet({ params }: { params: PageProps<"/interview/[track]/[n]">["params"] }) {
  const { track, n } = await params;
  const num = Number(n);
  if (!isTrack(track) || !Number.isInteger(num)) return <Missing />;
  const w = weekFor(track, num);
  const body = w && sheetFor(w.id);
  if (!w || !body) return <Missing />;
  const list = withSheet(track);
  const i = list.findIndex((x) => x.id === w.id);
  const ref = (x: (typeof list)[number] | undefined) => (x ? { n: x.n, title: x.title } : null);
  return <CheatSheet track={track} n={num} title={w.title} body={body} prev={ref(list[i - 1])} next={ref(list[i + 1])} />;
}
