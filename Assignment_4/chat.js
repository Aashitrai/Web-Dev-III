const jwt = require("jsonwebtoken");
const { ObjectId } = require("mongodb");
const { getDB } = require("../config/db");
const appEvents = require("../events/appEvents");

function registerSocketHandlers(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth && socket.handshake.auth.token;
      if (!token) return next(new Error("Authentication token required"));
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (!ObjectId.isValid(payload.sub)) return next(new Error("Invalid token"));
      const user = await getDB().collection("users").findOne(
        { _id: new ObjectId(payload.sub) },
        { projection: { password: 0 } }
      );
      if (!user) return next(new Error("User not found"));
      socket.user = user;
      next();
    } catch {
      next(new Error("Socket authentication failed"));
    }
  });

  io.on("connection", (socket) => {
    console.log(`[chat] user connected: ${socket.user.username}`);
    socket.join("general");

    socket.emit("chat:system", { message: "Connected to the general room" });

    socket.on("chat:message", async (payload = {}) => {
      const message = String(payload.message || "").trim();
      if (!message || message.length > 500) return;

      const record = {
        username: socket.user.username,
        userId: socket.user._id,
        room: "general",
        message,
        createdAt: new Date()
      };
      await getDB().collection("messages").insertOne(record);
      appEvents.emit("chat:message", { username: record.username, room: record.room });

      io.to("general").emit("chat:message", {
        username: record.username,
        message: record.message,
        createdAt: record.createdAt
      });
    });

    socket.on("disconnect", () => {
      console.log(`[chat] user disconnected: ${socket.user.username}`);
    });
  });
}

module.exports = { registerSocketHandlers };
