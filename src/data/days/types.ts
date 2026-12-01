// A day's (or session's) exact study list: the concepts it covers and every step, with links.
export interface DayLink {
  label: string;
  url: string;
}
export interface DayStep {
  /** What to do, specific enough to need no other guidance: chapter, section, exercise or problem by name. */
  t: string;
  links?: DayLink[];
}
export interface DayPlan {
  /** Concepts this day covers. */
  learn: string[];
  steps: DayStep[];
}
/** Keyed by `<weekId>:<Day>` for weekday-checklist weeks, or `<weekId>:<session index>` for session weeks. */
export type DayPlans = Record<string, DayPlan>;
