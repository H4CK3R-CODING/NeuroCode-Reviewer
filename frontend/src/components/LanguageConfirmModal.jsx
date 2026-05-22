// src/components/LanguageConfirmModal.jsx
/**
 * LanguageConfirmModal
 * Shown when user tries to change language and the editor has existing code.
 * In collaborative rooms this also warns other users will be affected.
 *
 * Props:
 *   toLanguage  – string — the language they're switching to
 *   isInRoom    – boolean — whether currently in a collaborative room
 *   onContinue  – () => void — confirmed, proceed with language change
 *   onCancel    – () => void — cancelled, stay on current language
 */
export default function LanguageConfirmModal({
  toLanguage,
  isInRoom,
  onContinue,
  onCancel,
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-sm mx-4 bg-[#1a1d29] border border-white/10 rounded-2xl shadow-2xl p-6 flex flex-col gap-4">
        {/* Icon + title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 flex items-center justify-center text-xl">
            ⚠️
          </div>
          <div>
            <h2 className="text-slate-100 font-semibold text-base leading-tight">
              Change language?
            </h2>
            <p className="text-slate-500 text-xs mt-0.5">
              Switching to{" "}
              <span className="text-violet-400 font-medium capitalize">
                {toLanguage}
              </span>
            </p>
          </div>
        </div>

        {/* Warning message */}
        <div className="bg-amber-500/8 border border-amber-500/20 rounded-xl p-3.5 text-xs text-amber-300/90 leading-relaxed">
          Changing language may affect your current code.
          {isInRoom && (
            <span className="block mt-1.5 text-amber-400/80 font-medium">
              🤝 This will also change the language for all users in your room.
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2.5">
          <button
            onClick={onContinue}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-violet-500
                       text-white font-semibold text-sm hover:brightness-110
                       transition-all active:scale-95"
          >
            Continue
          </button>
          <button
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl border border-white/10 bg-white/5
                       text-slate-400 font-semibold text-sm hover:bg-white/10
                       transition-all active:scale-95"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
