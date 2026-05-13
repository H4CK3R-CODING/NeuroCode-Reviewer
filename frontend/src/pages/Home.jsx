import { useState } from "react";
import CodeEditor from "../components/CodeEditor";
import ReviewPanel from "../components/ReviewPanel";
import ModeSelector from "../components/ModeSelector";
import LanguageSelector from "../components/LanguageSelector";
import { requestReview } from "../api/ai.api";
import useAuth from "../hooks/useAuth";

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
  const { token } = useAuth();

  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(
    DEFAULT_CODE["javascript"]
  );
  const [mode, setMode] = useState("review");
  const [convertTo, setConvertTo] =
    useState(null);
  const [review, setReview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // When language changes, reset code to language-specific default
  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    setCode(DEFAULT_CODE[lang] || "");
  };

  const handleReview = async () => {
    if (!code.trim()) {
      setError(
        "Please enter some code before running."
      );
      return;
    }

    if (mode === "convert" && !convertTo) {
      setError(
        "Please select a target language for conversion."
      );
      return;
    }

    setError("");
    setLoading(true);
    setReview("");

    try {
      const data = await requestReview(
        code,
        language,
        mode,
        convertTo,
        token
      );

      setReview(data.response);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        "Something went wrong. Please try again.";

      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="
        h-[calc(100vh-60px)]
        flex flex-col
        px-8 py-6
        box-border
        overflow-hidden

        max-[1024px]:h-auto
        max-[1024px]:overflow-auto
        max-[1024px]:p-5

        max-[600px]:p-3
      "
    >
      <div
        className="
          grid grid-cols-2
          gap-6
          flex-1
          overflow-hidden

          max-[1024px]:grid-cols-1
        "
      >
        {/* ── LEFT: Editor Panel ── */}
        <div
          className="
            bg-[var(--bg-secondary)]
            rounded-[var(--border-radius)]
            border border-white/10
            p-6
            flex flex-col
            gap-4
            overflow-hidden
            transition-colors duration-200
            hover:border-white/[0.11]

            max-[1024px]:min-h-[480px]
          "
        >
          <div
            className="
              flex items-center justify-between
              pb-3
              border-b border-white/[0.06]
              shrink-0
            "
          >
            <h2
              className="
                text-[1.1rem]
                font-semibold
                text-[var(--text-primary)]
                m-0
              "
            >
              Your Code
            </h2>

            <LanguageSelector
              language={language}
              setLanguage={handleLanguageChange}
            />
          </div>

          <div className="shrink-0">
            <ModeSelector
              mode={mode}
              setMode={setMode}
              convertTo={convertTo}
              setConvertTo={setConvertTo}
            />
          </div>

          <CodeEditor
            code={code}
            setCode={setCode}
            language={language}
          />

          {error && (
            <p
              className="
                text-[0.82rem]
                text-[var(--error)]
                bg-[rgba(223,71,89,0.08)]
                border border-[rgba(223,71,89,0.2)]
                rounded-lg
                px-3 py-2
                m-0
                shrink-0
              "
            >
              ⚠️ {error}
            </p>
          )}

          <button
            className={`
              shrink-0
              w-full
              py-3.5
              rounded-[var(--border-radius-sm)]
              text-[0.95rem]
              font-semibold
              border-0
              flex items-center justify-center gap-2
              transition-all duration-200
              text-white
              cursor-pointer

              ${
                loading
                  ? "bg-gradient-to-r from-[#5a4fb9] to-[#7935d9]"
                  : "bg-gradient-to-r from-[var(--accent-primary)] to-[var(--accent-secondary)] hover:-translate-y-[2px] hover:shadow-[0_6px_18px_rgba(108,92,231,0.4)]"
              }

              disabled:opacity-70
              disabled:cursor-not-allowed
              disabled:transform-none
            `}
            onClick={handleReview}
            disabled={loading}
          >
            {loading ? (
              <>
                <span
                  className="
                    w-4 h-4
                    border-2
                    border-white/30
                    border-t-white
                    rounded-full
                    animate-spin
                    shrink-0
                  "
                />

                Analyzing…
              </>
            ) : (
              <>
                <span>🚀</span>
                Run
              </>
            )}
          </button>
        </div>

        {/* ── RIGHT: Review Panel ── */}
        <div
          className="
            bg-[var(--bg-secondary)]
            rounded-[var(--border-radius)]
            border border-white/10
            p-6
            flex flex-col
            gap-4
            overflow-hidden
            transition-colors duration-200
            hover:border-white/[0.11]

            max-[1024px]:min-h-[480px]
          "
        >
          <div
            className="
              flex items-center justify-between
              pb-3
              border-b border-white/[0.06]
              shrink-0
            "
          >
            <h2
              className="
                text-[1.1rem]
                font-semibold
                text-[var(--text-primary)]
                m-0
              "
            >
              AI Review
            </h2>

            <span
              className="
                bg-[rgba(108,92,231,0.1)]
                text-[var(--accent-primary)]
                border border-[rgba(108,92,231,0.25)]
                rounded-[20px]
                px-3 py-1
                text-[0.75rem]
                font-medium
              "
            >
              ✨ Powered by Gemini
            </span>
          </div>

          <ReviewPanel
            review={review}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
}