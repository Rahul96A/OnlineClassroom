"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { selectQuestionsFromPools, deterministicShuffle } from "@/lib/test-engine/pool-selector";
import { gradeAttempt } from "@/lib/test-engine/grader";
import { parseTestRules } from "@/lib/test-engine/rules";
import { createTimer, isTimerExpired, getRemainingTime } from "@/lib/test-engine/timer";
import type { AnswerMap } from "@/types/test";

export async function generateTestForStudent(testId: string) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  // Check for existing attempt
  const existing = await db.testAttempt.findFirst({
    where: { testId, studentId: session.user.id, status: "IN_PROGRESS" },
  });
  if (existing) {
    const remaining = await getRemainingTime(testId, session.user.id);
    return { success: true, attemptId: existing.id, remainingSeconds: remaining };
  }

  const test = await db.test.findUnique({
    where: { id: testId },
    include: { questions: { include: { question: true }, orderBy: { order: "asc" } } },
  });

  if (!test || test.status !== "PUBLISHED" && test.status !== "ACTIVE") {
    return { error: "Test not available" };
  }

  const rules = parseTestRules(test.rules);

  // Check max attempts
  const attemptCount = await db.testAttempt.count({
    where: { testId, studentId: session.user.id },
  });
  if (attemptCount >= rules.maxAttempts) {
    return { error: "Maximum attempts reached" };
  }

  // Determine question set
  let questionIds: string[];
  if (rules.poolRules.length > 0) {
    questionIds = await selectQuestionsFromPools(rules.poolRules, testId, session.user.id);
  } else {
    questionIds = test.questions.map((tq) => tq.questionId);
  }

  // Shuffle questions if needed
  const seed = `${testId}-${session.user.id}`;
  const orderedIds = rules.shuffleQuestions
    ? deterministicShuffle(questionIds, seed)
    : questionIds;

  // Create attempt and timer
  const attempt = await db.testAttempt.create({
    data: {
      testId,
      studentId: session.user.id,
      questionOrder: orderedIds,
    },
  });

  const timer = await createTimer(testId, session.user.id, rules.timeLimit);

  return {
    success: true,
    attemptId: attempt.id,
    remainingSeconds: Math.floor((timer.expiresAt.getTime() - Date.now()) / 1000),
  };
}

export async function submitAnswer(attemptId: string, questionId: string, answer: unknown) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const attempt = await db.testAttempt.findUnique({ where: { id: attemptId } });
  if (!attempt || attempt.studentId !== session.user.id || attempt.status !== "IN_PROGRESS") {
    return { error: "Invalid attempt" };
  }

  // Check timer
  const expired = await isTimerExpired(attempt.testId, session.user.id);
  if (expired) {
    await autoSubmitAttempt(attemptId);
    return { error: "Time expired" };
  }

  const answers = (attempt.answers as Record<string, unknown>) || {};
  answers[questionId] = {
    answer,
    answeredAt: new Date().toISOString(),
    flagged: false,
  };

  await db.testAttempt.update({
    where: { id: attemptId },
    data: { answers: answers as Record<string, unknown> as never },
  });

  return { success: true };
}

export async function flagQuestion(attemptId: string, questionId: string, flagged: boolean) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const attempt = await db.testAttempt.findUnique({ where: { id: attemptId } });
  if (!attempt || attempt.studentId !== session.user.id) return { error: "Invalid" };

  const answers = (attempt.answers as Record<string, { answer: unknown; answeredAt: string; flagged: boolean }>) || {};
  if (answers[questionId]) {
    answers[questionId].flagged = flagged;
  } else {
    answers[questionId] = { answer: null, answeredAt: new Date().toISOString(), flagged };
  }

  await db.testAttempt.update({
    where: { id: attemptId },
    data: { answers: answers as Record<string, unknown> as never },
  });

  return { success: true };
}

export async function submitTest(attemptId: string) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const attempt = await db.testAttempt.findUnique({ where: { id: attemptId } });
  if (!attempt || attempt.studentId !== session.user.id || attempt.status !== "IN_PROGRESS") {
    return { error: "Invalid attempt" };
  }

  return autoSubmitAttempt(attemptId);
}

export async function autoSubmitAttempt(attemptId: string) {
  const attempt = await db.testAttempt.findUnique({
    where: { id: attemptId },
  });
  if (!attempt || attempt.status !== "IN_PROGRESS") return { error: "Already submitted" };

  // Fetch questions for grading
  const questions = await db.question.findMany({
    where: { id: { in: attempt.questionOrder } },
  });

  const answers = attempt.answers as unknown as AnswerMap;
  const { totalScore, hasUngraded } = gradeAttempt(questions, answers);

  await db.testAttempt.update({
    where: { id: attemptId },
    data: {
      status: hasUngraded ? "SUBMITTED" : "GRADED",
      submittedAt: new Date(),
      score: totalScore,
      ...(hasUngraded ? {} : { gradedAt: new Date() }),
    },
  });

  return { success: true, score: totalScore, hasUngraded };
}

export async function getTestRemainingTime(testId: string) {
  const session = await auth();
  if (!session?.user) return 0;
  return getRemainingTime(testId, session.user.id);
}

export async function gradeEssay(
  attemptId: string,
  questionId: string,
  score: number
) {
  const session = await auth();
  if (!session?.user || session.user.role === "STUDENT") {
    return { error: "Unauthorized" };
  }

  const attempt = await db.testAttempt.findUnique({ where: { id: attemptId } });
  if (!attempt) return { error: "Attempt not found" };

  const answers = attempt.answers as Record<string, { answer: unknown; answeredAt: string; flagged: boolean; manualScore?: number }>;
  if (answers[questionId]) {
    answers[questionId].manualScore = score;
  }

  // Recalculate total score
  const questions = await db.question.findMany({
    where: { id: { in: attempt.questionOrder } },
  });

  let totalScore = 0;
  let allGraded = true;

  for (const q of questions) {
    const ans = answers[q.id];
    if (q.type === "ESSAY") {
      if (ans?.manualScore !== undefined) {
        totalScore += ans.manualScore;
      } else {
        allGraded = false;
      }
    } else {
      // Re-grade objective questions
      const { totalScore: qScore } = gradeAttempt([q], { [q.id]: ans });
      totalScore += qScore;
    }
  }

  await db.testAttempt.update({
    where: { id: attemptId },
    data: {
      answers: answers as Record<string, unknown> as never,
      score: totalScore,
      ...(allGraded ? { status: "GRADED", gradedAt: new Date(), gradedBy: session.user.id } : {}),
    },
  });

  return { success: true };
}
