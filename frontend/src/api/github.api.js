// Maps file extensions to our language keys
const EXT_MAP = {
  js:   "javascript",
  jsx:  "javascript",
  mjs:  "javascript",
  py:   "python",
  java: "java",
  cpp:  "cpp",
  cc:   "cpp",
  cxx:  "cpp",
  ts:   "typescript",
  tsx:  "typescript",
  go:   "go",
  rs:   "rust",
};

/**
 * parseGitHubUrl
 * Converts any GitHub file URL to a raw.githubusercontent.com URL.
 * Supports:
 *   https://github.com/owner/repo/blob/branch/path/file.js
 *   https://raw.githubusercontent.com/owner/repo/branch/path/file.js
 *   https://github.com/owner/repo/blob/main/file.js (no subpath)
 *
 * @param {string} url
 * @returns {{ rawUrl: string, language: string, fileName: string }}
 */
export const parseGitHubUrl = (url) => {
  let rawUrl = url.trim();

  // Already a raw URL — use directly
  if (rawUrl.includes("raw.githubusercontent.com")) {
    const fileName = rawUrl.split("/").pop();
    const ext      = fileName.split(".").pop().toLowerCase();
    return { rawUrl, language: EXT_MAP[ext] || "javascript", fileName };
  }

  // GitHub blob URL → convert to raw
  // https://github.com/{owner}/{repo}/blob/{branch}/{...path}
  const blobMatch = rawUrl.match(
    /https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\/([^/]+)\/(.+)/
  );
  if (!blobMatch) {
    throw new Error(
      "Invalid GitHub URL. Use a file URL like:\nhttps://github.com/owner/repo/blob/main/file.js"
    );
  }

  const [, owner, repo, branch, path] = blobMatch;
  rawUrl = `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${path}`;

  const fileName = path.split("/").pop();
  const ext      = fileName.split(".").pop().toLowerCase();
  const language = EXT_MAP[ext] || "javascript";

  return { rawUrl, language, fileName };
};

/**
 * fetchGitHubFile
 * Fetches the raw content of a GitHub file by URL.
 * @param {string} url  - any GitHub file URL (blob or raw)
 * @returns {{ code: string, language: string, fileName: string }}
 */
export const fetchGitHubFile = async (url) => {
  const { rawUrl, language, fileName } = parseGitHubUrl(url);

  const response = await fetch(rawUrl);

  if (response.status === 404) {
    throw new Error("File not found. Check the URL and make sure the repo is public.");
  }
  if (!response.ok) {
    throw new Error(`GitHub fetch failed: ${response.status} ${response.statusText}`);
  }

  const code = await response.text();
  return { code, language, fileName };
};