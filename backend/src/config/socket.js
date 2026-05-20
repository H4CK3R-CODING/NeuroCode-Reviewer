import { Server } from "socket.io";

let io;

// Stores the latest code for each active room
// { roomId: { code: string } }
const roomStates = new Map();

export const initSocket = (server) => {
  io = new Server(server, {
    cors: { origin: "*", methods: ["GET", "POST"] },
  });

  io.on("connection", (socket) => {
    console.log(`🔌 Connected: ${socket.id}`);

    // ── Join a room ──────────────────────────────────────────────
    socket.on("join-room", ({ roomId, userName }) => {
      socket.join(roomId);
      socket.roomId = roomId;
      socket.userName = userName;

      // ✅ FIX: Send existing code to the new joiner immediately
      // so they start on the same code as everyone else in the room
      if (roomStates.has(roomId)) {
        socket.emit("sync-code", roomStates.get(roomId).code);
      }

      const count = io.sockets.adapter.rooms.get(roomId)?.size || 1;
      io.to(roomId).emit("room-users", count);
      socket.to(roomId).emit("user-joined", userName);
      console.log(`👥 ${userName} joined room ${roomId} — ${count} online`);
    });

    // ── Live code sync ───────────────────────────────────────────
    socket.on("code-change", ({ roomId, code }) => {
      // ✅ FIX: Always keep the latest code saved in roomStates
      roomStates.set(roomId, { code });
      socket.to(roomId).emit("code-update", code);
    });

    // ── Review started ───────────────────────────────────────────
    socket.on("review-start", ({ roomId, userName }) => {
      socket.to(roomId).emit("review-loading", userName);
    });

    // ── Disconnect ───────────────────────────────────────────────
    socket.on("disconnect", () => {
      if (socket.roomId) {
        const count = io.sockets.adapter.rooms.get(socket.roomId)?.size || 0;
        io.to(socket.roomId).emit("room-users", count);
        io.to(socket.roomId).emit("user-left", socket.userName);

        // Clean up room state when room becomes empty
        if (count === 0) {
          roomStates.delete(socket.roomId);
          console.log(`🗑️  Room ${socket.roomId} is empty — state cleared`);
        }

        console.log(
          `❌ ${socket.userName} left room ${socket.roomId} — ${count} remaining`,
        );
      }
    });
  });

  return io;
};

export const getIO = () => {
  if (!io) throw new Error("Socket.io not initialized. Call initSocket first.");
  return io;
};
