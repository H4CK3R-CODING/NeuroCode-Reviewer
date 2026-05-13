import { LANGUAGES } from "./LanguageSelector";

export const MODES = [
  { value: "review", label: "Review", icon: "🔍" },
  { value: "explain", label: "Explain", icon: "📖" },
  { value: "fix", label: "Fix Bugs", icon: "🔧" },
  { value: "convert", label: "Convert", icon: "🔄" },
];

/**
 * ModeSelector
 * Props: { mode, setMode, convertTo, setConvertTo }
 */
export default function ModeSelector({
  mode,
  setMode,
  convertTo,
  setConvertTo,
}) {
  return (
    <div className="flex flex-col gap-3">
      
      <div className="flex gap-2 flex-wrap">
        {MODES.map((m) => (
          <button
            key={m.value}
            className={`
              inline-flex items-center gap-1.5
              px-4 py-1.5
              rounded-[20px]
              border
              text-[0.82rem]
              font-medium
              cursor-pointer
              transition-all duration-200

              ${
                mode === m.value
                  ? `
                    bg-gradient-to-r
                    from-[var(--accent-primary)]
                    to-[var(--accent-secondary)]
                    border-transparent
                    text-white
                    shadow-[0_2px_8px_rgba(108,92,231,0.35)]
                  `
                  : `
                    bg-[var(--bg-tertiary)]
                    border-white/10
                    text-[var(--text-secondary)]
                    hover:border-white/20
                    hover:text-[var(--text-primary)]
                  `
              }
            `}
            onClick={() => setMode(m.value)}
          >
            <span className="text-[0.9rem]">{m.icon}</span>
            {m.label}
          </button>
        ))}
      </div>

      {/* Show target language selector only in convert mode */}
      {mode === "convert" && (
        <div
          className="
            flex items-center gap-2.5
            px-3 py-2.5
            rounded-lg
            bg-[rgba(108,92,231,0.08)]
            border border-dashed border-[rgba(108,92,231,0.3)]
          "
        >
          <span
            className="
              text-[0.82rem]
              font-medium
              whitespace-nowrap
              text-[var(--accent-primary)]
            "
          >
            Convert to
          </span>

          <select
            className="
              bg-[var(--bg-tertiary)]
              text-[var(--text-primary)]
              border border-white/10
              rounded-md
              px-2 py-1
              pr-6
              text-[0.82rem]
              cursor-pointer
              outline-none
              appearance-none
              bg-no-repeat
              bg-[position:right_0.4rem_center]
            "
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%236e768f'/%3E%3C/svg%3E")`,
            }}
            value={convertTo || ""}
            onChange={(e) => setConvertTo(e.target.value)}
          >
            <option value="" disabled>
              Select language
            </option>

            {LANGUAGES.map((lang) => (
              <option
                key={lang.value}
                value={lang.value}
                className="bg-[var(--bg-secondary)]"
              >
                {lang.label}
              </option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
}