// src/components/RoomChat.jsx
import { useState, useEffect, useRef } from "react";

const EMOJI_LIST = ["👍", "😄", "😂", "❤️", "🔥", "🚀", "✅", "💡", "🐛", "🤔"];

/**
 * RoomChat
 * Full real-time chat panel for collaborative rooms.
 *
 * Props:
 *   messages     – { id, senderId, senderName, text, type, timestamp }[]
 *   typingUsers  – { userId, userName }[]
 *   mySocketId   – string (to distinguish own messages)
 *   myName       – string
 *   onSend       – (text: string) => void
 *   onTypingStart – () => void
 *   onTypingStop  – () => void
 *   isVisible    – boolean (parent can hide/show panel)
 */
export default function RoomChat({
  messages = [],
  typingUsers = [],
  mySocketId,
  myName,
  onSend,
  onTypingStart,
  onTypingStop,
  isVisible = true,
}) {
  const [input, setInput] = useState("");
  const [showEmoji, setShowEmoji] = useState(false);
  const [unread, setUnread] = useState(0);
  const [isFocused, setIsFocused] = useState(true);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimer = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    if (!isFocused && isVisible) {
      setUnread((n) => n + 1);
    }
  }, [messages]);

  // Clear unread when panel is visible and user focuses
  useEffect(() => {
    if (isFocused) setUnread(0);
  }, [isFocused]);

  // Clear unread when panel becomes visible
  useEffect(() => {
    if (isVisible) setUnread(0);
  }, [isVisible]);

  // ── Send message ──────────────────────────────────────────────
  const handleSend = () => {
    const text = input.trim();
    if (!text) return;
    onSend(text);
    setInput("");
    stopTyping();
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ── Typing indicators ─────────────────────────────────────────
  const handleInputChange = (e) => {
    setInput(e.target.value);
    onTypingStart?.();
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(stopTyping, 1500);
  };

  const stopTyping = () => {
    onTypingStop?.();
    clearTimeout(typingTimer.current);
  };

  // ── Emoji picker ──────────────────────────────────────────────
  const insertEmoji = (emoji) => {
    setInput((prev) => prev + emoji);
    setShowEmoji(false);
    inputRef.current?.focus();
  };

  const otherTyping = typingUsers.filter((u) => u.userId !== mySocketId);

  return (
    <div className="flex flex-col h-full bg-[#1a1d29]">
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-white/[0.06] shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-200">
            💬 Room Chat
          </span>
          {unread > 0 && (
            <span
              className="bg-violet-600 text-white text-[10px] font-bold
                             px-1.5 py-0.5 rounded-full min-w-[18px] text-center"
            >
              {unread > 9 ? "9+" : unread}
            </span>
          )}
        </div>
        <span className="text-[11px] text-slate-500">
          {messages.length} messages
        </span>
      </div>

      {/* Messages */}
      <div
        className="flex-1 overflow-y-auto px-3 py-2 flex flex-col gap-1.5
                   scrollbar-thin scrollbar-thumb-violet-600/40 scrollbar-track-transparent
                   
                   [&::-webkit-scrollbar]:w-[6px]
        [&::-webkit-scrollbar]:h-[6px]
        [&::-webkit-scrollbar-track]:bg-transparent
        [&::-webkit-scrollbar-thumb]:bg-[rgba(108,92,231,0.4)]
        [&::-webkit-scrollbar-thumb]:rounded-[10px]"
        onMouseEnter={() => setIsFocused(true)}
        onMouseLeave={() => setIsFocused(false)}
      >
        {messages.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-8 gap-2">
            <span className="text-3xl opacity-50">💬</span>
            <p className="text-slate-500 text-xs">
              No messages yet. Say hello!
            </p>
          </div>
        )}

        {messages.map((msg) => {
          if (msg.type === "notification") {
            return <NotificationBubble key={msg.id} msg={msg} />;
          }
          const isOwn = msg.senderId === mySocketId;
          return <MessageBubble key={msg.id} msg={msg} isOwn={isOwn} />;
        })}

        {/* Typing indicator */}
        {otherTyping.length > 0 && (
          <div className="flex items-center gap-2 px-1 py-1">
            <TypingDots />
            <span className="text-[11px] text-slate-500">
              {otherTyping.map((u) => u.userName).join(", ")}{" "}
              {otherTyping.length === 1 ? "is" : "are"} typing…
            </span>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Emoji picker */}
      {showEmoji && (
        <div className="border-t border-white/[0.06] px-3 py-2 flex flex-wrap gap-1.5 shrink-0">
          {EMOJI_LIST.map((e) => (
            <button
              key={e}
              onClick={() => insertEmoji(e)}
              className="text-lg hover:scale-125 transition-transform"
            >
              {e}
            </button>
          ))}
        </div>
      )}

      {/* Input area */}
      <div className="border-t border-white/[0.06] p-2.5 flex gap-2 items-end shrink-0">
        <button
          onClick={() => setShowEmoji((p) => !p)}
          className="w-8 h-8 rounded-lg text-slate-400 hover:bg-white/8 hover:text-slate-200
                     flex items-center justify-center transition-colors text-base shrink-0"
          title="Emoji"
        >
          😊
        </button>

        <textarea
          ref={inputRef}
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onBlur={stopTyping}
          placeholder="Type a message… (Enter to send)"
          rows={1}
          className="flex-1 resize-none bg-[#252a37] text-slate-200 text-sm
                     border border-white/[0.08] rounded-xl px-3 py-2
                     placeholder:text-slate-600 outline-none
                     focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/20
                     transition-colors min-h-[36px] max-h-[100px]
                     scrollbar-thin scrollbar-thumb-violet-600/30"
          style={{ lineHeight: "1.5" }}
        />

        <button
          onClick={handleSend}
          disabled={!input.trim()}
          className="w-8 h-8 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-40
                     disabled:cursor-not-allowed flex items-center justify-center shrink-0
                     transition-colors text-white text-sm"
          title="Send (Enter)"
        >
          ↑
        </button>
      </div>
    </div>
  );
}

// ── Sub-components ───────────────────────────────────────────────

function MessageBubble({ msg, isOwn }) {
  const [copied, setCopied] = useState(false);

  const copyText = async () => {
    await navigator.clipboard.writeText(msg.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const time = new Date(msg.timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={`flex flex-col gap-0.5 group ${isOwn ? "items-end" : "items-start"}`}
    >
      {!isOwn && (
        <span className="text-[10px] text-slate-500 px-1">
          {msg.senderName}
        </span>
      )}
      <div
        className={`flex items-end gap-1.5 ${isOwn ? "flex-row-reverse" : "flex-row"}`}
      >
        <div
          className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm leading-relaxed break-words
                      ${
                        isOwn
                          ? "bg-violet-600 text-white rounded-br-sm"
                          : "bg-[#252a37] text-slate-200 rounded-bl-sm border border-white/[0.06]"
                      }`}
        >
          {msg.text}
        </div>

        {/* Copy button on hover */}
        <button
          onClick={copyText}
          className="opacity-0 group-hover:opacity-100 text-[10px] text-slate-600
                     hover:text-slate-400 transition-all px-1 shrink-0 mb-1"
          title="Copy"
        >
          {copied ? "✅" : "⎘"}
        </button>
      </div>
      <span
        className={`text-[10px] text-slate-600 px-1 ${isOwn ? "text-right" : "text-left"}`}
      >
        {isOwn ? "You · " : ""}
        {time}
      </span>
    </div>
  );
}

function NotificationBubble({ msg }) {
  return (
    <div className="flex justify-center my-1">
      <span className="text-[11px] text-slate-600 bg-white/[0.03] px-3 py-1 rounded-full border border-white/[0.05]">
        {msg.text}
      </span>
    </div>
  );
}

function TypingDots() {
  return (
    <span className="flex gap-0.5 items-end h-3">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-slate-500"
          style={{
            animation: `typingBounce 0.9s ${i * 0.15}s ease-in-out infinite`,
          }}
        />
      ))}
      <style>{`
        @keyframes typingBounce {
          0%, 100% { transform: translateY(0); opacity: 0.4; }
          50%       { transform: translateY(-4px); opacity: 1; }
        }
      `}</style>
    </span>
  );
}
