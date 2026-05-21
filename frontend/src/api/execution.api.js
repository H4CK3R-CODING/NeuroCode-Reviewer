import axios from "axios";
const BASE = import.meta.env.VITE_API_URL;

/**
 * runCode
 * @param {string} code
 * @param {string} language
 * @param {string} stdin     - optional standard input
 * @param {string} token     - JWT
 * @returns {{ stdout, stderr, compileOutput, statusDesc, time, memory, success }}
 */
export const runCode = async (code, language, stdin = "", token) => {
  const res = await axios.post(
    `${BASE}/execute/run`,
    { code, language, stdin },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return res.data;
};