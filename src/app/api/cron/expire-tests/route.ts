import { NextResponse } from "next/server";
import { db } from "@/lib/prisma";
import { autoSubmitAttempt } from "@/actions/test-engine";

export async function GET(request: Request) {
  // Verify cron secret for security
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Find all expired timers with in-progress attempts
  const expiredTimers = await db.testTimer.findMany({
    where: {
      expiresAt: { lt: new Date() },
      isPaused: false,
    },
    select: {
      testId: true,
      studentId: true,
    },
  });

  let submitted = 0;

  for (const timer of expiredTimers) {
    const attempt = await db.testAttempt.findFirst({
      where: {
        testId: timer.testId,
        studentId: timer.studentId,
        status: "IN_PROGRESS",
      },
    });

    if (attempt) {
      await autoSubmitAttempt(attempt.id);
      submitted++;
    }
  }

  return NextResponse.json({
    checked: expiredTimers.length,
    submitted,
    timestamp: new Date().toISOString(),
  });
}
