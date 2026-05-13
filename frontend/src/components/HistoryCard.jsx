import { useState } from "react";
import Markdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import { shareReview } from "../api/ai.api";
import useAuth from "../hooks/useAuth";

const MODE_COLORS = {
  review: {
    bg: "rgba(66,186,150,0.12)",
    color: "#42ba96",
    icon: "🔍",
  },
  explain: {
    bg: "rgba(245,183,79,0.12)",
    color: "#f5b74f",
    icon: "📖",
  },
  fix: {
    bg: "rgba(108,92,231,0.12)",
    color: "#6c5ce7",
    icon: "🔧",
  },
  convert: {
    bg: "rgba(99,179,237,0.12)",
    color: "#63b3ed",
    icon: "🔄",
  },
};

/**
 * HistoryCard
 * Props: { review: { _id, mode, language, code, response, shareId, createdAt } }
 */
export default function HistoryCard({ review }) {
  const { token } = useAuth();

  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareId, setShareId] = useState(review.shareId || null);

  const modeStyle =
    MODE_COLORS[review.mode] || MODE_COLORS.review;

  const formattedDate = new Date(
    review.createdAt
  ).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const handleShare = async () => {
    setSharing(true);

    try {
      // Generate shareId if not already done
      const id =
        shareId ||
        (await shareReview(review._id, token));

      if (!shareId) setShareId(id);

      const url = `${window.location.origin}/shared/${id}`;

      await navigator.clipboard.writeText(url);

      setCopied(true);

      setTimeout(() => setCopied(false), 2500);
    } catch {
      alert("Failed to share. Please try again.");
    } finally {
      setSharing(false);
    }
  };

  return (
    <div
      className="
        bg-[var(--bg-secondary)]
        border border-white/10
        rounded-[var(--border-radius)]
        p-5
        flex flex-col gap-4
        transition-all duration-200
        hover:border-[rgba(108,92,231,0.3)]
        hover:shadow-[0_4px_16px_rgba(0,0,0,0.2)]
      "
    >
      {/* Header row */}
      <div className="flex items-center justify-between">
        
        <div className="flex gap-2">
          
          <span
            className="
              inline-flex items-center gap-1
              px-3 py-1
              rounded-[20px]
              text-[0.75rem]
              font-semibold
              capitalize
            "
            style={{
              background: modeStyle.bg,
              color: modeStyle.color,
            }}
          >
            {modeStyle.icon} {review.mode}
          </span>

          <span
            className="
              inline-flex items-center
              px-3 py-1
              rounded-[20px]
              text-[0.75rem]
              font-semibold
              bg-white/[0.06]
              text-[var(--text-secondary)]
            "
          >
            {review.language}
          </span>
        </div>

        <span
          className="
            text-[0.78rem]
            text-[var(--text-tertiary)]
          "
        >
          {formattedDate}
        </span>
      </div>

      {/* Code preview */}
      <pre
        className="
          bg-[var(--bg-tertiary)]
          rounded-lg
          px-4 py-3
          text-[0.78rem]
          font-['Fira_Code',monospace]
          text-[var(--text-secondary)]
          whitespace-pre-wrap
          break-all
          border border-white/[0.05]
          m-0
          overflow-auto
        "
      >
        <code>
          {review.code.slice(0, 120)}
          {review.code.length > 120 ? "…" : ""}
        </code>
      </pre>

      {/* Expanded response */}
      {expanded && (
        <div
          className="
            bg-[var(--bg-tertiary)]
            rounded-lg
            p-4
            border border-white/10
            max-h-[400px]
            overflow-auto
            text-[0.875rem]
            text-[var(--text-secondary)]
            leading-7

            [&_h1]:text-[var(--text-primary)]
            [&_h1]:mt-4
            [&_h1]:mb-2

            [&_h2]:text-[var(--text-primary)]
            [&_h2]:mt-4
            [&_h2]:mb-2

            [&_h3]:text-[var(--text-primary)]
            [&_h3]:mt-4
            [&_h3]:mb-2

            [&_p]:mb-3

            [&_code]:bg-[rgba(108,92,231,0.12)]
            [&_code]:text-[var(--accent-primary)]
            [&_code]:px-1.5
            [&_code]:py-[2px]
            [&_code]:rounded
            [&_code]:text-[0.82em]

            [&_pre]:bg-[var(--bg-primary)]
            [&_pre]:p-3
            [&_pre]:rounded-md
            [&_pre]:overflow-auto
            [&_pre]:my-3

            [&_pre_code]:bg-transparent
            [&_pre_code]:text-[var(--text-primary)]
            [&_pre_code]:p-0

            [&_ul]:ml-5
            [&_ul]:mb-3

            [&_ol]:ml-5
            [&_ol]:mb-3

            [&_li]:mb-1
          "
        >
          <Markdown rehypePlugins={[rehypeHighlight]}>
            {review.response}
          </Markdown>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2.5">
        
        <button
          className="
            flex-1
            px-4 py-2
            rounded-lg
            text-[0.82rem]
            font-semibold
            cursor-pointer
            border-0
            transition-all duration-200
            bg-white/[0.07]
            text-[var(--text-secondary)]
            hover:bg-white/[0.12]
            hover:text-[var(--text-primary)]
          "
          onClick={() =>
            setExpanded((p) => !p)
          }
        >
          {expanded ? "Hide Review" : "View Review"}
        </button>

        <button
          className="
            px-4 py-2
            rounded-lg
            text-[0.82rem]
            font-semibold
            cursor-pointer
            transition-all duration-200
            bg-[rgba(108,92,231,0.15)]
            text-[var(--accent-primary)]
            border border-[rgba(108,92,231,0.25)]
            hover:bg-[rgba(108,92,231,0.25)]
            disabled:opacity-60
            disabled:cursor-not-allowed
          "
          onClick={handleShare}
          disabled={sharing}
        >
          {sharing
            ? "Sharing…"
            : copied
            ? "✅ Link Copied!"
            : "🔗 Share"}
        </button>
      </div>
    </div>
  );
}