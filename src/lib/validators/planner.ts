import { z } from "zod/v4";

export const calendarEventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  type: z.enum(["CLASS", "TEST", "ASSIGNMENT", "HOLIDAY", "CUSTOM"]).default("CUSTOM"),
  startTime: z.string(),
  endTime: z.string().optional(),
  isAllDay: z.boolean().default(false),
  courseId: z.string().optional(),
  academicSessionId: z.string().optional(),
});

export type CalendarEventInput = z.infer<typeof calendarEventSchema>;
