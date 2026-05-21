// Judge0 CE API — free public instance
// Docs: https://judge0.com
// Public API: https://ce.judge0.com

const JUDGE0_URL = "https://ce.judge0.com";

// Judge0 language IDs mapped to our language keys
const JUDGE0_LANGUAGES = {
  javascript: 63,
  python: 71,
  java: 62,
  cpp: 54,
  typescript: 74,
  go: 60,
  rust: 73,
};

/**
 * executeCode — sends code to Judge0 and returns formatted result.
 *
 * Judge0 supports synchronous execution using:
 * ?base64_encoded=false&wait=true
 *
 * @param {string} code
 * @param {string} language
 * @param {string} stdin
 * @returns {Promise<object>}
 */
const encode = (str = "") => Buffer.from(str).toString("base64");

const decode = (str) =>
  str ? Buffer.from(str, "base64").toString("utf-8") : "";

export const executeCode = async (code, language, stdin = "") => {
  const languageId = JUDGE0_LANGUAGES[language];

  const response = await fetch(
    `${JUDGE0_URL}/submissions?base64_encoded=true&wait=true`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        source_code: encode(code),
        language_id: languageId,
        stdin: encode(stdin),
      }),
    },
  );

  // ALWAYS parse JSON
  const data = await response.json();

  const stdout = decode(data.stdout);
  const stderr = decode(data.stderr);
  const compileOutput = decode(data.compile_output);
  const message = decode(data.message);

  return {
    success: data.status?.id === 3,

    statusId: data.status?.id,

    statusDesc: data.status?.description || "Unknown",

    stdout,

    stderr: stderr || message,

    compileOutput,

    time: data.time,

    memory: data.memory,
  };
};
