import type { Namespace } from "socket.io";
import type { PrismaClient } from "@prisma/client";

export function setupClassroomNamespace(nsp: Namespace, prisma: PrismaClient) {
  nsp.on("connection", (socket) => {
    console.log(`[Classroom] User connected: ${socket.data.userId}`);

    socket.on("classroom:join", async ({ sessionId }) => {
      const room = `classroom:${sessionId}`;
      socket.join(room);

      // Record participant
      try {
        await prisma.classroomParticipant.upsert({
          where: {
            userId_classroomSessionId: {
              userId: socket.data.userId,
              classroomSessionId: sessionId,
            },
          },
          create: {
            userId: socket.data.userId,
            classroomSessionId: sessionId,
          },
          update: {
            leftAt: null,
          },
        });
      } catch (e) {
        // Ignore if session doesn't exist
      }

      // Notify others
      socket.to(room).emit("participant:join", {
        userId: socket.data.userId,
        name: socket.data.userName || "Anonymous",
      });

      // Send current whiteboard state to the joining user
      const session = await prisma.classroomSession.findUnique({
        where: { id: sessionId },
        select: { whiteboardState: true },
      });
      if (session?.whiteboardState) {
        socket.emit("whiteboard:full-sync", { elements: session.whiteboardState });
      }
    });

    socket.on("classroom:leave", async ({ sessionId }) => {
      const room = `classroom:${sessionId}`;
      socket.leave(room);

      try {
        await prisma.classroomParticipant.update({
          where: {
            userId_classroomSessionId: {
              userId: socket.data.userId,
              classroomSessionId: sessionId,
            },
          },
          data: { leftAt: new Date() },
        });
      } catch (e) {
        // Ignore
      }

      socket.to(room).emit("participant:leave", { userId: socket.data.userId });
    });

    socket.on("whiteboard:update", ({ elements }) => {
      // Broadcast to all rooms the socket is in (except itself)
      for (const room of socket.rooms) {
        if (room.startsWith("classroom:")) {
          socket.to(room).emit("whiteboard:update", {
            elements,
            sender: socket.data.userId,
          });
        }
      }
    });

    socket.on("content:change", ({ url, type }) => {
      for (const room of socket.rooms) {
        if (room.startsWith("classroom:")) {
          socket.to(room).emit("content:change", { url, type });
        }
      }
    });

    socket.on("disconnect", async () => {
      console.log(`[Classroom] User disconnected: ${socket.data.userId}`);
    });
  });
}
