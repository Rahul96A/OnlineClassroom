import type { Socket } from "socket.io";
import type { PrismaClient } from "@prisma/client";

export function authenticateSocket(prisma: PrismaClient) {
  return async (socket: Socket, next: (err?: Error) => void) => {
    const token = socket.handshake.auth.token as string | undefined;

    if (!token) {
      // Allow connection without auth for now (dev mode)
      // In production, reject: return next(new Error("Authentication required"));
      socket.data.userId = "anonymous";
      socket.data.role = "STUDENT";
      return next();
    }

    try {
      // Look up the session token in the database
      const session = await prisma.session.findUnique({
        where: { sessionToken: token },
        include: { user: { select: { id: true, name: true, role: true, image: true } } },
      });

      if (!session || session.expires < new Date()) {
        return next(new Error("Invalid or expired session"));
      }

      socket.data.userId = session.user.id;
      socket.data.userName = session.user.name;
      socket.data.role = session.user.role;
      socket.data.userImage = session.user.image;

      next();
    } catch (error) {
      next(new Error("Authentication failed"));
    }
  };
}
