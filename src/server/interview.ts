import "server-only";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

/**
 * Interview cheat sheets: one Markdown file per week, named by the week's stable id (M1.md, J13.md),
 * in src/data/interview. They are read at build time; every sheet page is prerendered.
 */
const DIR = path.join(process.cwd(), "src/data/interview");

let ids: Set<string> | null = null;
/** Week ids that have a cheat sheet. */
export function sheetIds(): Set<string> {
  ids ??= new Set(
    readdirSync(DIR)
      .filter((f) => /^[MJ]\d+\.md$/.test(f))
      .map((f) => f.slice(0, -3)),
  );
  return ids;
}

/** The sheet's Markdown, or null if the week has none yet. */
export function sheetFor(id: string): string | null {
  if (!sheetIds().has(id)) return null;
  return readFileSync(path.join(DIR, `${id}.md`), "utf8");
}
