import { useState } from "react";
import { fetchGitHubFile } from "../api/github.api";

/**
 * GitHubLoader
 * Props:
 *  onLoad({ code, language, fileName }) — called when file is fetched successfully
 */
export default function GitHubLoader({ onLoad }) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastFile, setLastFile] = useState("");

  const handleLoad = async () => {
    if (!url.trim()) return;
    setError("");
    setLoading(true);
    try {
      const result = await fetchGitHubFile(url.trim());
      setLastFile(result.fileName);
      onLoad(result);
      setUrl("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-1.5 flex-shrink-0">
      {/* Input row */}
      <div
        className="
          flex items-center gap-2
          bg-white/[0.03] border border-white/[0.09]
          rounded-[10px] px-3 py-[0.45rem]
          transition-colors duration-200
          focus-within:border-purple-500/40
        "
      >
        {/* GitHub icon */}
        <span className="text-gray-500 flex-shrink-0 flex items-center" title="Load from GitHub">
          <svg height="16" viewBox="0 0 16 16" width="16" fill="currentColor">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38
                     0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13
                     -.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66
                     .07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15
                     -.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0
                     1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82
                     1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01
                     1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
          </svg>
        </span>

        {/* URL input */}
        <input
          className="
            flex-1 bg-transparent border-none outline-none
            text-white text-[0.82rem] font-mono min-w-0
            placeholder:text-gray-500
            disabled:opacity-60
          "
          placeholder="Paste GitHub file URL…  e.g. github.com/user/repo/blob/main/file.js"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleLoad()}
          disabled={loading}
        />

        {/* Load button */}
        <button
          className="
            bg-gradient-to-br from-purple-600 to-indigo-500
            text-white border-none rounded-[7px]
            px-3.5 py-1.5 text-[0.8rem] font-semibold
            cursor-pointer transition-all duration-200
            flex-shrink-0 min-w-14 flex items-center justify-center
            hover:not-disabled:shadow-[0_3px_10px_rgba(108,92,231,0.4)]
            hover:not-disabled:-translate-y-px
            disabled:opacity-50 disabled:cursor-not-allowed disabled:!transform-none
          "
          onClick={handleLoad}
          disabled={loading || !url.trim()}
        >
          {loading ? (
            <span
              className="
                w-3 h-3 rounded-full
                border-2 border-white/30 border-t-white
                animate-spin
              "
            />
          ) : (
            "Load"
          )}
        </button>
      </div>

      {/* Error message */}
      {error && (
        <p className="text-[0.78rem] text-red-400 m-0 px-0.5 whitespace-pre-line">
          ⚠️ {error}
        </p>
      )}

      {/* Success message */}
      {lastFile && !error && (
        <p className="text-[0.78rem] text-emerald-400 m-0 px-0.5">
          ✅ Loaded <strong>{lastFile}</strong> — language auto-detected
        </p>
      )}
    </div>
  );
}