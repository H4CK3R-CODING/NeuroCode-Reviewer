// src/hooks/useSession.js
// Manages localStorage session: code per language, language, stdin, roomId

const PREFIX = "cr_";
const MAX_AGE = 24 * 60 * 60 * 1000; // 24 hours

const KEYS = {
  language: `${PREFIX}lang`,
  stdin: `${PREFIX}stdin`,
  roomId: `${PREFIX}room`,
  timestamp: `${PREFIX}ts`,
  codeFor: (lang) => `${PREFIX}code_${lang}`,
};

// ─────────────────────────────────────────────────────────────────

const useSession = () => {
  /** Returns true if a saved session exists and is < 24 hours old */
  const hasSavedSession = () => {
    const ts = localStorage.getItem(KEYS.timestamp);
    if (!ts) return false;
    return Date.now() - parseInt(ts, 10) < MAX_AGE;
  };

  /** Loads and returns the full saved session */
  const loadSession = () => {
    const language = localStorage.getItem(KEYS.language) || "javascript";
    const code = localStorage.getItem(KEYS.codeFor(language)) || "";
    const stdin = localStorage.getItem(KEYS.stdin) || "";
    const roomId = localStorage.getItem(KEYS.roomId) || null;
    return { language, code, stdin, roomId };
  };

  /**
   * Saves the current editor state.
   * Call this debounced on every code/stdin change.
   */
  const saveSession = ({ language, code, stdin, roomId }) => {
    if (language) localStorage.setItem(KEYS.language, language);
    if (code !== undefined) localStorage.setItem(KEYS.codeFor(language), code);
    if (stdin !== undefined) localStorage.setItem(KEYS.stdin, stdin);
    if (roomId) localStorage.setItem(KEYS.roomId, roomId);
    else localStorage.removeItem(KEYS.roomId);
    localStorage.setItem(KEYS.timestamp, Date.now().toString());
  };

  /**
   * Saves code for a specific language only.
   * Called when the user switches language — we save the OLD code
   * under the old language key before switching.
   */
  const saveCodeForLanguage = (lang, code) => {
    localStorage.setItem(KEYS.codeFor(lang), code);
    localStorage.setItem(KEYS.timestamp, Date.now().toString());
  };

  /** Returns saved code for a language, or null if none */
  const getCodeForLanguage = (lang) =>
    localStorage.getItem(KEYS.codeFor(lang)) || null;

  /** Clears all session keys from localStorage */
  const clearSession = () => {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  };

  return {
    hasSavedSession,
    loadSession,
    saveSession,
    saveCodeForLanguage,
    getCodeForLanguage,
    clearSession,
  };
};

export default useSession;
