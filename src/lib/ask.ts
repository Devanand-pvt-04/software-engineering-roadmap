// "Ask the plan": answers plain-language questions about the roadmap from the plan data itself.
// No model and no API key: the question is matched against week titles, phases, topics, resources,
// problems and builds, and dates come from the person's own live schedule (src/lib/sessions.ts).
import type { ClientContent } from "./content";
import { TRACK_LABEL, type Group, type Track, type Week } from "./roadmap";
import type { Plan } from "./sessions";
import { addDays, dayKey, fmt, fmtShort, parseDate } from "./schedule";
import type { State } from "./merge";
import { isScheduleRequest, scheduleChange, SCHEDULE_HELP, type Proposal } from "./ask-schedule";

export interface AnswerBlock {
  track?: Track;
  n?: number;
  title: string;
  href?: string;
  /** One line under the title, such as the dates. */
  sub?: string;
  bullets?: string[];
}
export interface Answer {
  text: string;
  blocks?: AnswerBlock[];
  /** A link to open for more, such as a search. */
  more?: { label: string; href: string };
  /** Follow-up questions to offer. */
  suggest?: string[];
  /** A schedule change waiting for the person to confirm. */
  proposal?: Proposal;
}
export interface AskContext {
  c: ClientContent;
  /** Null until the browser clock is known; answers then leave out dates. */
  plan: Plan | null;
  today: Date | null;
  s: State;
  start: string;
  startSet: boolean;
}

export const STARTERS = [
  "Which week covers Spring Boot?",
  "What topics are covered in React?",
  "What should I study today?",
  "When will I finish?",
  "Take Fridays off",
];

type Aspect = "topics" | "resources" | "problems" | "build" | "when" | "default";

// ---------- text matching ----------

/** Spellings that mean the same thing, folded to one form in both the question and the plan. */
const ALIASES: [RegExp, string][] = [
  [/\bspring[\s-]?boot\b/g, "spring boot"],
  [/\breact(?:\.js|js|\s+js)\b/g, "react"],
  [/\bnext(?:\.js|js|\s+js)\b/g, "nextjs"],
  [/\bnode(?:\.js|js|\s+js)\b/g, "nodejs"],
  [/\bnest(?:\.js|js|\s+js)\b/g, "nestjs"],
  [/\bjs\b/g, "javascript"],
  [/\bts\b/g, "typescript"],
  [/\bk8s\b/g, "kubernetes"],
  [/\bpostgres(?:ql)?\b/g, "postgresql"],
  [/\bdp\b/g, "dynamic programming"],
  [/\bdsa\b/g, "java"],
  [/\bobject[\s-]oriented(?: programming)?\b/g, "oop"],
  [/\bllms?\b/g, "llm"],
  [/\bdbs?\b/g, "database"],
  [/\bci\s*\/\s*cd\b|\bcicd\b/g, "cicd"],
  [/\bsys(?:tem)?\s*design\b/g, "system design"],
  [/\blld\b/g, "low level design"],
  [/\blow[\s-]level\b/g, "low level"],
  [/\bhld\b/g, "system design"],
  [/\bai\b/g, "ai"],
];

const norm = (s: string) => {
  let x = s.toLowerCase().replace(/[’']/g, "");
  for (const [re, to] of ALIASES) x = x.replace(re, to);
  return x.replace(/[^a-z0-9+#]+/g, " ").replace(/\s+/g, " ").trim();
};

const STOP = new Set(
  (
    "a an the and or of in on at to for from by with about into is are was were be been being am do does did done " +
    "i we you my our your me us it its this that these those there here what which when where who why how whats " +
    "week weeks wk day days phase part track tracks plan roadmap course covered cover covers covering cove " +
    "topic topics learn learning learned study studying taught teach teaches teaching go going get will would should can could " +
    "tell show list give find please explain anything everything something any all some much many more " +
    "resource resources book books video videos read reading watch material materials link links " +
    "problem problems leetcode question questions exercise exercises practice practise " +
    "build builds project projects make making " +
    "start starts starting begin begins happen happens scheduled schedule come comes up im ill " +
    "s t ok hey hi hello thanks thank need want know"
  ).split(" "),
);

/** Folds a simple plural so "graphs" finds "graph" (and, by prefix, "graphs"). */
const stem = (w: string) => (w.length > 4 && w.endsWith("es") && !w.endsWith("ses") ? w.slice(0, -2) : w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);

function termRe(t: string): RegExp {
  const e = t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // Short words must match whole; longer ones may be the start of a word ("graph" finds "graphs").
  return t.length < 4 ? new RegExp(`(^|[^a-z0-9])${e}($|[^a-z0-9])`) : new RegExp(`(^|[^a-z0-9])${e}`);
}

// ---------- the plan, indexed ----------

interface WeekDoc {
  track: Track;
  w: Week;
  group?: Group;
  title: string;
  groupTitle: string;
  topics: string;
  details: string;
  resources: string;
  rest: string;
}

const cache = new WeakMap<ClientContent, WeekDoc[]>();
function index(c: ClientContent): WeekDoc[] {
  const hit = cache.get(c);
  if (hit) return hit;
  const out: WeekDoc[] = [];
  for (const t of c.tracks)
    for (const w of c.weeks[t] ?? []) {
      const group = c.groups[t]?.find((g) => g.weeks.includes(w.n));
      out.push({
        track: t,
        w,
        group,
        title: norm(w.title),
        groupTitle: norm(group?.title ?? ""),
        topics: norm(w.mustKnow.map((m) => m.t).join(" | ")),
        details: norm([...w.mustKnow.flatMap((m) => m.c), ...w.niche, w.why].join(" | ")),
        resources: norm(w.resources.map((r) => r.text).join(" | ")),
        rest: norm([w.build, w.doneWhen, ...w.problems.map((p) => p.name), ...(w.sessions ?? []).map((s) => `${s.label} ${s.text}`)].join(" | ")),
      });
    }
  cache.set(c, out);
  return out;
}

const FIELDS: [keyof WeekDoc, number][] = [
  ["title", 10],
  ["groupTitle", 5],
  ["topics", 4],
  ["resources", 2],
  ["details", 1.5],
  ["rest", 1],
];

function scoreWeek(d: WeekDoc, terms: string[], phrase: string): number {
  let total = 0;
  for (const t of terms) {
    const re = termRe(t);
    let best = 0;
    for (const [f, wt] of FIELDS) if (wt > best && re.test(d[f] as string)) best = wt;
    if (!best) return 0; // every word of the question has to appear somewhere in the week
    total += best;
  }
  if (terms.length > 1 && d.title.includes(phrase)) total += 6;
  return total;
}

function findWeeks(c: ClientContent, terms: string[], only?: Track): { d: WeekDoc; score: number }[] {
  const phrase = terms.join(" ");
  const scored = index(c)
    .filter((d) => !only || d.track === only)
    .map((d) => ({ d, score: scoreWeek(d, terms, phrase) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || (a.d.track === b.d.track ? a.d.w.n - b.d.w.n : a.d.track === "main" ? -1 : 1));
  if (!scored.length) return [];
  const top = scored[0].score;
  // Keep the weeks that match about as well as the best one, in plan order.
  return scored
    .filter((x) => x.score >= top * 0.6)
    .slice(0, 6)
    .sort((a, b) => (a.d.track === b.d.track ? a.d.w.n - b.d.w.n : a.d.track === "main" ? -1 : 1));
}

// ---------- dates from the person's schedule ----------

interface WeekWhen {
  from?: string;
  to?: string;
  done: boolean;
  started: boolean;
}

function weekWhen(plan: Plan, track: Track, n: number): WeekWhen {
  const keys = plan.sessions.filter((x) => x.track === track && x.n === n).map((x) => x.key);
  let from: string | undefined;
  let to: string | undefined;
  let doneCount = 0;
  const lastPlanned = new Map<string, string>();
  for (const p of plan.planned) lastPlanned.set(p.key, p.date);
  for (const k of keys) {
    const d1 = plan.doneOn.get(k) ?? plan.plannedOn.get(k);
    const d2 = plan.doneOn.get(k) ?? lastPlanned.get(k);
    if (plan.doneKeys.has(k)) doneCount++;
    if (d1 && (!from || d1 < from)) from = d1;
    if (d2 && (!to || d2 > to)) to = d2;
  }
  return { from, to, done: keys.length > 0 && doneCount === keys.length, started: doneCount > 0 || keys.some((k) => plan.partDone.has(k)) };
}

function whenLine(ctx: AskContext, track: Track, n: number): string | undefined {
  if (!ctx.plan || !ctx.today) return undefined;
  const ww = weekWhen(ctx.plan, track, n);
  if (!ww.from) return undefined;
  const a = parseDate(ww.from);
  const b = ww.to ? parseDate(ww.to) : a;
  const range = ww.from === ww.to || !ww.to ? fmt(a) : `${fmtShort(a)} to ${fmt(b)}`;
  if (ww.done) return `Done (${range})`;
  const t = dayKey(ctx.today);
  if (ww.started || ww.from <= t) return `In progress, on your schedule until ${fmt(b)}`;
  return `On your schedule: ${range}`;
}

const groupWord = (t: Track) => (t === "main" ? "phase" : "part");
const weekName = (t: Track, n: number) => `${TRACK_LABEL[t]} week ${n}`;

function weekBlock(ctx: AskContext, d: { track: Track; w: Week }, aspect: Aspect): AnswerBlock {
  const { track, w } = d;
  const b: AnswerBlock = { track, n: w.n, title: w.title, href: `/${track}/${w.n}`, sub: whenLine(ctx, track, w.n) };
  if (aspect === "resources") b.bullets = w.resources.filter((r) => r.core).concat(w.resources.filter((r) => !r.core)).slice(0, 6).map((r) => (r.core ? r.text : `${r.text} (optional)`));
  else if (aspect === "problems") b.bullets = w.problems.length ? w.problems.map((p) => (p.difficulty ? `${p.name} (${p.difficulty})` : p.name)) : ["No practice problems this week."];
  else if (aspect === "build") b.bullets = [w.build, ...(w.brief?.done.slice(0, 4) ?? [])].filter(Boolean);
  else if (aspect === "topics" || aspect === "default") b.bullets = w.mustKnow.map((m) => m.t);
  return b;
}

// ---------- intents ----------

function aspectOf(q: string): Aspect {
  if (/\b(resources?|books?|videos?|courses?|reading|read|watch|materials?|links?|chapters?)\b/.test(q)) return "resources";
  if (/\b(problems?|leetcode|exercises?|practi[cs]e)\b/.test(q)) return "problems";
  if (/\b(build|builds|project|projects|make)\b/.test(q)) return "build";
  if (/\b(which|what|when|where)\s+(week|phase|part|day|date)\b|\bwhen\b|\bwhere\b|\bwhich week\b/.test(q)) return /\btopics?\b/.test(q) ? "topics" : "when";
  if (/\b(topics?|covered|covers?|syllabus|contents?|inside|included|learn|taught|what is in|whats in|what s in)\b/.test(q)) return "topics";
  return "default";
}

function trackIn(q: string, c: ClientContent): Track | undefined {
  const main = /\bmain\b/.test(q);
  const java = /\b(java|dsa)\b/.test(q) && !/\bjavascript\b/.test(q.replace(/\bjava\s+script\b/g, "javascript"));
  if (main && !java && c.tracks.includes("main")) return "main";
  if (java && !main && c.tracks.includes("java")) return "java";
  return undefined;
}

function sessionsOn(ctx: AskContext, date: string, label: string): Answer {
  const list = ctx.plan!.byDate.get(date) ?? [];
  if (!list.length)
    return {
      text: `Nothing is planned for ${label}: it isn't one of your study days, or the plan is done. You can change your study days in Settings.`,
      more: { label: "Open the plan", href: "/plan" },
    };
  const hours = list.reduce((a, p) => a + p.hours, 0);
  return {
    text: `${label[0].toUpperCase()}${label.slice(1)} you have ${list.length} session${list.length === 1 ? "" : "s"}, about ${+hours.toFixed(1)} h in all.`,
    blocks: list.map((p) => ({
      track: p.track === "review" ? undefined : p.track,
      n: p.n,
      title: p.track === "review" ? `Week ${p.n} review` : p.label,
      href: p.track === "review" ? "/" : `/${p.track}/${p.n}`,
      sub: p.part ? `Part ${p.part.i} of ${p.part.of}, ${p.hours} h of ${p.part.total} h` : `${p.hours} h`,
    })),
    more: { label: "Open Today", href: "/" },
  };
}

function weekDetail(ctx: AskContext, n: number, only: Track | undefined, aspect: Aspect): Answer {
  const tracks = only ? [only] : ctx.c.tracks;
  const blocks = tracks.flatMap((t) => {
    const w = ctx.c.weeks[t]?.[n - 1];
    return w ? [weekBlock(ctx, { track: t, w }, aspect === "when" || aspect === "default" ? "topics" : aspect)] : [];
  });
  if (!blocks.length) {
    const len = Math.max(...tracks.map((t) => ctx.c.weeks[t]?.length ?? 0));
    return { text: `There's no week ${n}${only ? ` on the ${TRACK_LABEL[only]}` : ""}. It runs to week ${len}.` };
  }
  return { text: blocks.length > 1 ? `Week ${n} has a week on each track:` : `Here's ${weekName(tracks[0], n)}:`, blocks };
}

function groupDetail(ctx: AskContext, t: Track, g: Group, aspect: Aspect): Answer {
  const weeks = g.weeks.map((n) => ctx.c.weeks[t]![n - 1]).filter(Boolean);
  const first = weeks[0]?.n;
  const last = weeks[weeks.length - 1]?.n;
  return {
    text: `${g.title} is ${TRACK_LABEL[t]} week${first === last ? ` ${first}` : `s ${first} to ${last}`}. ${/^[a-z]/.test(g.goal) ? `By the end, ${g.goal}` : g.goal}`.trim(),
    blocks: weeks.map((w) => ({ ...weekBlock(ctx, { track: t, w }, aspect), bullets: aspect === "when" || aspect === "default" ? undefined : weekBlock(ctx, { track: t, w }, aspect).bullets })),
  };
}

function help(c: ClientContent): Answer {
  return {
    text: `Ask me about the plan: which week covers a topic, what a week or phase teaches, its resources, builds or problems, and when each lands on your schedule. Answers come from the plan itself${c.tracks.length > 1 ? ", across both tracks" : ""}. You can also change your schedule in plain words, like "2 hours on weekdays" or "I'm away 20 Dec to 3 Jan". I'll show the new finish date before saving anything.`,
    suggest: STARTERS,
  };
}

/** Answers one question. Pure: depends only on the plan, the schedule and the question. */
export function ask(ctx: AskContext, question: string): Answer {
  const { c } = ctx;
  const raw = question.trim();
  const q = norm(raw);
  if (!q || /^(hi|hey|hello|help|yo|hola|what can (you|i) (do|ask)( here)?|how does this work)$/.test(q)) return help(c);
  if (/^(thanks?|thank you|thx|ok|okay|cool|great)$/.test(q)) return { text: "Any time. Ask me anything else about the plan.", suggest: STARTERS.slice(0, 2) };

  // Requests to change the schedule: shown as a proposal to confirm, never saved straight away.
  const lo = raw.toLowerCase().replace(/[’']/g, "").replace(/\s+/g, " ");
  if (/\b(rework|reschedule|change|adjust|edit|update) (my |the )?(schedule|plan|study days|rhythm|pace)\s*\??$/.test(lo) || /^how (do|can) i (change|rework|edit|adjust)\b/.test(lo))
    return { text: SCHEDULE_HELP.kind === "info" ? SCHEDULE_HELP.text : "", suggest: SCHEDULE_HELP.kind === "info" ? SCHEDULE_HELP.suggest : undefined };
  if (isScheduleRequest(lo)) {
    if (!ctx.today) return { text: "Your schedule is still loading. Try again in a moment." };
    const r = scheduleChange({ c, s: ctx.s, start: ctx.start, startSet: ctx.startSet, today: ctx.today }, lo);
    return r.kind === "proposal" ? { text: r.text, proposal: r.proposal } : { text: r.text, suggest: r.suggest };
  }

  const aspect = aspectOf(q);
  const only = trackIn(q, c);

  // Today / tomorrow / this week.
  if (/\b(today|tonight|tomorrow|next session|do now|study now|work on now)\b/.test(q) && !/\bweek\b/.test(q)) {
    if (!ctx.plan || !ctx.today) return { text: "Your schedule is still loading. Try again in a moment." };
    const tomorrow = /\btomorrow\b/.test(q);
    return sessionsOn(ctx, dayKey(tomorrow ? addDays(ctx.today, 1) : ctx.today), tomorrow ? "tomorrow" : "today");
  }
  if (/\b(this week|current week|where am i|what week am i|which week am i|my week|up to)\b/.test(q)) {
    if (!ctx.plan) return { text: "Your schedule is still loading. Try again in a moment." };
    const tracks = only ? [only] : c.tracks;
    const blocks = tracks.flatMap((t) => {
      const first = ctx.plan!.planned.find((p) => p.track === t);
      const w = first ? c.weeks[t]?.[first.n - 1] : undefined;
      return w ? [weekBlock(ctx, { track: t, w }, aspect === "when" || aspect === "default" ? "topics" : aspect)] : [];
    });
    if (!blocks.length) return { text: "Everything on the plan is done. Well done!" };
    return { text: blocks.length > 1 ? "You're working on these weeks:" : "You're working on this week:", blocks };
  }

  // Finish date and progress.
  if (/\b(finish|finished|end date|done with|complete|completion|how long|last day|graduate|left|remaining|progress)\b/.test(q) && !/\bweek\s*\d/.test(q)) {
    if (!ctx.plan || !ctx.today) return { text: "Your schedule is still loading. Try again in a moment." };
    const p = ctx.plan;
    const total = p.sessions.length;
    const done = p.doneKeys.size;
    if (!p.finish) return { text: `You've done all ${total} sessions. The plan is complete.` };
    const hours = p.planned.reduce((a, x) => a + x.hours, 0);
    return {
      text:
        `At your current study days and hours you'll finish on ${fmt(parseDate(p.finish))}. ` +
        `You've done ${done} of ${total} sessions, and about ${Math.round(hours)} h are left. ` +
        `If you study more or less, only the finish date moves. Nothing gets squeezed.` +
        (ctx.startSet ? "" : " You haven't picked a start date yet, so this assumes you start today."),
      more: { label: "Change study days in Settings", href: "/settings" },
    };
  }

  // "Week 12", "main week 12", "java week 3".
  const wm = q.match(/\bweek\s*(\d{1,3})\b/) ?? q.match(/\bw(\d{1,3})\b/);
  if (wm) return weekDetail(ctx, Number(wm[1]), only, aspect);

  // "Phase 3", "part c".
  const pm = q.match(/\bphase\s*(\d{1,2})\b/);
  if (pm && c.tracks.includes("main")) {
    const g = c.groups.main?.find((x) => x.title.toLowerCase().startsWith(`phase ${pm[1]} `) || x.id === `p${pm[1]}`) ?? c.groups.main?.[Number(pm[1]) - 1];
    if (g) return groupDetail(ctx, "main", g, aspect);
  }
  const partM = raw.match(/\bpart\s+([a-e])\b/i);
  if (partM && c.tracks.includes("java")) {
    const g = c.groups.java?.[partM[1].toLowerCase().charCodeAt(0) - 97];
    if (g) return groupDetail(ctx, "java", g, aspect);
  }

  // A topic: find the weeks that teach it.
  const words = q.split(" ").filter((w) => w && !STOP.has(w));
  let terms = [...new Set(words.map(stem))];
  // A track name next to a topic narrows the search to that track instead of being a search word.
  if (only) terms = terms.filter((t) => t !== "java" && t !== "main");
  if (!terms.length) {
    if (only) {
      const gs = c.groups[only] ?? [];
      return {
        text: `The ${only === "main" ? "Main track" : "Java + DSA track"} has ${c.weeks[only]?.length ?? 0} weeks in ${gs.length} ${groupWord(only)}s:`,
        blocks: gs.map((g) => ({ title: g.title, sub: `Weeks ${g.weeks[0]} to ${g.weeks[g.weeks.length - 1]}`, href: `/${only}/${g.weeks[0]}` })),
      };
    }
    return help(c);
  }

  const hits = findWeeks(c, terms, only);
  if (!hits.length) {
    const s = terms.join(" ");
    return {
      text: `I couldn't find "${s}" in the plan${only ? ` on the ${TRACK_LABEL[only]}` : ""}. Try another word for it, or search everything, including your notes.`,
      more: { label: `Search for "${s}"`, href: `/search?q=${encodeURIComponent(s)}` },
      suggest: ["What's in phase 3?", "Which week covers SQL?"],
    };
  }

  const label = words.filter((w) => !(only && words.length > 1 && (w === "java" || w === "main"))).map(pretty).join(" ");
  const blocks = hits.map((h) => weekBlock(ctx, h.d, aspect));
  const byTrack = new Map<Track, number[]>();
  for (const h of hits) byTrack.set(h.d.track, [...(byTrack.get(h.d.track) ?? []), h.d.w.n]);
  const where = [...byTrack].map(([t, ns]) => `${TRACK_LABEL[t]} ${ns.length > 1 ? `weeks ${list(ns)}` : `week ${ns[0]}`}`).join(", and ");
  const g = hits.length > 1 && hits.every((h) => h.d.group && h.d.group === hits[0].d.group) ? hits[0].d.group : undefined;
  const lead =
    aspect === "resources" ? `Resources for ${label}, from ${where}:` :
    aspect === "problems" ? `Practice problems for ${label}, from ${where}:` :
    aspect === "build" ? `What you build for ${label}, in ${where}:` :
    aspect === "topics" ? `${cap(label)} is covered in ${where}${g ? ` (${g.title})` : ""}. The main topics:` :
    `${cap(label)} is covered in ${where}${g ? ` (${g.title})` : ""}.`;
  return {
    text: lead,
    blocks,
    more: { label: `Search for "${label}"`, href: `/search?q=${encodeURIComponent(label)}` },
    suggest: aspect === "resources" ? [] : [`What resources are there for ${label}?`],
  };
}

const NAMES: Record<string, string> = {
  javascript: "JavaScript", typescript: "TypeScript", react: "React", nextjs: "Next.js", nodejs: "Node.js", nestjs: "NestJS", java: "Java", python: "Python",
  kubernetes: "Kubernetes", docker: "Docker", git: "Git", linux: "Linux", redis: "Redis", postgresql: "PostgreSQL", llm: "LLMs", aws: "AWS", terraform: "Terraform",
  spring: "Spring", boot: "Boot", html: "HTML", css: "CSS", sql: "SQL", oop: "OOP", api: "API", apis: "APIs", http: "HTTP", tls: "TLS", tcp: "TCP", dns: "DNS", jvm: "JVM", jpa: "JPA", ai: "AI", cicd: "CI/CD", bfs: "BFS", dfs: "DFS", solid: "SOLID",
};
const pretty = (w: string) => NAMES[w] ?? w;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "3, 4 and 5" or "3 to 5" for a run. */
function list(ns: number[]): string {
  const run = ns.every((n, i) => i === 0 || n === ns[i - 1] + 1);
  if (run && ns.length > 2) return `${ns[0]} to ${ns[ns.length - 1]}`;
  return ns.length > 1 ? `${ns.slice(0, -1).join(", ")} and ${ns[ns.length - 1]}` : String(ns[0]);
}
