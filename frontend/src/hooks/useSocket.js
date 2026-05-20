import { useEffect, useRef, useState, useCallback } from "react";
import { io } from "socket.io-client";

const useSocket = ({
  roomId,
  userName,
  onCodeUpdate,
  onReviewDone,
  onReviewLoading,
}) => {
  const socketRef = useRef(null);
  const [userCount, setUserCount] = useState(1);
  const [notification, setNotification] = useState("");
  const [isConnected, setIsConnected] = useState(false);

  const showNotification = useCallback((msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3000);
  }, []);

  useEffect(() => {
    if (!roomId || !userName) return;

    socketRef.current = io(import.meta.env.VITE_API_URL, {
      transports: ["websocket"],
    });

    const socket = socketRef.current;

    socket.on("connect", () => {
      setIsConnected(true);
      socket.emit("join-room", { roomId, userName });
    });

    socket.on("disconnect", () => setIsConnected(false));

    socket.on("room-users", (count) => setUserCount(count));
    socket.on("user-joined", (name) =>
      showNotification(`👋 ${name} joined the room`),
    );
    socket.on("user-left", (name) =>
      showNotification(`👋 ${name} left the room`),
    );

    // ✅ FIX: When joining, server sends current room code — load it into editor
    socket.on("sync-code", (code) => onCodeUpdate?.(code));

    // Ongoing code changes from teammates
    socket.on("code-update", (code) => onCodeUpdate?.(code));

    socket.on("review-loading", (name) => onReviewLoading?.(name));
    socket.on("review-done", ({ response }) => onReviewDone?.(response));

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setIsConnected(false);
    };
  }, [roomId, userName]);

  const emitCodeChange = useCallback(
    (code) => {
      socketRef.current?.emit("code-change", { roomId, code });
    },
    [roomId],
  );

  const emitReviewStart = useCallback(() => {
    socketRef.current?.emit("review-start", { roomId, userName });
  }, [roomId, userName]);

  return {
    emitCodeChange,
    emitReviewStart,
    userCount,
    notification,
    isConnected,
  };
};

export default useSocket;
