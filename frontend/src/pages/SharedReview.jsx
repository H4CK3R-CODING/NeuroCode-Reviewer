import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Markdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";
import { fetchSharedReview } from "../api/ai.api";

const MODE_LABELS = {
  review: {
    label: "Code Review",
    icon: "🔍",
  },
  explain: {
    label: "Explanation",
    icon: "📖",
  },
  fix: {
    label: "Bug Fix",
    icon: "🔧",
  },
  convert: {
    label: "Conversion",
    icon: "🔄",
  },
};

export default function SharedReview() {
  const { shareId } = useParams();

  const [review, setReview] =
    useState(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const data =
          await fetchSharedReview(
            shareId
          );

        setReview(data);
      } catch {
        setError(
          "This review link is invalid or has expired."
        );
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [shareId]);

  if (loading) {
    return (
      <div
        className="
          flex items-center justify-center
          gap-3
          min-h-[calc(100vh-60px)]
          text-[var(--text-secondary)]
          text-[0.9rem]
        "
      >
        <div
          className="
            w-[22px] h-[22px]
            border-2
            border-[rgba(108,92,231,0.2)]
            border-t-[var(--accent-primary)]
            rounded-full
            animate-spin
          "
        />

        <span>
          Loading shared review…
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="
          flex flex-col
          items-center justify-center
          min-h-[calc(100vh-60px)]
          gap-3
          text-center
          text-[var(--text-secondary)]
        "
      >
        <div
          className="
            text-5xl
            opacity-60
          "
        >
          🔗
        </div>

        <h2
          className="
            text-[1.4rem]
            text-[var(--text-primary)]
            font-semibold
            m-0
          "
        >
          Link not found
        </h2>

        <p
          className="
            text-[0.875rem]
            text-[var(--text-tertiary)]
            m-0
          "
        >
          {error}
        </p>

        <Link
          to="/"
          className="
            mt-2
            text-[var(--accent-primary)]
            no-underline
            font-semibold
            text-[0.9rem]
            hover:underline
          "
        >
          Go to Editor
        </Link>
      </div>
    );
  }

  const modeInfo =
    MODE_LABELS[review.mode] || {
      label: review.mode,
      icon: "💡",
    };

  const formattedDate = new Date(
    review.createdAt
  ).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <div
      className="
        max-w-[860px]
        mx-auto
        px-6 pt-8 pb-16
        min-h-[calc(100vh-60px)]

        max-[600px]:px-4
        max-[600px]:pt-5
        max-[600px]:pb-12
      "
    >
      {/* Header */}
      <div
        className="
          flex items-center justify-between
          flex-wrap
          gap-2
          pb-5
          mb-8
          border-b border-white/10

          max-[600px]:flex-col
          max-[600px]:items-start
        "
      >
        <div
          className="
            flex items-center
            gap-2.5
            flex-wrap
          "
        >
          <span
            className="
              font-bold
              text-[1rem]
              bg-gradient-to-r
              from-[var(--accent-primary)]
              to-[var(--accent-secondary)]
              bg-clip-text
              text-transparent
            "
          >
            ✨ CodeReview AI
          </span>

          <span className="text-white/15">
            |
          </span>

          <span
            className="
              text-[0.85rem]
              text-[var(--text-secondary)]
              font-medium
            "
          >
            {modeInfo.icon}{" "}
            {modeInfo.label}
          </span>

          <span
            className="
              bg-[rgba(108,92,231,0.1)]
              text-[var(--accent-primary)]
              border border-[rgba(108,92,231,0.2)]
              rounded-[20px]
              px-2.5 py-1
              text-[0.75rem]
              font-semibold
            "
          >
            {review.language}
          </span>
        </div>

        <span
          className="
            text-[0.8rem]
            text-[var(--text-tertiary)]
          "
        >
          Reviewed on {formattedDate}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-col gap-8">
        
        {/* Original code */}
        <div>
          <h3
            className="
              text-[0.85rem]
              font-semibold
              uppercase
              tracking-[0.06em]
              text-[var(--text-tertiary)]
              mb-3
            "
          >
            Original Code
          </h3>

          <pre
            className="
              bg-[var(--bg-secondary)]
              border border-white/10
              rounded-[10px]
              p-5
              overflow-auto
              font-['Fira_Code',monospace]
              text-[0.85rem]
              text-[var(--text-secondary)]
              whitespace-pre
              leading-7
              m-0
            "
          >
            <code>{review.code}</code>
          </pre>
        </div>

        {/* AI response */}
        <div>
          <h3
            className="
              text-[0.85rem]
              font-semibold
              uppercase
              tracking-[0.06em]
              text-[var(--text-tertiary)]
              mb-3
            "
          >
            AI Response
          </h3>

          <div
            className="
              bg-[var(--bg-secondary)]
              border border-white/10
              rounded-[10px]
              p-6
              text-[0.9rem]
              text-[var(--text-secondary)]
              leading-7

              [&_h1]:text-[var(--text-primary)]
              [&_h1]:mt-5
              [&_h1]:mb-2

              [&_h2]:text-[var(--text-primary)]
              [&_h2]:mt-5
              [&_h2]:mb-2

              [&_h3]:text-[var(--text-primary)]
              [&_h3]:mt-5
              [&_h3]:mb-2

              [&_h1:first-child]:mt-0]
              [&_h2:first-child]:mt-0]
              [&_h3:first-child]:mt-0]

              [&_p]:mb-4

              [&_code]:bg-[rgba(108,92,231,0.12)]
              [&_code]:text-[var(--accent-primary)]
              [&_code]:px-1.5
              [&_code]:py-[2px]
              [&_code]:rounded
              [&_code]:font-['Fira_Code',monospace]
              [&_code]:text-[0.84em]

              [&_pre]:bg-[var(--bg-tertiary)]
              [&_pre]:rounded-lg
              [&_pre]:p-4
              [&_pre]:overflow-auto
              [&_pre]:my-4
              [&_pre]:border
              [&_pre]:border-white/10

              [&_pre_code]:bg-transparent
              [&_pre_code]:text-[var(--text-primary)]
              [&_pre_code]:p-0

              [&_ul]:ml-5
              [&_ul]:mb-4

              [&_ol]:ml-5
              [&_ol]:mb-4

              [&_li]:mb-1.5

              [&_blockquote]:border-l-[3px]
              [&_blockquote]:border-[var(--accent-primary)]
              [&_blockquote]:pl-4
              [&_blockquote]:ml-0
              [&_blockquote]:italic
              [&_blockquote]:text-[var(--text-tertiary)]
            "
          >
            <Markdown
              rehypePlugins={[
                rehypeHighlight,
              ]}
            >
              {review.response}
            </Markdown>
          </div>
        </div>
      </div>

      {/* Footer CTA */}
      <div
        className="
          mt-12
          text-center
          flex flex-col
          items-center
          gap-3
          p-8
          bg-[rgba(108,92,231,0.06)]
          border border-dashed border-[rgba(108,92,231,0.25)]
          rounded-xl
        "
      >
        <p
          className="
            text-[var(--text-secondary)]
            text-[0.95rem]
            m-0
          "
        >
          Want AI reviews for your own
          code?
        </p>

        <Link
          to="/register"
          className="
            bg-gradient-to-r
            from-[var(--accent-primary)]
            to-[var(--accent-secondary)]
            text-white
            no-underline
            px-6 py-2.5
            rounded-lg
            font-semibold
            text-[0.9rem]
            transition-all duration-200
            hover:-translate-y-[2px]
            hover:shadow-[0_6px_16px_rgba(108,92,231,0.35)]
          "
        >
          Get Started Free →
        </Link>
      </div>
    </div>
  );
}