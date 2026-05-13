import Markdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import "highlight.js/styles/github-dark.css";

/**
 * ReviewPanel
 * Props: { review: string, loading: boolean }
 */
export default function ReviewPanel({ review, loading }) {
  if (loading) {
    return (
      <div
        className="
          flex-1 overflow-auto pr-1.5
          h-full
          flex flex-col items-center justify-center
          gap-4
          text-[var(--text-tertiary)]
          text-[0.9rem]
        "
      >
        <div className="flex items-end gap-[5px] h-[30px]">
          <span className="w-[5px] h-[18px] rounded-[3px] bg-[var(--accent-primary)] animate-pulse" />
          <span className="w-[5px] h-[28px] rounded-[3px] bg-[var(--accent-primary)] animate-pulse delay-75" />
          <span className="w-[5px] h-[22px] rounded-[3px] bg-[var(--accent-primary)] animate-pulse delay-150" />
          <span className="w-[5px] h-[14px] rounded-[3px] bg-[var(--accent-primary)] animate-pulse delay-200" />
        </div>

        <p>Analyzing your code…</p>
      </div>
    );
  }

  if (!review) {
    return (
      <div
        className="
          flex-1 overflow-auto pr-1.5
          h-full
          flex flex-col items-center justify-center
          text-center
          text-[var(--text-tertiary)]
          gap-2
        "
      >
        <div className="text-5xl mb-2 opacity-70">💡</div>

        <h3 className="text-[1.1rem] text-[var(--text-secondary)] font-semibold m-0">
          Your AI review will appear here
        </h3>

        <p className="text-[0.875rem] m-0">
          Select a mode and click <strong>Run</strong> to analyze your
          code
        </p>
      </div>
    );
  }

  return (
    <div
      className="
        flex-1 overflow-auto pr-1.5

        [&::-webkit-scrollbar]:w-[6px]
        [&::-webkit-scrollbar-track]:bg-white/[0.03]
        [&::-webkit-scrollbar-track]:rounded-[10px]
        [&::-webkit-scrollbar-thumb]:bg-[var(--accent-primary)]
        [&::-webkit-scrollbar-thumb]:rounded-[10px]

        [&_h1]:mt-6
        [&_h1]:mb-2
        [&_h1]:text-[var(--text-primary)]

        [&_h2]:mt-6
        [&_h2]:mb-2
        [&_h2]:text-[var(--text-primary)]

        [&_h3]:mt-6
        [&_h3]:mb-2
        [&_h3]:text-[var(--text-primary)]

        [&_h4]:mt-6
        [&_h4]:mb-2
        [&_h4]:text-[var(--text-primary)]

        [&_p]:mb-4
        [&_p]:leading-7
        [&_p]:text-[var(--text-secondary)]

        [&_code]:bg-[rgba(108,92,231,0.12)]
        [&_code]:text-[var(--accent-primary)]
        [&_code]:px-1.5
        [&_code]:py-[2px]
        [&_code]:rounded
        [&_code]:font-['Fira_Code',monospace]
        [&_code]:text-[0.84em]

        [&_pre]:bg-[var(--bg-tertiary)]
        [&_pre]:rounded-[var(--border-radius-sm)]
        [&_pre]:p-4
        [&_pre]:overflow-auto
        [&_pre]:my-4
        [&_pre]:border
        [&_pre]:border-white/10

        [&_pre_code]:bg-transparent
        [&_pre_code]:text-[var(--text-primary)]
        [&_pre_code]:p-0

        [&_ul]:ml-6
        [&_ul]:mb-4

        [&_ol]:ml-6
        [&_ol]:mb-4

        [&_li]:mb-1.5
        [&_li]:text-[var(--text-secondary)]

        [&_blockquote]:border-l-[3px]
        [&_blockquote]:border-[var(--accent-primary)]
        [&_blockquote]:pl-4
        [&_blockquote]:ml-0
        [&_blockquote]:italic
        [&_blockquote]:text-[var(--text-tertiary)]
      "
    >
      <Markdown rehypePlugins={[rehypeHighlight]}>
        {review}
      </Markdown>
    </div>
  );
}