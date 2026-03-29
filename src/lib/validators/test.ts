import { z } from "zod/v4";

export const questionSchema = z.object({
  type: z.enum([
    "MULTIPLE_CHOICE",
    "MULTIPLE_SELECT",
    "TRUE_FALSE",
    "SHORT_ANSWER",
    "ESSAY",
    "FILL_IN_BLANK",
  ]),
  text: z.string().min(1, "Question text is required"),
  metadata: z.record(z.string(), z.unknown()),
  points: z.number().min(0).default(1),
  difficulty: z.number().min(1).max(5).default(1),
  tags: z.array(z.string()).default([]),
  questionBankId: z.string(),
});

export const testSchema = z.object({
  title: z.string().min(2, "Title is required"),
  description: z.string().optional(),
  courseId: z.string(),
  rules: z.record(z.string(), z.unknown()),
});

export const poolRuleSchema = z.object({
  bankId: z.string(),
  count: z.number().min(1),
  difficulty: z.array(z.number().min(1).max(5)).optional(),
  tags: z.array(z.string()).optional(),
});

export type QuestionInput = z.infer<typeof questionSchema>;
export type TestInput = z.infer<typeof testSchema>;
export type PoolRuleInput = z.infer<typeof poolRuleSchema>;
