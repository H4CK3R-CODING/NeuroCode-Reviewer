import { useState, useCallback } from "react";
import CodeEditor from "../components/CodeEditor";
import ReviewPanel from "../components/ReviewPanel";
import ModeSelector from "../components/ModeSelector";
import LanguageSelector from "../components/LanguageSelector";
import RoomBar from "../components/RoomBar";
import { requestReview } from "../api/ai.api";
import useAuth from "../hooks/useAuth";
import useSocket from "../hooks/useSocket";

const DEFAULT_CODE = {
  javascript: `function sum(a, b) {\n  return a + b\n}`,
  python: `def sum(a, b):\n    return a + b`,
  java: `public int sum(int a, int b) {\n    return a + b;\n}`,
  cpp: `int sum(int a, int b) {\n    return a + b;\n}`,
  typescript: `function sum(a: number, b: number): number {\n  return a + b\n}`,
  go: `func sum(a, b int) int {\n    return a + b\n}`,
  rust: `fn sum(a: i32, b: i32) -> i32 {\n    a + b\n}`,
};

export default function Home() {
  const { token, user } = useAuth();

  // ── Editor state ─────────────────────────────
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(DEFAULT_CODE["javascript"]);
  const [mode, setMode] = useState("review");
  const [convertTo, setConvertTo] = useState(null);
  const [review, setReview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ── Collaboration state ─────────────────────
  const [roomId, setRoomId] = useState(null);
  const [remoteLoading, setRemoteLoading] = useState("");

  // ── Socket callbacks ─────────────────────────
  const handleCodeUpdate = useCallback((remoteCode) => {
    setCode(remoteCode);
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

  // ── Socket hook ──────────────────────────────
  const {
    emitCodeChange,
    emitReviewStart,
    userCount,
    notification,
    isConnected,
  } = useSocket({
    roomId,
    userName: user?.name || "Anonymous",
    onCodeUpdate: handleCodeUpdate,
    onReviewLoading: handleReviewLoading,
    onReviewDone: handleReviewDone,
  });

  // ── Handlers ─────────────────────────────────
  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    setCode(DEFAULT_CODE[lang] || "");
  };

  const handleCodeChange = (newCode) => {
    setCode(newCode);

    if (roomId) {
      emitCodeChange(newCode);
    }
  };

  const handleJoinRoom = (id) => setRoomId(id);

  const handleLeaveRoom = () => {
    setRoomId(null);
    setRemoteLoading("");
  };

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
        roomId,
      );

      setReview(data.response);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
      setRemoteLoading("");
    }
  };

  return (
    <div className="h-[calc(100vh-60px)] flex flex-col px-8 py-6 overflow-hidden box-border max-[1024px]:h-auto max-[1024px]:overflow-auto max-[1024px]:p-5 max-[600px]:p-3">
      <div className="grid grid-cols-2 gap-6 flex-1 overflow-hidden max-[1024px]:grid-cols-1">
        {/* ── LEFT PANEL ───────────────────────── */}
        <div className="bg-[var(--bg-secondary)] rounded-[var(--border-radius)] border border-white/10 p-6 flex flex-col gap-4 overflow-hidden transition-colors duration-200 hover:border-white/15 max-[1024px]:min-h-[480px]">
          {/* Header */}
          <div className="flex justify-between items-center pb-3 border-b border-white/5 shrink-0">
            <h2 className="text-[1.1rem] font-semibold text-[var(--text-primary)]">
              Your Code
            </h2>

            <LanguageSelector
              language={language}
              setLanguage={handleLanguageChange}
            />
          </div>

          {/* Collaboration Bar */}
          <RoomBar
            roomId={roomId}
            userCount={userCount}
            isConnected={isConnected}
            notification={notification}
            onJoin={handleJoinRoom}
            onLeave={handleLeaveRoom}
          />

          {/* Mode Selector */}
          <div className="shrink-0">
            <ModeSelector
              mode={mode}
              setMode={setMode}
              convertTo={convertTo}
              setConvertTo={setConvertTo}
            />
          </div>

          {/* Editor */}
          <CodeEditor
            code={code}
            setCode={handleCodeChange}
            language={language}
          />

          {/* Error */}
          {error && (
            <p className="text-[0.82rem] text-[var(--error)] bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 m-0 shrink-0">
              ⚠️ {error}
            </p>
          )}

          {/* Run Button */}
          <button
            className={`w-full py-3.5 rounded-[var(--border-radius-sm)] text-[0.95rem] font-semibold text-white flex items-center justify-center gap-2 transition-all duration-200 shrink-0 border-none
            ${
              loading
                ? "bg-gradient-to-r from-[#5a4fb9] to-[#7935d9]"
                : "bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] hover:-translate-y-[2px] hover:shadow-[0_6px_18px_rgba(108,92,231,0.4)]"
            }
            disabled:opacity-70 disabled:cursor-not-allowed`}
            onClick={handleReview}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0" />
                Analyzing…
              </>
            ) : (
              <>
                <span>🚀</span>
                {roomId ? "Run & Share with Room" : "Run"}
              </>
            )}
          </button>
        </div>

        {/* ── RIGHT PANEL ──────────────────────── */}
        <div className="bg-[var(--bg-secondary)] rounded-[var(--border-radius)] border border-white/10 p-6 flex flex-col gap-4 overflow-hidden transition-colors duration-200 hover:border-white/15 max-[1024px]:min-h-[480px]">
          {/* Header */}
          <div className="flex justify-between items-center pb-3 border-b border-white/5 shrink-0">
            <h2 className="text-[1.1rem] font-semibold text-[var(--text-primary)]">
              AI Review
            </h2>

            <div className="flex items-center gap-2">
              {/* Online Badge */}
              {roomId && (
                <span className="bg-emerald-400/10 text-emerald-400 border border-emerald-400/25 rounded-full px-3 py-1 text-xs font-semibold">
                  👥 {userCount} online
                </span>
              )}

              {/* AI Badge */}
              <span className="bg-violet-500/10 text-[var(--accent-primary)] border border-violet-500/25 rounded-full px-3 py-1 text-xs font-medium">
                ✨ Powered by Gemini
              </span>
            </div>
          </div>

          {/* Remote Loading */}
          {remoteLoading && (
            <div className="flex items-center gap-2 px-4 py-2 bg-amber-400/10 border border-amber-400/20 rounded-lg text-[0.82rem] text-amber-400 shrink-0 animate-[fade-in_0.3s_ease]">
              <span className="w-[14px] h-[14px] border-2 border-amber-400/30 border-t-amber-400 rounded-full animate-spin shrink-0" />

              <span>{remoteLoading} is reviewing the code…</span>
            </div>
          )}

          {/* Review Panel */}
          <ReviewPanel review={review} loading={loading} />
        </div>
      </div>

      {/* Animation */}
      <style>
        {`
          @keyframes fade-in {
            from {
              opacity: 0;
              transform: translateY(-4px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}
      </style>
    </div>
  );
}
