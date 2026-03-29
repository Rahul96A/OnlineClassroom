"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function createTest(formData: FormData) {
  const session = await auth();
  if (!session?.user || session.user.role === "STUDENT") {
    return { error: "Unauthorized" };
  }

  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const courseId = formData.get("courseId") as string;
  const rulesJson = formData.get("rules") as string;

  if (!title || !courseId) return { error: "Title and course are required" };

  let rules = {};
  try {
    rules = rulesJson ? JSON.parse(rulesJson) : {};
  } catch {
    return { error: "Invalid rules format" };
  }

  const test = await db.test.create({
    data: {
      title,
      description,
      courseId,
      creatorId: session.user.id,
      rules,
    },
  });

  revalidatePath("/tests");
  return { success: true, testId: test.id };
}

export async function publishTest(testId: string) {
  const session = await auth();
  if (!session?.user || session.user.role === "STUDENT") {
    return { error: "Unauthorized" };
  }

  const test = await db.test.update({
    where: { id: testId, creatorId: session.user.id },
    data: { status: "PUBLISHED" },
    include: { course: { select: { id: true } } },
  });

  // Auto-create calendar event for the test
  const rules = test.rules as Record<string, unknown>;
  const scheduling = rules.scheduling as { startAt?: string } | undefined;
  if (scheduling?.startAt) {
    await db.calendarEvent.create({
      data: {
        title: `Test: ${test.title}`,
        type: "TEST",
        startTime: new Date(scheduling.startAt),
        courseId: test.courseId,
        createdBy: session.user.id,
      },
    });
  }

  revalidatePath("/tests");
  revalidatePath("/planner");
  return { success: true };
}

export async function getTests() {
  const session = await auth();
  if (!session?.user) return [];

  if (session.user.role === "TEACHER" || session.user.role === "ADMIN") {
    return db.test.findMany({
      where: { creatorId: session.user.id },
      include: {
        course: { select: { title: true, code: true } },
        _count: { select: { questions: true, attempts: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  return db.test.findMany({
    where: {
      status: { in: ["PUBLISHED", "ACTIVE"] },
      course: { enrollments: { some: { userId: session.user.id, status: "ACTIVE" } } },
    },
    include: {
      course: { select: { title: true, code: true } },
      _count: { select: { questions: true } },
      attempts: {
        where: { studentId: session.user.id },
        select: { status: true, score: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getTestById(testId: string) {
  return db.test.findUnique({
    where: { id: testId },
    include: {
      course: { select: { title: true, code: true, teacherId: true } },
      questions: {
        include: { question: true },
        orderBy: { order: "asc" },
      },
      _count: { select: { attempts: true } },
    },
  });
}

// Question Bank
export async function createQuestionBank(name: string, description: string, courseId?: string) {
  const session = await auth();
  if (!session?.user || session.user.role === "STUDENT") {
    return { error: "Unauthorized" };
  }

  const bank = await db.questionBank.create({
    data: { name, description, courseId },
  });

  revalidatePath("/tests/question-bank");
  return { success: true, bankId: bank.id };
}

export async function addQuestion(formData: FormData) {
  const session = await auth();
  if (!session?.user || session.user.role === "STUDENT") {
    return { error: "Unauthorized" };
  }

  const questionBankId = formData.get("questionBankId") as string;
  const type = formData.get("type") as string;
  const text = formData.get("text") as string;
  const metadataJson = formData.get("metadata") as string;
  const points = parseFloat(formData.get("points") as string) || 1;
  const difficulty = parseInt(formData.get("difficulty") as string) || 1;
  const tagsStr = formData.get("tags") as string;
  const tags = tagsStr ? tagsStr.split(",").map((t) => t.trim()) : [];

  let metadata = {};
  try {
    metadata = metadataJson ? JSON.parse(metadataJson) : {};
  } catch {
    return { error: "Invalid metadata" };
  }

  const question = await db.question.create({
    data: {
      type: type as "MULTIPLE_CHOICE" | "MULTIPLE_SELECT" | "TRUE_FALSE" | "SHORT_ANSWER" | "ESSAY" | "FILL_IN_BLANK",
      text,
      metadata,
      points,
      difficulty,
      tags,
      questionBankId,
    },
  });

  revalidatePath("/tests/question-bank");
  return { success: true, questionId: question.id };
}

export async function addQuestionsToTest(testId: string, questionIds: string[]) {
  const session = await auth();
  if (!session?.user || session.user.role === "STUDENT") {
    return { error: "Unauthorized" };
  }

  const existingCount = await db.testQuestion.count({ where: { testId } });

  await db.testQuestion.createMany({
    data: questionIds.map((questionId, index) => ({
      testId,
      questionId,
      order: existingCount + index + 1,
    })),
    skipDuplicates: true,
  });

  // Update total points
  const totalPoints = await db.testQuestion.aggregate({
    where: { testId },
    _sum: { points: true },
  });
  const questions = await db.testQuestion.findMany({
    where: { testId },
    include: { question: { select: { points: true } } },
  });
  const total = questions.reduce((sum, tq) => sum + (tq.points ?? tq.question.points), 0);

  await db.test.update({
    where: { id: testId },
    data: { totalPoints: total },
  });

  revalidatePath(`/tests/${testId}`);
  return { success: true };
}

export async function getQuestionBanks() {
  const session = await auth();
  if (!session?.user) return [];

  return db.questionBank.findMany({
    include: { _count: { select: { questions: true } } },
    orderBy: { createdAt: "desc" },
  });
}
