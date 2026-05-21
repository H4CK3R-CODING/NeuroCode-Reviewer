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
export const executeCode = async (
  code,
  language,
  stdin = ""
) => {
  const languageId = JUDGE0_LANGUAGES[language];

  if (!languageId) {
    throw new Error(`Unsupported language: ${language}`);
  }

  const body = {
    source_code: code,
    language_id: languageId,
    stdin,
  };

  const response = await fetch(
    `${JUDGE0_URL}/submissions?base64_encoded=false&wait=true`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    }
  );

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Judge0 execution failed: ${err}`);
  }

  const data = await response.json();

  /*
    Judge0 response example:
    {
      stdout,
      stderr,
      compile_output,
      message,
      status: { id, description },
      time,
      memory
    }
  */

  const stdout = data.stdout || "";
  const stderr = data.stderr || data.message || "";
  const compileOutput = data.compile_output || "";

  const success = data.status?.id === 3;

  return {
    success,

    statusDesc:
      data.status?.description || "Unknown",

    statusId:
      data.status?.id || 0,

    stdout,
    stderr,
    compileOutput,

    time: data.time || null,
    memory: data.memory || null,

    language,
    version: null,
  };
};