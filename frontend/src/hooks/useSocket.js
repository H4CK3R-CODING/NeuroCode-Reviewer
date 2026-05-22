// src/hooks/useSocket.js
import { useEffect, useRef, useState, useCallback } from "react";
import { io } from "socket.io-client";

/**
 * useSocket — manages Socket.io for collaborative rooms.
 *
 * Callbacks (all optional, stable refs recommended via useCallback):
 *   onRoomState(state)          – full room state on join { code, language, stdin, users, messages }
 *   onCodeUpdate(code)          – another user changed the code
 *   onLanguageUpdated(lang, by) – another user changed the language
 *   onStdinUpdated(stdin)       – another user changed stdin
 *   onChatMessage(msg)          – new chat message { id, senderId, senderName, text, type, timestamp }
 *   onReviewLoading(name)       – teammate triggered a review
 *   onReviewDone(response)      – review result from teammate's action
 */
const useSocket = ({
  roomId,
  userName,
  onRoomState,
  onCodeUpdate,
  onLanguageUpdated,
  onStdinUpdated,
  onChatMessage,
  onReviewLoading,
  onReviewDone,
}) => {
  const socketRef = useRef(null);

  const [users, setUsers] = useState([]); // { id, name }[]
  const [isConnected, setIsConnected] = useState(false);
  const [notification, setNotification] = useState("");
  const [typingUsers, setTypingUsers] = useState([]); // { userId, userName }[]

  // Derived: total user count
  const userCount = users.length;

  // Show a toast notification for 3 s then clear
  const showNotification = useCallback((msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3000);
  }, []);

  // ── Connect / Disconnect ─────────────────────────────────────────
  useEffect(() => {
    if (!roomId || !userName) return;

    const socket = io(import.meta.env.VITE_API_URL, {
      transports: ["websocket"],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1500,
    });
    socketRef.current = socket;

    socket.on("connect", () => {
      setIsConnected(true);
      socket.emit("join-room", { roomId, userName });
    });

    socket.on("disconnect", () => setIsConnected(false));

    socket.on("reconnect", () => {
      setIsConnected(true);
      socket.emit("join-room", { roomId, userName });
    });

    // ── Room state on join ────────────────────────────────────────
    socket.on("room-state", (state) => {
      setUsers(state.users || []);
      onRoomState?.(state);
    });

    // ── User presence ─────────────────────────────────────────────
    socket.on("user-joined", ({ user, users: updatedUsers }) => {
      setUsers(updatedUsers);
      showNotification(`👋 ${user.name} joined`);
    });

    socket.on("user-left", ({ user, users: updatedUsers }) => {
      setUsers(updatedUsers);
      showNotification(`👋 ${user.name} left`);
    });

    // ── Editor sync ───────────────────────────────────────────────
    socket.on("code-update", (code) => onCodeUpdate?.(code));

    socket.on("language-updated", ({ language, changedBy }) => {
      onLanguageUpdated?.(language, changedBy);
    });

    socket.on("stdin-updated", (stdin) => onStdinUpdated?.(stdin));

    // ── Chat ──────────────────────────────────────────────────────
    socket.on("chat-message", (msg) => onChatMessage?.(msg));

    // ── Typing indicators ─────────────────────────────────────────
    socket.on("user-typing", ({ userId, userName: name }) => {
      setTypingUsers((prev) => {
        if (prev.find((u) => u.userId === userId)) return prev;
        return [...prev, { userId, userName: name }];
      });
    });

    socket.on("user-stop-typing", ({ userId }) => {
      setTypingUsers((prev) => prev.filter((u) => u.userId !== userId));
    });

    // ── Review sync (unchanged) ───────────────────────────────────
    socket.on("review-loading", (name) => onReviewLoading?.(name));
    socket.on("review-done", ({ response }) => onReviewDone?.(response));

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setIsConnected(false);
      setUsers([]);
    };
  }, [roomId, userName]);

  // ── Emit helpers ────────────────────────────────────────────────

  const emitCodeChange = useCallback(
    (code) => {
      socketRef.current?.emit("code-change", { roomId, code });
    },
    [roomId],
  );

  const emitLanguageChange = useCallback(
    (language) => {
      socketRef.current?.emit("language-change", { roomId, language });
    },
    [roomId],
  );

  const emitStdinChange = useCallback(
    (stdin) => {
      socketRef.current?.emit("stdin-change", { roomId, stdin });
    },
    [roomId],
  );

  const emitChatMessage = useCallback(
    (text) => {
      socketRef.current?.emit("chat-message", { roomId, text });
    },
    [roomId],
  );

  const emitTypingStart = useCallback(() => {
    socketRef.current?.emit("typing-start", { roomId });
  }, [roomId]);

  const emitTypingStop = useCallback(() => {
    socketRef.current?.emit("typing-stop", { roomId });
  }, [roomId]);

  const emitReviewStart = useCallback(() => {
    socketRef.current?.emit("review-start", { roomId, userName });
  }, [roomId, userName]);

  return {
    // state
    users,
    userCount,
    isConnected,
    notification,
    typingUsers,
    // emitters
    emitCodeChange,
    emitLanguageChange,
    emitStdinChange,
    emitChatMessage,
    emitTypingStart,
    emitTypingStop,
    emitReviewStart,
  };
};

export default useSocket;
