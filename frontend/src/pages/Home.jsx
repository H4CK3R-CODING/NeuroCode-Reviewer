// src/pages/Home.jsx

import { useState, useCallback, useEffect, useRef } from "react";
import CodeEditor from "../components/CodeEditor";
import ReviewPanel from "../components/ReviewPanel";
import ModeSelector from "../components/ModeSelector";
import LanguageSelector from "../components/LanguageSelector";
import RoomBar from "../components/RoomBar";
import RoomChat from "../components/RoomChat";
import OnlineUsers from "../components/OnlineUsers";
import SessionRestoreModal from "../components/SessionRestoreModal";
import LanguageConfirmModal from "../components/LanguageConfirmModal";
import GitHubLoader from "../components/GitHubLoader";
import OutputPanel from "../components/OutputPanel";

import { requestReview } from "../api/ai.api";
import { runCode } from "../api/execution.api";

import useAuth from "../hooks/useAuth";
import useSocket from "../hooks/useSocket";
import useSession from "../hooks/useSession";

const DEFAULT_CODE = {
  javascript: `function sum(a, b) {\n  return a + b\n}\n\nconsole.log(sum(3, 4));`,
  python: `def sum(a, b):\n    return a + b\n\nprint(sum(3, 4))`,
  java: `public class Main {\n    public static void main(String[] args) {\n        System.out.println(3 + 4);\n    }\n}`,
  cpp: `#include <iostream>\nusing namespace std;\nint main() {\n    cout << 3 + 4 << endl;\n    return 0;\n}`,
  typescript: `function sum(a: number, b: number): number {\n  return a + b\n}\n\nconsole.log(sum(3, 4));`,
  go: `package main\nimport "fmt"\nfunc main() {\n    fmt.Println(3 + 4)\n}`,
  rust: `fn main() {\n    println!("{}", 3 + 4);\n}`,
};

// Debounce helper
function useDebounce(fn, delay) {
  const timer = useRef(null);

  return useCallback(
    (...args) => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => fn(...args), delay);
    },
    [fn, delay]
  );
}

export default function Home() {
  const { token, user } = useAuth();
  const session = useSession();

  // ── Editor state ─────────────────────────────────────────────
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(DEFAULT_CODE["javascript"]);
  const [stdin, setStdin] = useState("");

  const [mode, setMode] = useState("review");
  const [convertTo, setConvertTo] = useState(null);

  const [review, setReview] = useState("");
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  // ── Execution state ───────────────────────────────────────────
  const [execResult, setExecResult] = useState(null);
  const [execLoading, setExecLoading] = useState(false);

  // ── Collaboration state ───────────────────────────────────────
  const [roomId, setRoomId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [remoteLoading, setRemoteLoading] = useState("");
  const [mySocketId, setMySocketId] = useState(null);

  // ── Modal state ───────────────────────────────────────────────
  const [showRestoreModal, setShowRestoreModal] = useState(false);
  const [savedSession, setSavedSession] = useState(null);

  const [showLangModal, setShowLangModal] = useState(false);
  const [pendingLanguage, setPendingLanguage] = useState(null);

  // ── Check for saved session on mount ──────────────────────────
  useEffect(() => {
    if (session.hasSavedSession()) {
      const saved = session.loadSession();

      if (saved.code || saved.roomId) {
        setSavedSession(saved);
        setShowRestoreModal(true);
      }
    }
  }, []);

  // ── Session restore handlers ──────────────────────────────────
  const handleRestore = () => {
    if (!savedSession) return;

    setLanguage(savedSession.language);
    setCode(savedSession.code || DEFAULT_CODE[savedSession.language] || "");
    setStdin(savedSession.stdin || "");

    if (savedSession.roomId) {
      setRoomId(savedSession.roomId);
    }

    setShowRestoreModal(false);
  };

  const handleDiscard = () => {
    session.clearSession();
    setShowRestoreModal(false);
  };

  // ── Autosave ──────────────────────────────────────────────────
  const autosave = useDebounce(({ language, code, stdin, roomId }) => {
    session.saveSession({
      language,
      code,
      stdin,
      roomId,
    });
  }, 1500);

  useEffect(() => {
    autosave({
      language,
      code,
      stdin,
      roomId,
    });
  }, [language, code, stdin, roomId]);

  // ── Socket callbacks ──────────────────────────────────────────
  const handleRoomState = useCallback((state) => {
    if (state.code) setCode(state.code);
    if (state.language) setLanguage(state.language);
    if (state.stdin) setStdin(state.stdin);
    if (state.messages) setMessages(state.messages);
  }, []);

  const handleCodeUpdate = useCallback((c) => setCode(c), []);

  const handleStdinUpdated = useCallback((s) => {
    setStdin(s);
  }, []);

  const handleLanguageUpdated = useCallback((lang) => {
    setLanguage(lang);

    const saved = session.getCodeForLanguage(lang);

    setCode(saved || DEFAULT_CODE[lang] || "");
  }, []);

  const handleChatMessage = useCallback((msg) => {
    setMessages((prev) => [...prev, msg]);
  }, []);

  const handleReviewLoading = useCallback((name) => {
    setLoading(true);
    setReview("");
    setRemoteLoading(name);
  }, []);

  const handleReviewDone = useCallback((response) => {
    setReview(response);
    setLoading(false);
    setRemoteLoading("");
  }, []);

  // ── Socket hook ───────────────────────────────────────────────
  const {
    users,
    userCount,
    isConnected,
    notification,
    typingUsers,

    emitCodeChange,
    emitLanguageChange,
    emitStdinChange,
    emitChatMessage,
    emitTypingStart,
    emitTypingStop,
    emitReviewStart,
  } = useSocket({
    roomId,
    userName: user?.name || "Anonymous",

    onRoomState: handleRoomState,
    onCodeUpdate: handleCodeUpdate,
    onLanguageUpdated: handleLanguageUpdated,
    onStdinUpdated: handleStdinUpdated,
    onChatMessage: handleChatMessage,
    onReviewLoading: handleReviewLoading,
    onReviewDone: handleReviewDone,
  });

  // Store my socket id
  useEffect(() => {
    const me = users.find((u) => u.name === user?.name);

    if (me) {
      setMySocketId(me.id);
    }
  }, [users, user]);

  // ── Language change ───────────────────────────────────────────
  const requestLanguageChange = (lang) => {
    if (lang === language) return;

    if (code.trim()) {
      setPendingLanguage(lang);
      setShowLangModal(true);
    } else {
      applyLanguageChange(lang);
    }
  };

  const applyLanguageChange = (lang) => {
    session.saveCodeForLanguage(language, code);

    const savedCode = session.getCodeForLanguage(lang);

    setLanguage(lang);
    setCode(savedCode || DEFAULT_CODE[lang] || "");

    if (roomId) {
      emitLanguageChange(lang);
    }

    setShowLangModal(false);
    setPendingLanguage(null);
  };

  // ── Code handlers ─────────────────────────────────────────────
  const handleCodeChange = (newCode) => {
    setCode(newCode);

    if (roomId) {
      emitCodeChange(newCode);
    }
  };

  const handleStdinChange = (e) => {
    setStdin(e.target.value);

    if (roomId) {
      emitStdinChange(e.target.value);
    }
  };

  const handleGitHubLoad = ({ code: ghCode, language: ghLang }) => {
    setCode(ghCode);
    setLanguage(ghLang);
    setExecResult(null);
  };

  // ── Room handlers ─────────────────────────────────────────────
  const handleJoinRoom = (id) => {
    setRoomId(id);
    setMessages([]);
  };

  const handleLeaveRoom = () => {
    setRoomId(null);
    setRemoteLoading("");
  };

  // ── AI Review ─────────────────────────────────────────────────
  const handleReview = async () => {
    if (!code.trim()) {
      setError("Please enter some code before running.");
      return;
    }

    if (mode === "convert" && !convertTo) {
      setError("Please select a target language.");
      return;
    }

    setError("");
    setLoading(true);
    setReview("");

    if (roomId) {
      emitReviewStart();
    }

    try {
      const data = await requestReview(
        code,
        language,
        mode,
        convertTo,
        token,
        roomId
      );

      setReview(data.response);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
      setRemoteLoading("");
    }
  };

  // ── Execute Code ──────────────────────────────────────────────
  const handleExecute = async () => {
    if (!code.trim()) {
      setError("Please enter some code to execute.");
      return;
    }

    setError("");
    setExecLoading(true);
    setExecResult(null);

    try {
      const result = await runCode(code, language, stdin, token);

      setExecResult(result);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Execution service unavailable."
      );
    } finally {
      setExecLoading(false);
    }
  };

  const isInRoom = !!roomId;

  return (
    <div className="h-[calc(100vh-60px)] flex flex-col px-8 py-6 box-border overflow-hidden max-[1024px]:h-auto max-[1024px]:overflow-auto max-[1024px]:p-5 max-[600px]:p-3">

      {/* Restore Modal */}
      {showRestoreModal && savedSession && (
        <SessionRestoreModal
          session={savedSession}
          onRestore={handleRestore}
          onDiscard={handleDiscard}
        />
      )}

      {/* Language Confirm Modal */}
      {showLangModal && pendingLanguage && (
        <LanguageConfirmModal
          toLanguage={pendingLanguage}
          isInRoom={isInRoom}
          onContinue={() => applyLanguageChange(pendingLanguage)}
          onCancel={() => {
            setShowLangModal(false);
            setPendingLanguage(null);
          }}
        />
      )}

      {/* Main Layout */}
      <div
        className={`grid gap-6 flex-1 overflow-hidden ${
          isInRoom
            ? "grid-cols-[1fr_1fr_340px] max-[1200px]:grid-cols-2 max-[768px]:grid-cols-1"
            : "grid-cols-2 max-[1024px]:grid-cols-1"
        }`}
      >

        {/* ── LEFT PANEL ───────────────────────────────────── */}
        <div className="bg-[var(--bg-secondary)] rounded-[var(--border-radius)] border border-white/[0.07] p-[1.4rem] flex flex-col gap-4 overflow-hidden transition-colors duration-200 hover:border-white/[0.11]">

          {/* Header */}
          <div className="flex justify-between items-center pb-3 border-b border-white/[0.06] flex-shrink-0">
            <h2 className="text-[1.1rem] font-semibold text-[var(--text-primary)]">
              Your Code
            </h2>

            <LanguageSelector
              language={language}
              setLanguage={requestLanguageChange}
            />
          </div>

          <GitHubLoader onLoad={handleGitHubLoad} />

          <RoomBar
            roomId={roomId}
            userCount={userCount}
            isConnected={isConnected}
            notification={notification}
            onJoin={handleJoinRoom}
            onLeave={handleLeaveRoom}
          />

          <ModeSelector
            mode={mode}
            setMode={setMode}
            convertTo={convertTo}
            setConvertTo={setConvertTo}
          />

          <CodeEditor
            code={code}
            setCode={handleCodeChange}
            language={language}
          />

          {/* STDIN */}
          <div className="flex-shrink-0 flex flex-col gap-1.5">
            <label className="text-[0.78rem] font-semibold text-[var(--text-tertiary)]">
              ⌨️ Stdin{" "}
              <span className="font-normal opacity-70">
                (optional input for your code)
              </span>
            </label>

            <textarea
              className="bg-[var(--bg-tertiary)] border border-white/[0.08] rounded-lg px-3 py-2 text-[0.82rem] text-[var(--text-secondary)] font-mono resize-none outline-none leading-6 focus:border-[rgba(108,92,231,0.4)] transition-colors duration-200 placeholder:text-[var(--text-tertiary)]"
              placeholder="Paste any stdin / test input here…"
              value={stdin}
              onChange={handleStdinChange}
              rows={2}
            />
          </div>

          {/* Error */}
          {error && (
            <p className="text-[0.82rem] text-[#df4759] bg-red-500/[0.08] border border-red-500/20 rounded-lg px-3 py-2 m-0">
              ⚠️ {error}
            </p>
          )}

          {/* Buttons */}
          <div className="flex gap-2.5 max-[600px]:flex-col">

            {/* Review Button */}
            <button
              className={`flex-1 py-3.5 text-white border-none rounded-lg text-[0.9rem] font-semibold cursor-pointer flex items-center justify-center gap-2 transition-all duration-200 hover:not-disabled:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed ${
                loading
                  ? "bg-gradient-to-br from-[#5a4fb9] to-[#7935d9]"
                  : "bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)]"
              }`}
              onClick={handleReview}
              disabled={loading || execLoading}
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Analyzing…
                </>
              ) : (
                <>
                  🚀 {roomId ? "Run & Share" : "AI Review"}
                </>
              )}
            </button>

            {/* Execute Button */}
            <button
              className="px-5 py-3.5 bg-gradient-to-br from-emerald-500 to-teal-500 text-white rounded-lg text-[0.9rem] font-semibold flex items-center justify-center gap-2 transition-all duration-200 hover:not-disabled:-translate-y-0.5 disabled:opacity-70"
              onClick={handleExecute}
              disabled={loading || execLoading}
            >
              {execLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Running…
                </>
              ) : (
                <>
                  ▶ Execute
                </>
              )}
            </button>
          </div>
        </div>

        {/* ── REVIEW PANEL ─────────────────────────────────── */}
        <div className="flex flex-col gap-4 overflow-hidden min-h-0">

          <div className="flex-1 min-h-0 bg-[var(--bg-secondary)] rounded-[var(--border-radius)] border border-white/[0.07] p-[1.4rem] flex flex-col gap-4 overflow-hidden transition-colors duration-200 hover:border-white/[0.11]">

            {/* Header */}
            <div className="flex justify-between items-center pb-3 border-b border-white/[0.06] flex-shrink-0">

              <h2 className="text-[1.1rem] font-semibold text-[var(--text-primary)]">
                AI Review
              </h2>

              <div className="flex items-center gap-2">

                {isInRoom && (
                  <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full px-3 py-1 text-[0.75rem] font-medium">
                    👥 {userCount} online
                  </span>
                )}

                <span className="bg-purple-600/10 text-[var(--accent-primary)] border border-purple-600/25 rounded-full px-3 py-1 text-[0.75rem] font-medium">
                  ✨ Gemini
                </span>
              </div>
            </div>

            {/* Remote Review */}
            {remoteLoading && (
              <div className="flex items-center gap-2.5 bg-[rgba(108,92,231,0.08)] border border-[rgba(108,92,231,0.2)] rounded-lg px-3 py-2 text-[0.82rem] text-[var(--accent-primary)] flex-shrink-0">
                <span className="w-3.5 h-3.5 border-2 border-[rgba(108,92,231,0.3)] border-t-[var(--accent-primary)] rounded-full animate-spin flex-shrink-0" />
                <span>{remoteLoading} is reviewing the code…</span>
              </div>
            )}

            <ReviewPanel review={review} loading={loading} />
          </div>

          <OutputPanel
            result={execResult}
            loading={execLoading}
            stdin={stdin}
            setStdin={setStdin}
            onRun={handleExecute}
          />
        </div>

        {/* ── CHAT PANEL ───────────────────────────────────── */}
        {isInRoom && (
          <div className="bg-[var(--bg-secondary)] rounded-[var(--border-radius)] border border-white/[0.07] flex flex-col overflow-hidden p-0 transition-colors duration-200 hover:border-white/[0.11] max-[1200px]:col-span-2 max-[1200px]:min-h-[400px] max-[1200px]:max-h-[450px] max-[768px]:col-span-1">

            {/* Header */}
            <div className="px-5 pt-4 pb-3 border-b border-white/[0.06] flex-shrink-0">
              <h2 className="text-[1.1rem] font-semibold text-[var(--text-primary)]">
                Collaborators
              </h2>
            </div>

            {/* Users */}
            <div className="px-4 py-3 flex-shrink-0 max-h-[180px] overflow-y-auto">
              <OnlineUsers
                users={users}
                mySocketId={mySocketId}
                typingUsers={typingUsers}
              />
            </div>

            {/* Divider */}
            <div className="h-px bg-white/[0.06]" />

            {/* Chat */}
            <div className="flex-1 overflow-hidden flex flex-col">
              <RoomChat
                messages={messages}
                typingUsers={typingUsers}
                mySocketId={mySocketId}
                myName={user?.name}
                onSend={emitChatMessage}
                onTypingStart={emitTypingStart}
                onTypingStop={emitTypingStop}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}