"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function sendMessage(channelId: string, content: string, parentId?: string) {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized" };

  const message = await db.message.create({
    data: {
      content,
      senderId: session.user.id,
      channelId,
      parentId,
    },
    include: {
      sender: { select: { name: true, image: true } },
    },
  });

  // Update last read
  await db.channelMember.updateMany({
    where: { channelId, userId: session.user.id },
    data: { lastReadAt: new Date() },
  });

  return { success: true, message };
}

export async function getMessages(channelId: string, cursor?: string, limit = 50) {
  const messages = await db.message.findMany({
    where: {
      channelId,
      parentId: null, // Only top-level messages
    },
    include: {
      sender: { select: { id: true, name: true, image: true } },
      _count: { select: { replies: true } },
    },
    orderBy: { createdAt: "desc" },
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });

  const hasMore = messages.length > limit;
  if (hasMore) messages.pop();

  return {
    messages: messages.reverse(),
    nextCursor: hasMore ? messages[0]?.id : undefined,
  };
}

export async function getThreadMessages(parentId: string) {
  return db.message.findMany({
    where: { parentId },
    include: {
      sender: { select: { id: true, name: true, image: true } },
    },
    orderBy: { createdAt: "asc" },
  });
}

export async function getUserChannels() {
  const session = await auth();
  if (!session?.user) return [];

  return db.channel.findMany({
    where: {
      members: { some: { userId: session.user.id } },
      isArchived: false,
    },
    include: {
      course: { select: { title: true, code: true } },
      _count: { select: { messages: true } },
      members: {
        where: { userId: session.user.id },
        select: { lastReadAt: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function pinMessage(messageId: string) {
  const session = await auth();
  if (!session?.user || session.user.role === "STUDENT") {
    return { error: "Unauthorized" };
  }

  await db.message.update({
    where: { id: messageId },
    data: { isPinned: true },
  });

  return { success: true };
}

export async function getBulletinMessages(courseId: string) {
  const bulletinChannel = await db.channel.findFirst({
    where: { courseId, type: "BULLETIN" },
  });
  if (!bulletinChannel) return [];

  return db.message.findMany({
    where: { channelId: bulletinChannel.id, isPinned: true },
    include: {
      sender: { select: { name: true, image: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}
