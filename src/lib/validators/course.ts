import { z } from "zod/v4";

export const courseSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters"),
  description: z.string().optional(),
  code: z.string().min(2, "Course code is required"),
  coverImage: z.string().optional(),
  academicSessionId: z.string().optional(),
});

export type CourseInput = z.infer<typeof courseSchema>;
