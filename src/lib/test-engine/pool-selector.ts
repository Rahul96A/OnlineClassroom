import { db } from "@/lib/prisma";
import type { PoolRule } from "@/types/test";

/**
 * Deterministic seeded random number generator (mulberry32)
 */
function seededRandom(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generate a numeric seed from a string
 */
function hashString(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash + char) | 0;
  }
  return Math.abs(hash);
}

/**
 * Deterministic shuffle using Fisher-Yates with seeded RNG
 */
export function deterministicShuffle<T>(array: T[], seed: string): T[] {
  const result = [...array];
  const rng = seededRandom(hashString(seed));
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Select questions from pools based on rules
 */
export async function selectQuestionsFromPools(
  poolRules: PoolRule[],
  testId: string,
  studentId: string
) {
  const selectedQuestionIds: string[] = [];
  const seed = `${testId}-${studentId}`;

  for (const rule of poolRules) {
    const questions = await db.question.findMany({
      where: {
        questionBankId: rule.bankId,
        ...(rule.difficulty?.length ? { difficulty: { in: rule.difficulty } } : {}),
        ...(rule.tags?.length ? { tags: { hasSome: rule.tags } } : {}),
      },
      select: { id: true },
    });

    const shuffled = deterministicShuffle(questions, `${seed}-${rule.bankId}`);
    const selected = shuffled.slice(0, rule.count);
    selectedQuestionIds.push(...selected.map((q) => q.id));
  }

  return selectedQuestionIds;
}
