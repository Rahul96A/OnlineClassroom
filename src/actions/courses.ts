"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { courseSchema } from "@/lib/validators/course";
import { revalidatePath } from "next/cache";

export async function createCourse(formData: FormData) {
  const session = await auth();
  if (!session?.user || (session.user.role !== "TEACHER" && session.user.role !== "ADMIN")) {
    return { error: "Unauthorized" };
  }

  const raw = {
    title: formData.get("title") as string,
    description: formData.get("description") as string,
    code: formData.get("code") as string,
    coverImage: formData.get("coverImage") as string,
    academicSessionId: formData.get("academicSessionId") as string || undefined,
  };

  const parsed = courseSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const course = await db.course.create({
    data: {
      ...parsed.data,
      teacherId: session.user.id,
    },
  });

  // Auto-create course channel and bulletin
  await db.channel.createMany({
    data: [
      { name: `${parsed.data.code} - General`, type: "COURSE", courseId: course.id },
      { name: `${parsed.data.code} - Bulletin`, type: "BULLETIN", courseId: course.id },
    ],
  });

  revalidatePath("/courses");
  return { success: true, courseId: course.id };
}

export async function getCourses() {
  const session = await auth();
  if (!session?.user) return [];

  if (session.user.role === "TEACHER" || session.user.role === "ADMIN") {
    return db.course.findMany({
      where: { teacherId: session.user.id },
      include: {
        _count: { select: { enrollments: true } },
        academicSession: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  return db.course.findMany({
    where: {
      isPublished: true,
      enrollments: { some: { userId: session.user.id, status: "ACTIVE" } },
    },
    include: {
      teacher: { select: { name: true, image: true } },
      _count: { select: { enrollments: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getCourseById(courseId: string) {
  return db.course.findUnique({
    where: { id: courseId },
    include: {
      teacher: { select: { id: true, name: true, image: true, email: true } },
      enrollments: {
        include: { user: { select: { id: true, name: true, email: true, image: true } } },
        where: { status: "ACTIVE" },
      },
      _count: { select: { enrollments: true, tests: true, documents: true } },
    },
  });
}

export async function publishCourse(courseId: string) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  await db.course.update({
    where: { id: courseId, teacherId: session.user.id },
    data: { isPublished: true },
  });

  revalidatePath("/courses");
  return { success: true };
}

export async function enrollInCourse(courseId: string) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const existing = await db.enrollment.findUnique({
    where: { userId_courseId: { userId: session.user.id, courseId } },
  });

  if (existing) return { error: "Already enrolled" };

  await db.enrollment.create({
    data: { userId: session.user.id, courseId },
  });

  // Add student to course channels
  const channels = await db.channel.findMany({ where: { courseId } });
  await db.channelMember.createMany({
    data: channels.map((ch) => ({
      channelId: ch.id,
      userId: session.user.id,
    })),
    skipDuplicates: true,
  });

  revalidatePath(`/courses/${courseId}`);
  return { success: true };
}

export async function getPublishedCourses() {
  return db.course.findMany({
    where: { isPublished: true },
    include: {
      teacher: { select: { name: true, image: true } },
      _count: { select: { enrollments: true } },
      academicSession: { select: { name: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}
