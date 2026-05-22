import { Server } from "socket.io";

let io;

// ─────────────────────────────────────────────────────────────────
// In-memory room state
// roomId → { code, language, stdin, users: Map<socketId, {id,name}>, messages: [] }
// ─────────────────────────────────────────────────────────────────
const roomStates = new Map();

const getRoom = (roomId) => roomStates.get(roomId);

const getOrCreateRoom = (roomId) => {
  if (!roomStates.has(roomId)) {
    roomStates.set(roomId, {
      code: "",
      language: "javascript",
      stdin: "",
      users: new Map(),   // socketId → { id, name }
      messages: [],       // last 100 messages
    });
  }
  return roomStates.get(roomId);
};

const pushMessage = (room, msg) => {
  room.messages.push(msg);
  if (room.messages.length > 100) room.messages.shift();
};

const getUserList = (room) => [...room.users.values()];

// ─────────────────────────────────────────────────────────────────
export const initSocket = (server) => {
  io = new Server(server, {
    cors: { origin: "*", methods: ["GET", "POST"] },
  });

  io.on("connection", (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // ── JOIN ROOM ─────────────────────────────────────────────────
    // Client sends: { roomId, userName }
    // Server sends back: room-state (full current state to joiner)
    //   and broadcasts user-joined + chat notification to others
    socket.on("join-room", ({ roomId, userName }) => {
      socket.join(roomId);
      socket.roomId   = roomId;
      socket.userName = userName;

      const room = getOrCreateRoom(roomId);
      room.users.set(socket.id, { id: socket.id, name: userName });

      // Send full room state to the user who just joined
      socket.emit("room-state", {
        code:     room.code,
        language: room.language,
        stdin:    room.stdin,
        users:    getUserList(room),
        messages: room.messages.slice(-50),
      });

      // System notification message
      const sysMsg = {
        id:         `${Date.now()}-${socket.id}`,
        senderName: userName,
        text:       `${userName} joined the room`,
        type:       "notification",
        timestamp:  new Date().toISOString(),
      };
      pushMessage(room, sysMsg);

      // Notify others: who joined + updated user list + chat notification
      socket.to(roomId).emit("user-joined", {
        user:  { id: socket.id, name: userName },
        users: getUserList(room),
      });
      socket.to(roomId).emit("chat-message", sysMsg);

      console.log(`👥 ${userName} joined room ${roomId} (${room.users.size} users)`);
    });

    // ── CODE CHANGE ───────────────────────────────────────────────
    // Client sends: { roomId, code }
    // Broadcasts to everyone else in room (not sender)
    socket.on("code-change", ({ roomId, code }) => {
      const room = getRoom(roomId);
      if (room) room.code = code;
      socket.to(roomId).emit("code-update", code);
    });

    // ── LANGUAGE CHANGE ───────────────────────────────────────────
    // Client sends: { roomId, language }
    // Broadcasts to ALL users in room (including sender to confirm)
    socket.on("language-change", ({ roomId, language }) => {
      const room = getRoom(roomId);
      if (room) room.language = language;
      io.to(roomId).emit("language-updated", {
        language,
        changedBy: socket.userName,
      });
    });

    // ── STDIN CHANGE ──────────────────────────────────────────────
    // Client sends: { roomId, stdin }
    // Broadcasts to everyone else in room
    socket.on("stdin-change", ({ roomId, stdin }) => {
      const room = getRoom(roomId);
      if (room) room.stdin = stdin;
      socket.to(roomId).emit("stdin-updated", stdin);
    });

    // ── CHAT MESSAGE ──────────────────────────────────────────────
    // Client sends: { roomId, text }
    // Broadcasts to ALL users in room (including sender)
    socket.on("chat-message", ({ roomId, text }) => {
      const room = getRoom(roomId);
      if (!room || !text?.trim()) return;

      const msg = {
        id:         `${Date.now()}-${socket.id}`,
        senderId:   socket.id,
        senderName: socket.userName,
        text:       text.trim(),
        type:       "message",
        timestamp:  new Date().toISOString(),
      };
      pushMessage(room, msg);
      io.to(roomId).emit("chat-message", msg);
    });

    // ── TYPING INDICATORS ─────────────────────────────────────────
    socket.on("typing-start", ({ roomId }) => {
      socket.to(roomId).emit("user-typing", {
        userId:   socket.id,
        userName: socket.userName,
      });
    });

    socket.on("typing-stop", ({ roomId }) => {
      socket.to(roomId).emit("user-stop-typing", { userId: socket.id });
    });

    // ── REVIEW EVENTS (unchanged) ─────────────────────────────────
    socket.on("review-start", ({ roomId, userName }) => {
      socket.to(roomId).emit("review-loading", userName);
    });

    // ── DISCONNECT ────────────────────────────────────────────────
    socket.on("disconnect", () => {
      if (!socket.roomId) return;

      const room = getRoom(socket.roomId);
      if (!room) return;

      room.users.delete(socket.id);

      if (room.users.size === 0) {
        // Clean up empty rooms
        roomStates.delete(socket.roomId);
      } else {
        const sysMsg = {
          id:         `${Date.now()}-${socket.id}`,
          senderName: socket.userName,
          text:       `${socket.userName} left the room`,
          type:       "notification",
          timestamp:  new Date().toISOString(),
        };
        pushMessage(room, sysMsg);

        io.to(socket.roomId).emit("user-left", {
          user:  { id: socket.id, name: socket.userName },
          users: getUserList(room),
        });
        io.to(socket.roomId).emit("chat-message", sysMsg);
      }

      console.log(`❌ ${socket.userName} left room ${socket.roomId}`);
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) throw new Error("Socket.io not initialized.");
  return io;
};