import "dotenv/config";
import { createServer } from "http";
import { Server } from "socket.io";
import { PrismaClient } from "@prisma/client";
import { setupClassroomNamespace } from "./namespaces/classroom";
import { setupMessagingNamespace } from "./namespaces/messaging";
import { authenticateSocket } from "./middleware/auth";

const prisma = new PrismaClient();
const httpServer = createServer();

const io = new Server(httpServer, {
  cors: {
    origin: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
    methods: ["GET", "POST"],
    credentials: true,
  },
  transports: ["websocket", "polling"],
});

// Global auth middleware
io.use(authenticateSocket(prisma));

// Namespace setup
const classroomNsp = io.of("/classroom");
classroomNsp.use(authenticateSocket(prisma));
setupClassroomNamespace(classroomNsp, prisma);

const messagingNsp = io.of("/messaging");
messagingNsp.use(authenticateSocket(prisma));
setupMessagingNamespace(messagingNsp, prisma);

// Default namespace for general connectivity
io.on("connection", (socket) => {
  console.log(`[Main] User connected: ${socket.data.userId}`);

  socket.on("disconnect", () => {
    console.log(`[Main] User disconnected: ${socket.data.userId}`);
  });
});

const PORT = parseInt(process.env.SOCKET_PORT || "3001");
httpServer.listen(PORT, () => {
  console.log(`Socket.io server running on port ${PORT}`);
});
