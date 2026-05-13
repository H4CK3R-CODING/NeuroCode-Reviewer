// All supported languages with their Prism grammar key
export const LANGUAGES = [
  { label: "JavaScript", value: "javascript" },
  { label: "Python", value: "python" },
  { label: "Java", value: "java" },
  { label: "C++", value: "cpp" },
  { label: "TypeScript", value: "typescript" },
  { label: "Go", value: "go" },
  { label: "Rust", value: "rust" },
];

/**
 * LanguageSelector
 * Props: { language: string, setLanguage: fn }
 */
export default function LanguageSelector({ language, setLanguage }) {
  return (
    <div className="flex items-center gap-2">
      
      <span
        className="
          text-[0.78rem]
          font-medium
          whitespace-nowrap
          text-[var(--text-tertiary)]
        "
      >
        Language
      </span>

      <select
        className="
          bg-[var(--bg-tertiary)]
          text-[var(--text-primary)]
          border border-white/10
          rounded-lg
          px-2.5 py-1.5
          pr-7
          text-[0.82rem]
          font-medium
          cursor-pointer
          outline-none
          transition-colors duration-200
          appearance-none
          bg-no-repeat
          bg-[position:right_0.5rem_center]
          focus:border-[var(--accent-primary)]
        "
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%236e768f'/%3E%3C/svg%3E")`,
        }}
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
      >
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
  );
}