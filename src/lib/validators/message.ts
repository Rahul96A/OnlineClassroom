import { z } from "zod/v4";

export const messageSchema = z.object({
  content: z.string().min(1, "Message cannot be empty"),
  channelId: z.string().optional(),
  classroomSessionId: z.string().optional(),
  parentId: z.string().optional(),
});

export const channelSchema = z.object({
  name: z.string().min(1, "Channel name is required"),
  type: z.enum(["COURSE", "DIRECT", "GROUP", "BULLETIN"]),
  courseId: z.string().optional(),
});

export type MessageInput = z.infer<typeof messageSchema>;
export type ChannelInput = z.infer<typeof channelSchema>;
