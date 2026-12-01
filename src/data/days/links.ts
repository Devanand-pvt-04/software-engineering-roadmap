// Link builders shared by the day plans. Every URL pattern here was checked against the live site or
// the resource's own source repository (November-December 2026).
import roadmap from "@/data/roadmap.json";
import type { DayLink, DayStep } from "./types";

const L = (label: string, url: string): DayLink => ({ label, url });
export { L };

/** dev.java tutorial page, path under https://dev.java/learn/ */
export const dj = (label: string, path: string) => L(label, `https://dev.java/learn/${path}/`);
/** Exercism exercise page. */
export const ex = (track: string, slug: string, name: string) => L(`Exercism: ${name}`, `https://exercism.org/tracks/${track}/exercises/${slug}`);
/** LeetCode problem. */
export const lc = (slug: string, name: string) => L(`LeetCode: ${name}`, `https://leetcode.com/problems/${slug}/`);
/** A YouTube search for a named video or series, when the exact video id isn't pinned. */
export const yt = (label: string, q: string) => L(label, `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`);

const HFJ = "https://www.oreilly.com/library/view/head-first-java/9781492091646/";
/** Head First Java, 3rd ed., chapter on O'Reilly Learning. */
export const hfj = (n: number, t: string) => L(`Head First Java ch ${n}: ${t}`, `${HFJ}ch${String(n).padStart(2, "0")}.html`);
/** Sedgewick & Wayne, Algorithms 4th ed. booksite section. */
export const algs = (s: string, t: string, slug: string) => L(`Algorithms ${s} ${t}`, `https://algs4.cs.princeton.edu/${slug}`);
/** A JDK class's API docs (Java 25). */
export const api = (cls: string, path: string) => L(`${cls} API`, `https://docs.oracle.com/en/java/javase/25/docs/api/java.base/${path}.html`);
/** OpenJDK source file on GitHub (jdk master). */
export const jdk = (label: string, path: string) => L(label, `https://github.com/openjdk/jdk/blob/master/src/java.base/share/classes/${path}`);
/** Exercism Java exercise. */
export const exj = (slug: string, name: string) => ex("java", slug, name);


type RawProblem = { slug: string; name: string };
const WEEK_PROBLEMS = new Map<string, RawProblem[]>(
  [...roadmap.main, ...roadmap.java].map((w) => [w.id, (w.problems ?? []) as RawProblem[]]),
);
/** NeetCode's walkthrough video for a problem, to watch after solving or after the hint ladder runs out. */
export const nc = (name: string) => yt(`NeetCode video: ${name}`, `NeetCode ${name} leetcode`);

/** One step per listed problem of a week, in the order given (defaults to the week's order). */
export function solveSteps(weekId: string, only?: string[]): DayStep[] {
  const all = WEEK_PROBLEMS.get(weekId) ?? [];
  const list = only ? only.map((s) => all.find((p) => p.slug === s)).filter((p): p is RawProblem => !!p) : all;
  if (only && list.length !== only.length) throw new Error(`solveSteps: unknown slug in ${weekId}`);
  return list.map((p) => ({ t: `Solve ${p.name}.`, links: [lc(p.slug, p.name), nc(p.name)] }));
}

// ---------- Main track builders (same URL patterns as src/data/specifics.ts) ----------
const PETZOLD = "https://www.oreilly.com/library/view/code-the-hidden/9780137909261/";
export const pz = (n: number, t: string) => L(`Code ch ${n}: ${t}`, `${PETZOLD}ch${String(n).padStart(2, "0")}.xhtml`);
export const os = (n: number, t: string, f: string) => L(`OSTEP ch ${n}: ${t}`, `https://pages.cs.wisc.edu/~remzi/OSTEP/${f}`);
export const hp = (n: number, t: string, slug: string) => L(`HPBN ch ${n}: ${t}`, `https://hpbn.co/${slug}/`);
export const git = (s: string, t: string, slug: string) => L(`Pro Git ${s}: ${t}`, `https://git-scm.com/book/en/v2/${slug}`);
export const ms = (n: number, t: string, slug: string) => L(`Missing Semester L${n}: ${t}`, `https://missing.csail.mit.edu/2020/${slug}/`);
export const mdn = (t: string, path: string) => L(`MDN: ${t}`, `https://developer.mozilla.org/en-US/docs/${path}`);
export const mdnHttp = (t: string, slug: string) => mdn(t, `Web/HTTP/Guides/${slug}`);
export const html = (n: number, t: string, slug: string) => L(`Learn HTML ${n}: ${t}`, `https://web.dev/learn/html/${slug}`);
export const a11y = (n: number, t: string, slug: string) => L(`Learn Accessibility ${n}: ${t}`, `https://web.dev/learn/accessibility/${slug}`);
export const css = (t: string, slug: string) => L(`Learn CSS: ${t}`, `https://web.dev/learn/css/${slug}`);
export const ji = (t: string, slug: string) => L(`javascript.info: ${t}`, `https://javascript.info/${slug}`);
export const yd = (book: string, n: number, t: string) => L(`YDKJSY ch ${n}: ${t}`, `https://github.com/getify/You-Dont-Know-JS/blob/2nd-ed/${book}/ch${n}.md`);
const DDIA = "https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/";
export const dd = (n: number, t: string) => L(`DDIA ch ${n}: ${t}`, `${DDIA}ch${String(n).padStart(2, "0")}.html`);
export const sre = (n: number, t: string, slug: string) => L(`SRE book ch ${n}: ${t}`, `https://sre.google/sre-book/${slug}/`);
export const react = (t: string, slug: string) => L(`react.dev: ${t}`, `https://react.dev/learn/${slug}`);
export const reactRef = (t: string, path: string) => L(`react.dev: ${t}`, `https://react.dev/reference/${path}`);
export const bbg = (t: string, slug: string) => L(`ByteByteGo: ${t}`, `https://bytebytego.com/courses/system-design-interview/${slug}`);
export const owasp = (t: string, slug: string) => L(`OWASP: ${t}`, `https://cheatsheetseries.owasp.org/cheatsheets/${slug}.html`);
export const pg = (t: string, slug: string) => L(`PostgreSQL docs: ${t}`, `https://www.postgresql.org/docs/current/${slug}.html`);
export const node = (t: string, path: string) => L(`Node.js: ${t}`, `https://nodejs.org/${path}`);
export const k8s = (t: string, path: string) => L(`Kubernetes docs: ${t}`, `https://kubernetes.io/docs/${path}/`);
export const cs50 = (t: string, path: string) => L(`CS50x: ${t}`, `https://cs50.harvard.edu/x/${path}/`);
