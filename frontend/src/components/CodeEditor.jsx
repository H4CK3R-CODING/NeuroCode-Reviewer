import { useEffect } from "react";
import Editor from "react-simple-code-editor";
import prism from "prismjs";

// Load base languages first
import "prismjs/components/prism-clike";
import "prismjs/components/prism-javascript";

// Then dependent languages
import "prismjs/components/prism-typescript";
import "prismjs/components/prism-python";
import "prismjs/components/prism-java";
import "prismjs/components/prism-c";
import "prismjs/components/prism-cpp";
import "prismjs/components/prism-go";
import "prismjs/components/prism-rust";

import "prismjs/themes/prism-tomorrow.css";

// Map language value → prism grammar object
const GRAMMARS = {
  javascript: prism.languages.javascript,
  python: prism.languages.python,
  java: prism.languages.java,
  cpp: prism.languages.cpp,
  typescript: prism.languages.typescript,
  go: prism.languages.go,
  rust: prism.languages.rust,
};

/**
 * CodeEditor
 * Props: { code, setCode, language }
 */
export default function CodeEditor({ code, setCode, language }) {
  const grammar = GRAMMARS[language] || prism.languages.javascript;

  return (
    <div
      className="
        flex-1
        bg-[var(--bg-tertiary)]
        rounded-[var(--border-radius-sm)]
        overflow-auto
        border border-white/10
        transition-colors duration-200
        focus-within:border-[rgba(108,92,231,0.4)]

        [&::-webkit-scrollbar]:w-[6px]
        [&::-webkit-scrollbar]:h-[6px]
        [&::-webkit-scrollbar-track]:bg-transparent
        [&::-webkit-scrollbar-thumb]:bg-[rgba(108,92,231,0.4)]
        [&::-webkit-scrollbar-thumb]:rounded-[10px]
      "
    >
      <Editor
        value={code}
        onValueChange={setCode}
        highlight={(code) => prism.highlight(code, grammar, language)}
        padding={16}
        style={{
          fontFamily: '"Fira Code", "Cascadia Code", "Monaco", monospace',
          fontSize: 14,
          minHeight: "100%",
          width: "100%",
          lineHeight: 1.6,
        }}
      />
    </div>
  );
}