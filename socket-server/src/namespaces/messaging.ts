import type { Namespace } from "socket.io";
import type { PrismaClient } from "@prisma/client";

export function setupMessagingNamespace(nsp: Namespace, prisma: PrismaClient) {
  nsp.on("connection", (socket) => {
    console.log(`[Messaging] User connected: ${socket.data.userId}`);

    socket.on("channel:join", ({ channelId }) => {
      socket.join(`channel:${channelId}`);
    });

    socket.on("channel:leave", ({ channelId }) => {
      socket.leave(`channel:${channelId}`);
    });

    socket.on("message:send", async ({ channelId, content, parentId }) => {
      try {
        // Persist message to database
        const message = await prisma.message.create({
          data: {
            content,
            senderId: socket.data.userId,
            channelId,
            parentId,
          },
        });

        // Broadcast to channel
        nsp.to(`channel:${channelId}`).emit("message:new", {
          id: message.id,
          content: message.content,
          senderId: socket.data.userId,
          senderName: socket.data.userName || "Anonymous",
          senderImage: socket.data.userImage,
          channelId,
          parentId: parentId || undefined,
          createdAt: message.createdAt.toISOString(),
        });
      } catch (error) {
        console.error("[Messaging] Failed to send message:", error);
      }
    });

    socket.on("typing:start", ({ channelId }) => {
      socket.to(`channel:${channelId}`).emit("typing:start", {
        userId: socket.data.userId,
        name: socket.data.userName || "Anonymous",
      });
    });

    socket.on("typing:stop", ({ channelId }) => {
      socket.to(`channel:${channelId}`).emit("typing:stop", {
        userId: socket.data.userId,
      });
    });

    socket.on("disconnect", () => {
      console.log(`[Messaging] User disconnected: ${socket.data.userId}`);
    });
  });
}
