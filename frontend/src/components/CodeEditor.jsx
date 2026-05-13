import EditorModule from "react-simple-code-editor";
import Prism from "prismjs";

const Editor = EditorModule.default || EditorModule;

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
  javascript: Prism.languages.javascript,
  python: Prism.languages.python,
  java: Prism.languages.java,
  cpp: Prism.languages.cpp,
  typescript: Prism.languages.typescript,
  go: Prism.languages.go,
  rust: Prism.languages.rust,
};

export default function CodeEditor({
  code,
  setCode,
  language,
}) {
  const grammar =
    GRAMMARS[language] || Prism.languages.javascript;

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
        highlight={(code) =>
          Prism.highlight(code, grammar, language)
        }
        padding={16}
        style={{
          fontFamily:
            '"Fira Code", "Cascadia Code", "Monaco", monospace',
          fontSize: 14,
          minHeight: "100%",
          width: "100%",
          lineHeight: 1.6,
        }}
      />
    </div>
  );
}