import { z } from "zod/v4";

export const academicSessionSchema = z.object({
  name: z.string().min(2, "Name is required"),
  description: z.string().optional(),
  startDate: z.string(),
  endDate: z.string(),
  isTemplate: z.boolean().default(false),
});

export const classroomSessionSchema = z.object({
  title: z.string().min(2, "Title is required"),
  courseId: z.string(),
  scheduledAt: z.string(),
});

export type AcademicSessionInput = z.infer<typeof academicSessionSchema>;
export type ClassroomSessionInput = z.infer<typeof classroomSessionSchema>;
