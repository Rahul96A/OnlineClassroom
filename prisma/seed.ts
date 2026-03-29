import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Create admin user
  const adminPassword = await bcrypt.hash("admin123", 12);
  const admin = await prisma.user.upsert({
    where: { email: "admin@droana.com" },
    update: {},
    create: {
      name: "Admin User",
      email: "admin@droana.com",
      password: adminPassword,
      role: "ADMIN",
      emailVerified: new Date(),
    },
  });

  // Create teacher
  const teacherPassword = await bcrypt.hash("teacher123", 12);
  const teacher = await prisma.user.upsert({
    where: { email: "teacher@droana.com" },
    update: {},
    create: {
      name: "Dr. Smith",
      email: "teacher@droana.com",
      password: teacherPassword,
      role: "TEACHER",
      emailVerified: new Date(),
    },
  });

  // Create students
  const studentPassword = await bcrypt.hash("student123", 12);
  const student1 = await prisma.user.upsert({
    where: { email: "student1@droana.com" },
    update: {},
    create: {
      name: "Alice Johnson",
      email: "student1@droana.com",
      password: studentPassword,
      role: "STUDENT",
      emailVerified: new Date(),
    },
  });

  const student2 = await prisma.user.upsert({
    where: { email: "student2@droana.com" },
    update: {},
    create: {
      name: "Bob Williams",
      email: "student2@droana.com",
      password: studentPassword,
      role: "STUDENT",
      emailVerified: new Date(),
    },
  });

  // Create academic session template
  const template = await prisma.academicSession.upsert({
    where: { id: "template-fall-2026" },
    update: {},
    create: {
      id: "template-fall-2026",
      name: "Semester Template",
      description: "A reusable template for semester setup",
      startDate: new Date("2026-08-15"),
      endDate: new Date("2026-12-15"),
      isTemplate: true,
    },
  });

  // Create active session
  const activeSession = await prisma.academicSession.upsert({
    where: { id: "session-spring-2026" },
    update: {},
    create: {
      id: "session-spring-2026",
      name: "Spring 2026",
      description: "Current spring semester",
      startDate: new Date("2026-01-15"),
      endDate: new Date("2026-05-15"),
      isActive: true,
    },
  });

  // Create courses
  const cs101 = await prisma.course.upsert({
    where: { id: "course-cs101" },
    update: {},
    create: {
      id: "course-cs101",
      title: "Introduction to Computer Science",
      description: "A foundational course covering programming basics, data structures, and algorithms.",
      code: "CS101",
      teacherId: teacher.id,
      academicSessionId: activeSession.id,
      isPublished: true,
    },
  });

  const math201 = await prisma.course.upsert({
    where: { id: "course-math201" },
    update: {},
    create: {
      id: "course-math201",
      title: "Linear Algebra",
      description: "Vectors, matrices, eigenvalues, and linear transformations.",
      code: "MATH201",
      teacherId: teacher.id,
      academicSessionId: activeSession.id,
      isPublished: true,
    },
  });

  // Enroll students
  await prisma.enrollment.createMany({
    data: [
      { userId: student1.id, courseId: cs101.id },
      { userId: student2.id, courseId: cs101.id },
      { userId: student1.id, courseId: math201.id },
    ],
    skipDuplicates: true,
  });

  // Create channels for courses
  const cs101General = await prisma.channel.upsert({
    where: { id: "channel-cs101-general" },
    update: {},
    create: {
      id: "channel-cs101-general",
      name: "CS101 - General",
      type: "COURSE",
      courseId: cs101.id,
    },
  });

  await prisma.channel.upsert({
    where: { id: "channel-cs101-bulletin" },
    update: {},
    create: {
      id: "channel-cs101-bulletin",
      name: "CS101 - Bulletin",
      type: "BULLETIN",
      courseId: cs101.id,
    },
  });

  // Add members to channels
  await prisma.channelMember.createMany({
    data: [
      { channelId: cs101General.id, userId: teacher.id, role: "ADMIN" },
      { channelId: cs101General.id, userId: student1.id },
      { channelId: cs101General.id, userId: student2.id },
    ],
    skipDuplicates: true,
  });

  // Create a question bank with sample questions
  const bank = await prisma.questionBank.upsert({
    where: { id: "bank-cs101" },
    update: {},
    create: {
      id: "bank-cs101",
      name: "CS101 Question Pool",
      description: "Questions for Introduction to Computer Science",
      courseId: cs101.id,
    },
  });

  // Create sample questions
  const sampleQuestions = [
    {
      type: "MULTIPLE_CHOICE" as const,
      text: "What is the time complexity of binary search?",
      metadata: {
        options: [
          { id: "a", text: "O(n)", isCorrect: false },
          { id: "b", text: "O(log n)", isCorrect: true },
          { id: "c", text: "O(n^2)", isCorrect: false },
          { id: "d", text: "O(1)", isCorrect: false },
        ],
        explanation: "Binary search halves the search space each time.",
      },
      points: 2,
      difficulty: 2,
      tags: ["algorithms", "searching"],
    },
    {
      type: "TRUE_FALSE" as const,
      text: "A stack follows the LIFO (Last In, First Out) principle.",
      metadata: { correctAnswer: true, explanation: "Stack is a LIFO data structure." },
      points: 1,
      difficulty: 1,
      tags: ["data-structures"],
    },
    {
      type: "SHORT_ANSWER" as const,
      text: "What keyword is used to define a function in Python?",
      metadata: { acceptedAnswers: ["def"], caseSensitive: true },
      points: 1,
      difficulty: 1,
      tags: ["python", "basics"],
    },
    {
      type: "ESSAY" as const,
      text: "Explain the difference between a linked list and an array. When would you choose one over the other?",
      metadata: { rubric: "Correct comparison (3pts), use cases (2pts), clarity (1pt)", maxWords: 300 },
      points: 6,
      difficulty: 3,
      tags: ["data-structures"],
    },
  ];

  for (const q of sampleQuestions) {
    await prisma.question.create({
      data: {
        ...q,
        questionBankId: bank.id,
      },
    });
  }

  // Create a classroom session
  await prisma.classroomSession.upsert({
    where: { id: "session-cs101-1" },
    update: {},
    create: {
      id: "session-cs101-1",
      title: "Week 1: Introduction to Programming",
      courseId: cs101.id,
      status: "SCHEDULED",
      scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    },
  });

  // Create calendar events
  await prisma.calendarEvent.createMany({
    data: [
      {
        title: "CS101: Introduction to Programming",
        type: "CLASS",
        startTime: new Date(Date.now() + 24 * 60 * 60 * 1000),
        courseId: cs101.id,
        createdBy: teacher.id,
      },
      {
        title: "CS101 Midterm Exam",
        type: "TEST",
        startTime: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        courseId: cs101.id,
        createdBy: teacher.id,
      },
    ],
    skipDuplicates: true,
  });

  console.log("Seed complete!");
  console.log("  Admin:    admin@droana.com / admin123");
  console.log("  Teacher:  teacher@droana.com / teacher123");
  console.log("  Student1: student1@droana.com / student123");
  console.log("  Student2: student2@droana.com / student123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
