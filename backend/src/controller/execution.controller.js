import { executeCode } from "../services/execution.service.js";

/**
 * runCode — POST /execute/run
 * Protected. Body: { code, language, stdin? }
 * Uses Piston API — no API key required.
 */
export const runCode = async (req, res) => {
  try {
    const { code, language, stdin = "" } = req.body;

    if (!code) return res.status(400).json({ message: "Code is required." });
    if (!language)
      return res.status(400).json({ message: "Language is required." });

    const result = await executeCode(code, language, stdin);
    res.status(200).json(result);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Execution failed.", error: error.message });
  }
};
