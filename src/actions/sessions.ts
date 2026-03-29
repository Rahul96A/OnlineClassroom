"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { academicSessionSchema, classroomSessionSchema } from "@/lib/validators/session";
import { revalidatePath } from "next/cache";

export async function createAcademicSession(formData: FormData) {
  const session = await auth();
  if (!session?.user || session.user.role === "STUDENT") {
    return { error: "Unauthorized" };
  }

  const raw = {
    name: formData.get("name") as string,
    description: formData.get("description") as string,
    startDate: formData.get("startDate") as string,
    endDate: formData.get("endDate") as string,
    isTemplate: formData.get("isTemplate") === "true",
  };

  const parsed = academicSessionSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const academicSession = await db.academicSession.create({
    data: {
      name: parsed.data.name,
      description: parsed.data.description,
      startDate: new Date(parsed.data.startDate),
      endDate: new Date(parsed.data.endDate),
      isTemplate: parsed.data.isTemplate,
    },
  });

  revalidatePath("/sessions");
  return { success: true, sessionId: academicSession.id };
}

export async function cloneAcademicSession(
  templateId: string,
  newName: string,
  startDate: string,
  endDate: string
) {
  const session = await auth();
  if (!session?.user || session.user.role === "STUDENT") {
    return { error: "Unauthorized" };
  }

  const result = await db.$transaction(async (tx) => {
    const template = await tx.academicSession.findUnique({
      where: { id: templateId },
      include: {
        courses: {
          include: {
            documents: true,
          },
        },
      },
    });

    if (!template) throw new Error("Template not found");

    const newSession = await tx.academicSession.create({
      data: {
        name: newName,
        description: template.description,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        clonedFrom: templateId,
        isTemplate: false,
      },
    });

    for (const course of template.courses) {
      const newCourse = await tx.course.create({
        data: {
          title: course.title,
          description: course.description,
          code: course.code,
          coverImage: course.coverImage,
          teacherId: course.teacherId,
          academicSessionId: newSession.id,
        },
      });

      // Create default channels for cloned course
      await tx.channel.createMany({
        data: [
          { name: `${course.code} - General`, type: "COURSE", courseId: newCourse.id },
          { name: `${course.code} - Bulletin`, type: "BULLETIN", courseId: newCourse.id },
        ],
      });
    }

    return newSession.id;
  });

  revalidatePath("/sessions");
  return { success: true, sessionId: result };
}

export async function getAcademicSessions() {
  return db.academicSession.findMany({
    include: {
      _count: { select: { courses: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getTemplates() {
  return db.academicSession.findMany({
    where: { isTemplate: true },
    include: {
      _count: { select: { courses: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

// Classroom Session actions
export async function createClassroomSession(formData: FormData) {
  const session = await auth();
  if (!session?.user || session.user.role === "STUDENT") {
    return { error: "Unauthorized" };
  }

  const raw = {
    title: formData.get("title") as string,
    courseId: formData.get("courseId") as string,
    scheduledAt: formData.get("scheduledAt") as string,
  };

  const parsed = classroomSessionSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const classroomSession = await db.classroomSession.create({
    data: {
      title: parsed.data.title,
      courseId: parsed.data.courseId,
      scheduledAt: new Date(parsed.data.scheduledAt),
    },
  });

  // Auto-create calendar event
  await db.calendarEvent.create({
    data: {
      title: parsed.data.title,
      type: "CLASS",
      startTime: new Date(parsed.data.scheduledAt),
      courseId: parsed.data.courseId,
      createdBy: session.user.id,
    },
  });

  revalidatePath("/classroom");
  revalidatePath("/planner");
  return { success: true, sessionId: classroomSession.id };
}

export async function startClassroomSession(sessionId: string) {
  const session = await auth();
  if (!session?.user || session.user.role === "STUDENT") {
    return { error: "Unauthorized" };
  }

  await db.classroomSession.update({
    where: { id: sessionId },
    data: { status: "LIVE", startedAt: new Date() },
  });

  revalidatePath("/classroom");
  return { success: true };
}

export async function endClassroomSession(sessionId: string, whiteboardState?: unknown) {
  const session = await auth();
  if (!session?.user || session.user.role === "STUDENT") {
    return { error: "Unauthorized" };
  }

  await db.classroomSession.update({
    where: { id: sessionId },
    data: {
      status: "ENDED",
      endedAt: new Date(),
      whiteboardState: whiteboardState ? JSON.parse(JSON.stringify(whiteboardState)) : undefined,
    },
  });

  revalidatePath("/classroom");
  return { success: true };
}

export async function getClassroomSessions(courseId?: string) {
  const session = await auth();
  if (!session?.user) return [];

  const isTeacher = session.user.role === "TEACHER" || session.user.role === "ADMIN";

  return db.classroomSession.findMany({
    where: {
      ...(courseId ? { courseId } : {}),
      course: isTeacher
        ? { teacherId: session.user.id }
        : { enrollments: { some: { userId: session.user.id } } },
    },
    include: {
      course: { select: { title: true, code: true } },
      _count: { select: { participants: true } },
    },
    orderBy: { scheduledAt: "desc" },
  });
}
