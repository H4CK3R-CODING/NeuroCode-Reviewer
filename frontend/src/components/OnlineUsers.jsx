// src/components/OnlineUsers.jsx
/**
 * OnlineUsers
 * Displays the list of users currently in a collaborative room.
 *
 * Props:
 *   users      – { id, name }[] — all users in room
 *   mySocketId – string — socket.id of the current user (to mark "you")
 *   typingUsers – { userId, userName }[] — who is currently typing in chat
 */
export default function OnlineUsers({ users, mySocketId, typingUsers = [] }) {
  const typingIds = new Set(typingUsers.map((u) => u.userId));

  return (
    <div className="flex flex-col gap-1.5">
      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-1">
        Online · {users.length}
      </p>

      <div className="flex flex-col gap-1">
        {users.map((u, i) => {
          const isMe = u.id === mySocketId;
          const isTyping = typingIds.has(u.id);
          const dotColor = USER_COLORS[i % USER_COLORS.length];

          return (
            <div
              key={u.id}
              className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg
                         hover:bg-white/[0.04] transition-colors"
            >
              {/* Avatar dot */}
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center
                               text-xs font-bold text-white shrink-0 ${dotColor}`}
              >
                {u.name.charAt(0).toUpperCase()}
              </div>

              {/* Name + badge */}
              <div className="flex-1 min-w-0">
                <span className="text-sm text-slate-300 truncate block leading-tight">
                  {u.name}
                  {isMe && (
                    <span className="ml-1.5 text-[10px] text-slate-500 font-normal">
                      (you)
                    </span>
                  )}
                </span>
                {isTyping && (
                  <span className="text-[10px] text-violet-400 flex items-center gap-1 mt-0.5">
                    <TypingDots /> typing in chat…
                  </span>
                )}
              </div>

              {/* Live indicator */}
              <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 animate-pulse" />
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Animated typing dots
function TypingDots() {
  return (
    <span className="inline-flex gap-0.5 items-end h-3">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1 h-1 rounded-full bg-violet-400"
          style={{ animation: `bounce 0.9s ${i * 0.15}s ease-in-out infinite` }}
        />
      ))}
      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); opacity: 0.4; }
          50%       { transform: translateY(-3px); opacity: 1; }
        }
      `}</style>
    </span>
  );
}

// Distinct background colors cycling through users
const USER_COLORS = [
  "bg-violet-600",
  "bg-sky-600",
  "bg-emerald-600",
  "bg-rose-600",
  "bg-amber-600",
  "bg-teal-600",
  "bg-pink-600",
  "bg-indigo-600",
];
