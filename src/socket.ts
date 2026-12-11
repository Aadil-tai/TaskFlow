import { Server } from "socket.io";
import type { Server as HttpServer } from "http";
import { verifyToken } from "./utils/jwt.js";
import { prisma } from "./config/db.js";

let io: Server | null = null;

export function initSocket(httpServer: HttpServer) {
  const frontendUrl = process.env.FRONTEND_URL;

  io = new Server(httpServer, {
    cors: {
      origin: [
        "http://localhost:3000",
        "https://task-flow-frontend-snowy-six.vercel.app",
        ...(frontendUrl ? [frontendUrl] : []),
      ],
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (typeof token !== "string") {
      return next(new Error("Authentication required"));
    }

    try {
      socket.data.user = verifyToken(token);
      next();
    } catch {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    socket.on("joinProject", async (projectId: string) => {
      const user = socket.data.user as { sub: string; role: string };
      const project = await prisma.project.findFirst({
        where:
          user.role === "ADMIN"
            ? { id: projectId, deletedAt: null }
            : {
                id: projectId,
                deletedAt: null,
                OR: [{ createdBy: user.sub }, { members: { some: { userId: user.sub } } }],
              },
        select: { id: true },
      });

      if (project) {
        socket.join(`project:${projectId}`);
      }
    });
  });

  return io;
}

export function getIO(): Server {
  if (!io) {
    throw new Error("Socket.IO not initialized");
  }
  return io;
}
