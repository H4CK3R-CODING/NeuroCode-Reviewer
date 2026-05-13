// src/services/ai.service.js
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI("AIzaSyDv4miQyvkoAcjQSvdNebZr9c66vpnA1so");

console.log("AI Service initialized with Gemini key:", process.env.GOOGLE_GEMINI_KEY);
// ─────────────────────────────────────────────
// SYSTEM INSTRUCTION — same for all modes
// ─────────────────────────────────────────────
const SYSTEM_INSTRUCTION = `
You are a Senior Code Reviewer with 7+ years of experience.
Always format your response in clean Markdown.
Be concise, professional, and encouraging.
Use emojis like ✅ ❌ 💡 to structure your response clearly.
`;

// ─────────────────────────────────────────────
// PROMPT BUILDERS — one function per mode
// ─────────────────────────────────────────────
const prompts = {
  review: (code, language) => `
Review the following ${language} code:
- Identify bugs, bad practices, and security issues
- Suggest performance and readability improvements
- Show corrected code snippets where needed

Format:
❌ Issues
✅ Recommendations (with corrected code)
💡 Notes

\`\`\`${language}
${code}
\`\`\`
`,

  explain: (code, language) => `
Explain the following ${language} code step by step for a beginner developer:
- What does it do overall?
- Explain each important part
- Mention any concepts a junior dev should know

\`\`\`${language}
${code}
\`\`\`
`,

  fix: (code, language) => `
Find ALL bugs in the following ${language} code and return:
1. A list of bugs found (with line references)
2. The fully corrected code
3. A brief explanation of each fix

\`\`\`${language}
${code}
\`\`\`
`,

  convert: (code, language, convertTo) => `
Convert the following ${language} code to ${convertTo}:
- Provide the complete converted code
- Highlight key differences between ${language} and ${convertTo}
- Note any language-specific considerations

\`\`\`${language}
${code}
\`\`\`
`,
};

// ─────────────────────────────────────────────
// MAIN FUNCTION — called by controller
// ─────────────────────────────────────────────

/**
 * generateReview
 * @param {string} code       - The code to analyze
 * @param {string} language   - e.g. "javascript", "python"
 * @param {string} mode       - "review" | "explain" | "fix" | "convert"
 * @param {string} convertTo  - Target language (only for mode="convert")
 * @returns {Promise<string>} - AI response text
 */
async function generateReview(
  code,
  language,
  mode,
  convertTo = null
) {
  const model = genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    systemInstruction: SYSTEM_INSTRUCTION,
  });

  const promptText = prompts[mode](code, language, convertTo);

  const result = await model.generateContent(promptText);

  return result.response.text();
}

export { generateReview };