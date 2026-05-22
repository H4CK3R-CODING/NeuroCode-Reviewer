// src/components/SessionRestoreModal.jsx
/**
 * SessionRestoreModal
 * Shown on page load when a saved session exists in localStorage.
 *
 * Props:
 *   session  – { language, code, stdin, roomId } — the saved session data
 *   onRestore  – () => void — user clicked Restore
 *   onDiscard  – () => void — user clicked Discard
 */
export default function SessionRestoreModal({ session, onRestore, onDiscard }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm mx-4 bg-[#1a1d29] border border-white/10 rounded-2xl shadow-2xl p-6 flex flex-col gap-4">
        {/* Icon + title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/15 flex items-center justify-center text-xl">
            🗂️
          </div>
          <div>
            <h2 className="text-slate-100 font-semibold text-base leading-tight">
              Restore previous session?
            </h2>
            <p className="text-slate-500 text-xs mt-0.5">
              We found unsaved work from your last visit.
            </p>
          </div>
        </div>

        {/* Session snapshot */}
        <div className="bg-[#252a37] rounded-xl p-3.5 flex flex-col gap-2 text-xs">
          <Row
            icon="📝"
            label="Language"
            value={capitalize(session.language)}
          />
          {session.code && (
            <Row
              icon="💻"
              label="Code"
              value={
                session.code.slice(0, 60) +
                (session.code.length > 60 ? "…" : "")
              }
              mono
            />
          )}
          {session.stdin && (
            <Row
              icon="⌨️"
              label="Stdin"
              value={session.stdin.slice(0, 40)}
              mono
            />
          )}
          {session.roomId && (
            <Row icon="🤝" label="Room" value={session.roomId} />
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2.5">
          <button
            onClick={onRestore}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-violet-500
                       text-white font-semibold text-sm hover:brightness-110
                       transition-all active:scale-95"
          >
            Restore
          </button>
          <button
            onClick={onDiscard}
            className="flex-1 py-2.5 rounded-xl border border-white/10 bg-white/5
                       text-slate-400 font-semibold text-sm hover:bg-white/10
                       transition-all active:scale-95"
          >
            Discard
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ icon, label, value, mono }) {
  return (
    <div className="flex items-start gap-2">
      <span className="text-base leading-none mt-0.5">{icon}</span>
      <span className="text-slate-500 w-16 shrink-0">{label}</span>
      <span
        className={`text-slate-300 break-all ${mono ? "font-mono text-[11px]" : ""}`}
      >
        {value}
      </span>
    </div>
  );
}

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);
