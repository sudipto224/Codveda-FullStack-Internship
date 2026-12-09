const jwt = require("jsonwebtoken");
const cookie = require("cookie");
const config = require("../config");

let ioInstance = null;

function initSocket(server) {
  const { Server } = require("socket.io");

  ioInstance = new Server(server, {
    cors: {
      origin: config.clientUrl,
      methods: ["GET", "POST"],
      credentials: true,
    },
    transports: ["websocket", "polling"],
  });

  ioInstance.use((socket, next) => {
    // Prefer the HTTP-only cookie (server-side session). Never trust
    // client-supplied user IDs for room authorization; derive identity from
    // the verified JWT only. Fall back to auth.token/query for backward compat.
    const cookies = socket.handshake.headers.cookie
      ? cookie.parse(socket.handshake.headers.cookie)
      : {};

    let token = cookies.access_token;
    if (!token) {
      token =
        socket.handshake.auth?.token ||
        socket.handshake.headers["authorization"] ||
        (socket.handshake.query && socket.handshake.query.token);
    }

    if (!token) {
      return next(new Error("Authentication required"));
    }

    const cleanToken = token.startsWith("Bearer ") ? token.slice(7) : token;

    try {
      const decoded = jwt.verify(cleanToken, config.jwt.accessSecret);
      socket.userId = decoded.id;
      socket.userEmail = decoded.email;
      socket.userRole = decoded.role;
      next();
    } catch (err) {
      return next(new Error("Invalid or expired token"));
    }
  });

  ioInstance.on("connection", (socket) => {
    const room = `user_${socket.userId}`;
    socket.join(room);

    socket.emit("connected", {
      message: "WebSocket connected",
      room,
      userId: socket.userId,
      role: socket.userRole,
    });

    socket.on("join_room", (data) => {
      const targetRoom = `user_${socket.userId}`;
      socket.join(targetRoom);
      socket.emit("joined", { room: targetRoom });
    });

    socket.on("disconnect", (reason) => {
      socket.leave(room);
    });

    socket.on("error", (err) => {
      console.error("Socket error:", err.message);
      socket.emit("error", { message: err.message || "Socket error" });
    });
  });

  return ioInstance;
}

function getIo() {
  if (!ioInstance) {
    throw new Error("Socket.IO not initialized");
  }
  return ioInstance;
}

function notifyUser(userId, payload) {
  const io = getIo();
  io.to(`user_${userId}`).emit("notification", payload);
}

module.exports = { initSocket, getIo, notifyUser };
