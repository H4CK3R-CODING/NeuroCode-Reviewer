import { useState } from "react";
import "./RoomBar.css";

const generateRoomId = () =>
  Math.random().toString(36).slice(2, 8).toUpperCase();

/**
 * RoomBar
 * Props:
 *  roomId       — current room ID (null = not in a room)
 *  userCount    — live users in room from socket
 *  isConnected  — socket connected status
 *  notification — temporary message e.g. "Ali joined"
 *  onJoin(id)   — called when creating or joining a room
 *  onLeave()    — called when leaving
 */
export default function RoomBar({
  roomId,
  userCount,
  isConnected,
  notification,
  onJoin,
  onLeave,
}) {
  const [inputId, setInputId] = useState("");
  const [showJoinInput, setShowJoinInput] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCreate = () => onJoin(generateRoomId());

  const handleJoin = () => {
    const id = inputId.trim().toUpperCase();
    if (id.length < 4) return;
    onJoin(id);
    setInputId("");
    setShowJoinInput(false);
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(roomId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // ── Not in a room ────────────────────────────────────────────
  if (!roomId) {
    return (
      <div className="room-bar room-bar--idle">
        <div className="room-bar-left">
          <span className="room-icon">🤝</span>
          <span className="room-text">Collaborate in real-time</span>
        </div>
        <div className="room-bar-right">
          {showJoinInput ? (
            <div className="room-join-row">
              <input
                className="room-input"
                placeholder="Room ID"
                value={inputId}
                maxLength={10}
                autoFocus
                onChange={(e) => setInputId(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === "Enter" && handleJoin()}
              />
              <button
                className="room-btn room-btn--primary"
                onClick={handleJoin}
              >
                Join
              </button>
              <button
                className="room-btn room-btn--ghost"
                onClick={() => setShowJoinInput(false)}
              >
                ✕
              </button>
            </div>
          ) : (
            <>
              <button
                className="room-btn room-btn--primary"
                onClick={handleCreate}
              >
                ＋ Create Room
              </button>
              <button
                className="room-btn room-btn--outline"
                onClick={() => setShowJoinInput(true)}
              >
                Enter Room ID
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  // ── Inside a room ────────────────────────────────────────────
  return (
    <div className="room-bar room-bar--active">
      <div className="room-bar-left">
        <span
          className={`room-dot ${isConnected ? "room-dot--live" : "room-dot--off"}`}
        />
        <span className="room-label">Room</span>
        <span className="room-id">{roomId}</span>
        <button
          className="room-copy-btn"
          onClick={handleCopy}
          title="Copy room ID"
        >
          {copied ? "✅" : "📋"}
        </button>
      </div>
      <div className="room-bar-right">
        {notification ? (
          <span className="room-notification animate-fade-up">
            {notification}
          </span>
        ) : (
          <span className="room-users">
            <span className="room-users-dot" />
            {userCount} online
          </span>
        )}
        <button className="room-btn room-btn--leave" onClick={onLeave}>
          Leave
        </button>
      </div>
    </div>
  );
}
