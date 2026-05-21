import { useState, useCallback } from "react";
import CodeEditor from "../components/CodeEditor";
import ReviewPanel from "../components/ReviewPanel";
import ModeSelector from "../components/ModeSelector";
import LanguageSelector from "../components/LanguageSelector";
import RoomBar from "../components/RoomBar";
import GitHubLoader from "../components/GitHubLoader";
import OutputPanel from "../components/OutputPanel";
import { requestReview } from "../api/ai.api";
import { runCode } from "../api/execution.api";
import useAuth from "../hooks/useAuth";
import useSocket from "../hooks/useSocket";

const DEFAULT_CODE = {
  javascript: `function sum(a, b) {\n  return a + b\n}\n\nconsole.log(sum(3, 4));`,
  python: `def sum(a, b):\n    return a + b\n\nprint(sum(3, 4))`,
  java: `public class Main {\n    public static void main(String[] args) {\n        System.out.println(3 + 4);\n    }\n}`,
  cpp: `#include <iostream>\nusing namespace std;\nint main() {\n    cout << 3 + 4 << endl;\n    return 0;\n}`,
  typescript: `function sum(a: number, b: number): number {\n  return a + b\n}\n\nconsole.log(sum(3, 4));`,
  go: `package main\nimport "fmt"\nfunc main() {\n    fmt.Println(3 + 4)\n}`,
  rust: `fn main() {\n    println!("{}", 3 + 4);\n}`,
};

export default function Home() {
  const { token, user } = useAuth();

  // ── Editor state ─────────────────────────────────────────────
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(DEFAULT_CODE["javascript"]);
  const [mode, setMode] = useState("review");
  const [convertTo, setConvertTo] = useState(null);
  const [review, setReview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // ── Execution state ───────────────────────────────────────────
  const [execResult, setExecResult] = useState(null);
  const [execLoading, setExecLoading] = useState(false);
  const [stdin, setStdin] = useState("");

  // ── Collaboration state ───────────────────────────────────────
  const [roomId, setRoomId] = useState(null);
  const [remoteLoading, setRemoteLoading] = useState("");

  // ── Socket callbacks ──────────────────────────────────────────
  const handleCodeUpdate = useCallback((c) => setCode(c), []);
  const handleReviewLoading = useCallback((name) => {
    setLoading(true);
    setReview("");
    setRemoteLoading(name);
  }, []);
  const handleReviewDone = useCallback((res) => {
    setReview(res);
    setLoading(false);
    setRemoteLoading("");
  }, []);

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

  // ── Handlers ─────────────────────────────────────────────────
  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    setCode(DEFAULT_CODE[lang] || "");
  };
  const handleCodeChange = (newCode) => {
    setCode(newCode);
    if (roomId) emitCodeChange(newCode);
  };
  const handleGitHubLoad = ({ code: ghCode, language: ghLang }) => {
    setCode(ghCode);
    setLanguage(ghLang);
    setExecResult(null);
  };
  const handleJoinRoom = (id) => setRoomId(id);
  const handleLeaveRoom = () => {
    setRoomId(null);
    setRemoteLoading("");
  };

  // AI Review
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
    if (roomId) emitReviewStart();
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

  // Execute code via Judge0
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
          "Execution service unavailable. Check JUDGE0_API_KEY.",
      );
    } finally {
      setExecLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-60px)] flex flex-col px-8 py-6 box-border overflow-hidden max-[1024px]:h-auto max-[1024px]:overflow-auto max-[1024px]:p-5 max-[600px]:p-3">
      <div className="grid grid-cols-2 gap-6 flex-1 overflow-hidden max-[1024px]:grid-cols-1">
        {/* ── LEFT: Editor Panel ── */}
        <div className="bg-[var(--bg-secondary)] rounded-[var(--border-radius)] border border-white/[0.07] p-[1.4rem] flex flex-col gap-4 overflow-hidden transition-colors duration-200 hover:border-white/[0.11] max-[1024px]:min-h-[400px]">
          {/* Panel header */}
          <div className="flex justify-between items-center pb-3 border-b border-white/[0.06] flex-shrink-0">
            <h2 className="text-[1.1rem] font-semibold text-[var(--text-primary)] m-0">
              Your Code
            </h2>
            <LanguageSelector
              language={language}
              setLanguage={handleLanguageChange}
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

          <div className="flex-shrink-0">
            <ModeSelector
              mode={mode}
              setMode={setMode}
              convertTo={convertTo}
              setConvertTo={setConvertTo}
            />
          </div>

          <CodeEditor
            code={code}
            setCode={handleCodeChange}
            language={language}
          />

          {error && (
            <p className="text-[0.82rem] text-[#df4759] bg-red-500/[0.08] border border-red-500/20 rounded-lg px-3 py-2 m-0 flex-shrink-0">
              ⚠️ {error}
            </p>
          )}

          {/* Two-button row */}
          <div className="flex gap-2.5 flex-shrink-0 max-[600px]:flex-col">
            {/* AI Review button */}
            <button
              className={`flex-1 py-3.5 text-white border-none rounded-lg text-[0.9rem] font-semibold cursor-pointer flex items-center justify-content-center gap-2 transition-all duration-200 hover:not-disabled:-translate-y-0.5 hover:not-disabled:shadow-[0_6px_18px_rgba(108,92,231,0.4)] disabled:opacity-70 disabled:cursor-not-allowed disabled:!transform-none ${
                loading
                  ? "bg-gradient-to-br from-[#5a4fb9] to-[#7935d9]"
                  : "bg-gradient-to-br from-[var(--accent-primary)] to-[var(--accent-secondary)]"
              }`}
              onClick={handleReview}
              disabled={loading || execLoading}
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin flex-shrink-0" />
                  Analyzing…
                </>
              ) : (
                <>
                  <span>🚀</span> {roomId ? "Run & Share" : "AI Review"}
                </>
              )}
            </button>

            {/* Execute button */}
            <button
              className="flex-none px-5 py-3.5 bg-gradient-to-br from-emerald-500 to-teal-500 text-white border-none rounded-lg text-[0.9rem] font-semibold cursor-pointer flex items-center justify-center gap-2 transition-all duration-200 whitespace-nowrap hover:not-disabled:-translate-y-0.5 hover:not-disabled:shadow-[0_6px_18px_rgba(0,184,148,0.4)] disabled:opacity-70 disabled:cursor-not-allowed disabled:!transform-none"
              onClick={handleExecute}
              disabled={loading || execLoading}
            >
              {execLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin flex-shrink-0" />
                  Running…
                </>
              ) : (
                <>
                  <span>▶</span> Execute
                </>
              )}
            </button>
          </div>
        </div>

        {/* ── RIGHT: Review + Output panels ── */}
        <div className="flex flex-col gap-4 overflow-hidden min-h-0 max-[1024px]:min-h-[600px]">
          {/* Review panel */}
          <div className="flex-1 min-h-0 bg-[var(--bg-secondary)] rounded-[var(--border-radius)] border border-white/[0.07] p-[1.4rem] flex flex-col gap-4 overflow-hidden transition-colors duration-200 hover:border-white/[0.11]">
            {/* Panel header */}
            <div className="flex justify-between items-center pb-3 border-b border-white/[0.06] flex-shrink-0">
              <h2 className="text-[1.1rem] font-semibold text-[var(--text-primary)] m-0">
                AI Review
              </h2>
              <div className="flex items-center gap-2">
                {roomId && (
                  <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 rounded-full px-3 py-1 text-[0.75rem] font-semibold">
                    👥 {userCount} online
                  </span>
                )}
                <span className="bg-purple-600/10 text-[var(--accent-primary)] border border-purple-600/25 rounded-full px-3 py-1 text-[0.75rem] font-medium">
                  ✨ Gemini
                </span>
              </div>
            </div>

            {/* Remote loading bar */}
            {remoteLoading && (
              <div className="flex items-center gap-2.5 px-3.5 py-2 bg-amber-400/[0.07] border border-amber-400/20 rounded-lg text-[0.82rem] text-[#f5b74f] flex-shrink-0 animate-[fade-in_0.3s_ease]">
                <span className="w-3.5 h-3.5 border-2 border-amber-400/30 border-t-[#f5b74f] rounded-full animate-spin flex-shrink-0" />
                <span>{remoteLoading} is reviewing…</span>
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
      </div>

      {/* Keyframe for remote loading bar fade-in */}
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(-4px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
