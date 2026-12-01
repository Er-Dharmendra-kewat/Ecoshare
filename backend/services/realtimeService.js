import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { findAccountById } from "./accountService.js";
import { isAllowedClientOrigin } from "../utils/clientOrigins.js";

let io;

const readCookie = (cookieHeader, name) => {
  const entry = cookieHeader
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));

  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : null;
};

export const initializeRealtime = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: (origin, callback) =>
        callback(null, !origin || isAllowedClientOrigin(origin)),
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = readCookie(socket.handshake.headers.cookie, "token");
      if (!token || !process.env.JWT_SECRET) {
        next(new Error("Authentication required."));
        return;
      }

      const { id, role } = jwt.verify(token, process.env.JWT_SECRET);
      const user = await findAccountById(id, role, "_id isActive");
      if (!user || !user.isActive) {
        next(new Error("An active account is required."));
        return;
      }

      socket.data.userId = user._id.toString();
      next();
    } catch {
      next(new Error("Invalid or expired authentication cookie."));
    }
  });

  io.on("connection", (socket) => {
    socket.join(socket.data.userId);
  });

  return io;
};

export const notifyUser = (userId, notification) => {
  if (!io || !userId) return;
  io.to(userId.toString()).emit("notification", {
    ...notification,
    createdAt: new Date().toISOString(),
  });
};

export const disconnectUser = (userId) => {
  if (!io || !userId) return;
  io.in(userId.toString()).disconnectSockets(true);
};
