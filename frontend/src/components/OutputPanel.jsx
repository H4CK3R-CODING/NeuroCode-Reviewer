import { useState } from "react";

const STATUS_STYLES = {
  3:  { label: "✅ Accepted",           color: "#42ba96" },
  4:  { label: "❌ Wrong Answer",        color: "#df4759" },
  5:  { label: "⏱ Time Limit Exceeded", color: "#f5b74f" },
  6:  { label: "💥 Compilation Error",  color: "#df4759" },
  7:  { label: "💥 Runtime Error",      color: "#df4759" },
  11: { label: "💥 Runtime Error",      color: "#df4759" },
  13: { label: "🚫 Internal Error",     color: "#df4759" },
};

/**
 * OutputPanel
 * Props:
 *  result     — execution result object (null = not run yet)
 *  loading    — boolean, execution in progress
 *  stdin      — current stdin string
 *  setStdin   — setter
 *  onRun      — function to trigger execution
 */
export default function OutputPanel({ result, loading, stdin, setStdin, onRun }) {
  const [activeTab, setActiveTab] = useState("output"); // "output" | "stdin"

  const status = result
    ? STATUS_STYLES[result.statusId] || { label: result.statusDesc, color: "#a2aab8" }
    : null;

  const output = result?.stdout || result?.stderr || result?.compileOutput || "";

  return (
    <div className="flex flex-col bg-[var(--bg-secondary)] border border-white/[0.07] rounded-[var(--border-radius)] overflow-hidden flex-shrink-0 h-[220px]">

      {/* Header */}
      <div className="flex items-center gap-3 px-[0.9rem] py-2 border-b border-white/[0.06] flex-shrink-0 flex-wrap">

        {/* Tabs */}
        <div className="flex gap-1">
          <button
            className={`bg-transparent border-none text-[0.78rem] font-semibold px-3 py-1 rounded-md cursor-pointer transition-all duration-200
              ${activeTab === "output"
                ? "text-[var(--accent-primary)] bg-purple-600/[0.12]"
                : "text-gray-500 hover:text-gray-300 hover:bg-white/[0.05]"
              }`}
            onClick={() => setActiveTab("output")}
          >
            ▶ Output
          </button>
          <button
            className={`bg-transparent border-none text-[0.78rem] font-semibold px-3 py-1 rounded-md cursor-pointer transition-all duration-200
              ${activeTab === "stdin"
                ? "text-[var(--accent-primary)] bg-purple-600/[0.12]"
                : "text-gray-500 hover:text-gray-300 hover:bg-white/[0.05]"
              }`}
            onClick={() => setActiveTab("stdin")}
          >
            ⌨ Stdin
          </button>
        </div>

        {/* Stats row */}
        {result && (
          <div className="flex items-center gap-2.5 flex-1 text-[0.78rem]">
            <span style={{ color: status.color }} className="font-semibold">{status.label}</span>
            {result.time   && <span className="text-gray-500 text-[0.75rem]">⏱ {result.time}s</span>}
            {result.memory && <span className="text-gray-500 text-[0.75rem]">🧠 {result.memory} KB</span>}
          </div>
        )}

        {/* Run button */}
        <button
          className="ml-auto bg-gradient-to-br from-emerald-500 to-teal-500 text-white border-none rounded-[7px] px-3.5 py-1.5 text-[0.8rem] font-semibold cursor-pointer transition-all duration-200 flex items-center gap-1.5 whitespace-nowrap hover:shadow-[0_3px_10px_rgba(0,184,148,0.35)] hover:-translate-y-px disabled:opacity-60 disabled:cursor-not-allowed disabled:!transform-none"
          onClick={onRun}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Running…
            </>
          ) : (
            "▶ Run Code"
          )}
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-hidden flex flex-col">

        {/* Stdin tab */}
        {activeTab === "stdin" ? (
          <textarea
            className="flex-1 bg-transparent border-none outline-none text-[var(--text-primary)] font-mono text-[0.82rem] p-3 px-4 resize-none leading-relaxed placeholder:text-gray-500"
            placeholder="Enter standard input here (optional)…"
            value={stdin}
            onChange={(e) => setStdin(e.target.value)}
            rows={5}
          />

        /* Loading state */
        ) : loading ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 text-gray-500 text-[0.82rem]">
            <div className="flex gap-[5px]">
              {[0, 0.2, 0.4].map((delay, i) => (
                <span
                  key={i}
                  className="w-[7px] h-[7px] rounded-full bg-emerald-500 animate-[dot-pulse_1.2s_ease-in-out_infinite]"
                  style={{ animationDelay: `${delay}s` }}
                />
              ))}
            </div>
            <p>Executing code via Judge0…</p>
          </div>

        /* Result */
        ) : result ? (
          <pre
            className={`flex-1 overflow-auto m-0 p-3 px-4 font-mono text-[0.82rem] leading-relaxed whitespace-pre-wrap break-all
              ${result.success ? "text-emerald-400" : "text-[#f08090]"}`}
          >
            {output || "(no output)"}
          </pre>

        /* Placeholder */
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-1.5 text-gray-500 text-[0.82rem] text-center">
            <span className="text-2xl opacity-40">▶</span>
            <p>Click <strong>Run Code</strong> to execute and see output here</p>
          </div>
        )}
      </div>

      {/* Keyframe for loading dots — injected once via a style tag */}
      <style>{`
        @keyframes dot-pulse {
          0%, 100% { opacity: 0.3; transform: scale(0.8); }
          50%       { opacity: 1;   transform: scale(1.2); }
        }
      `}</style>
    </div>
  );
}