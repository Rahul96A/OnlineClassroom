import type { TestRules } from "@/types/test";
import { DEFAULT_TEST_RULES } from "@/types/test";

export function parseTestRules(rules: unknown): TestRules {
  if (!rules || typeof rules !== "object") return DEFAULT_TEST_RULES;

  const r = rules as Record<string, unknown>;
  return {
    timeLimit: typeof r.timeLimit === "number" ? r.timeLimit : DEFAULT_TEST_RULES.timeLimit,
    shuffleQuestions: typeof r.shuffleQuestions === "boolean" ? r.shuffleQuestions : DEFAULT_TEST_RULES.shuffleQuestions,
    shuffleOptions: typeof r.shuffleOptions === "boolean" ? r.shuffleOptions : DEFAULT_TEST_RULES.shuffleOptions,
    allowBacktrack: typeof r.allowBacktrack === "boolean" ? r.allowBacktrack : DEFAULT_TEST_RULES.allowBacktrack,
    maxAttempts: typeof r.maxAttempts === "number" ? r.maxAttempts : DEFAULT_TEST_RULES.maxAttempts,
    passingScore: typeof r.passingScore === "number" ? r.passingScore : DEFAULT_TEST_RULES.passingScore,
    showResults: ["immediate", "after_deadline", "manual"].includes(r.showResults as string)
      ? (r.showResults as TestRules["showResults"])
      : DEFAULT_TEST_RULES.showResults,
    poolRules: Array.isArray(r.poolRules) ? r.poolRules : DEFAULT_TEST_RULES.poolRules,
    proctoring: typeof r.proctoring === "object" && r.proctoring
      ? { ...DEFAULT_TEST_RULES.proctoring, ...(r.proctoring as object) }
      : DEFAULT_TEST_RULES.proctoring,
    scheduling: typeof r.scheduling === "object" && r.scheduling
      ? { ...DEFAULT_TEST_RULES.scheduling, ...(r.scheduling as object) }
      : DEFAULT_TEST_RULES.scheduling,
    geoFence: typeof r.geoFence === "object" && r.geoFence
      ? { ...DEFAULT_TEST_RULES.geoFence, ...(r.geoFence as object) }
      : DEFAULT_TEST_RULES.geoFence,
  };
}

export function validateTestTiming(rules: TestRules): string | null {
  if (rules.timeLimit <= 0) return "Time limit must be positive";
  if (rules.maxAttempts <= 0) return "Max attempts must be at least 1";
  if (rules.passingScore < 0 || rules.passingScore > 100) return "Passing score must be between 0 and 100";
  return null;
}
