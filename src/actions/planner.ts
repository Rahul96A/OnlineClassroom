"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { calendarEventSchema } from "@/lib/validators/planner";
import { revalidatePath } from "next/cache";

export async function createCalendarEvent(formData: FormData) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const raw = {
    title: formData.get("title") as string,
    description: formData.get("description") as string,
    type: formData.get("type") as string,
    startTime: formData.get("startTime") as string,
    endTime: formData.get("endTime") as string || undefined,
    isAllDay: formData.get("isAllDay") === "true",
    courseId: formData.get("courseId") as string || undefined,
    academicSessionId: formData.get("academicSessionId") as string || undefined,
  };

  const parsed = calendarEventSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  await db.calendarEvent.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description,
      type: parsed.data.type as "CLASS" | "TEST" | "ASSIGNMENT" | "HOLIDAY" | "CUSTOM",
      startTime: new Date(parsed.data.startTime),
      endTime: parsed.data.endTime ? new Date(parsed.data.endTime) : undefined,
      isAllDay: parsed.data.isAllDay,
      courseId: parsed.data.courseId,
      academicSessionId: parsed.data.academicSessionId,
      createdBy: session.user.id,
    },
  });

  revalidatePath("/planner");
  return { success: true };
}

export async function getCalendarEvents(month: number, year: number, courseId?: string) {
  const session = await auth();
  if (!session?.user) return [];

  const startOfMonth = new Date(year, month - 1, 1);
  const endOfMonth = new Date(year, month, 0, 23, 59, 59);

  const isTeacher = session.user.role === "TEACHER" || session.user.role === "ADMIN";

  return db.calendarEvent.findMany({
    where: {
      startTime: { gte: startOfMonth, lte: endOfMonth },
      ...(courseId ? { courseId } : {}),
      OR: [
        { createdBy: session.user.id },
        {
          course: isTeacher
            ? { teacherId: session.user.id }
            : { enrollments: { some: { userId: session.user.id } } },
        },
        { courseId: null }, // Global events like holidays
      ],
    },
    include: {
      course: { select: { title: true, code: true } },
    },
    orderBy: { startTime: "asc" },
  });
}

export async function deleteCalendarEvent(eventId: string) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  await db.calendarEvent.delete({
    where: { id: eventId, createdBy: session.user.id },
  });

  revalidatePath("/planner");
  return { success: true };
}
