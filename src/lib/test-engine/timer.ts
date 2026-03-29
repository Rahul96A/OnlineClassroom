import { db } from "@/lib/prisma";

export async function createTimer(testId: string, studentId: string, timeLimitMinutes: number) {
  const expiresAt = new Date(Date.now() + timeLimitMinutes * 60 * 1000);

  return db.testTimer.upsert({
    where: { testId_studentId: { testId, studentId } },
    create: { testId, studentId, expiresAt },
    update: {},
  });
}

export async function getRemainingTime(testId: string, studentId: string): Promise<number> {
  const timer = await db.testTimer.findUnique({
    where: { testId_studentId: { testId, studentId } },
  });

  if (!timer) return 0;
  if (timer.isPaused) {
    // When paused, return the time that was remaining when paused
    const pausedAt = timer.pausedAt || new Date();
    return Math.max(0, Math.floor((timer.expiresAt.getTime() - pausedAt.getTime()) / 1000));
  }

  return Math.max(0, Math.floor((timer.expiresAt.getTime() - Date.now()) / 1000));
}

export async function isTimerExpired(testId: string, studentId: string): Promise<boolean> {
  const remaining = await getRemainingTime(testId, studentId);
  return remaining <= 0;
}

export async function pauseTimer(testId: string, studentId: string) {
  return db.testTimer.update({
    where: { testId_studentId: { testId, studentId } },
    data: { isPaused: true, pausedAt: new Date() },
  });
}

export async function resumeTimer(testId: string, studentId: string) {
  const timer = await db.testTimer.findUnique({
    where: { testId_studentId: { testId, studentId } },
  });

  if (!timer || !timer.isPaused || !timer.pausedAt) return;

  const pausedDuration = Math.floor((Date.now() - timer.pausedAt.getTime()) / 1000);
  const newExpiresAt = new Date(timer.expiresAt.getTime() + pausedDuration * 1000);

  return db.testTimer.update({
    where: { testId_studentId: { testId, studentId } },
    data: {
      isPaused: false,
      pausedAt: null,
      totalPaused: timer.totalPaused + pausedDuration,
      expiresAt: newExpiresAt,
    },
  });
}
