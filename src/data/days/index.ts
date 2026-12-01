import "server-only";
import type { DayPlans } from "./types";
import { DAYS_JAVA_A } from "./java-part-a";
import { DAYS_JAVA_BD } from "./java-part-bd";
import { DAYS_JAVA_C } from "./java-part-c";
import { DAYS_JAVA_E } from "./java-part-e";
import { DAYS_MAIN_A } from "./main-a";
import { DAYS_MAIN_B } from "./main-b";
import { DAYS_MAIN_C } from "./main-c";

export const DAYS: DayPlans = {
  ...DAYS_JAVA_A,
  ...DAYS_JAVA_BD,
  ...DAYS_JAVA_C,
  ...DAYS_JAVA_E,
  ...DAYS_MAIN_A,
  ...DAYS_MAIN_B,
  ...DAYS_MAIN_C,
};
