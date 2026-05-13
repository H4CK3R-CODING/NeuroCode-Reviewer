import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL;

/**
 * requestReview
 * @param {string} code
 * @param {string} language
 * @param {string} mode       - "review" | "explain" | "fix" | "convert"
 * @param {string|null} convertTo
 * @param {string} token      - JWT token
 * @returns {{ reviewId: string, response: string }}
 */
export const requestReview = async (code, language, mode, convertTo, token) => {
    // console.log("TOKEN:", token);
  const response = await axios.post(
    `${BASE_URL}/ai/get-review`,
    { code, language, mode, convertTo },
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data;
};

/**
 * fetchHistory
 * @param {string} token
 * @returns {Array} reviews array
 */
export const fetchHistory = async (token) => {
  const response = await axios.get(`${BASE_URL}/ai/history`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data.reviews;
};

/**
 * shareReview
 * @param {string} reviewId
 * @param {string} token
 * @returns {string} shareId
 */
export const shareReview = async (reviewId, token) => {
  const response = await axios.post(
    `${BASE_URL}/ai/share/${reviewId}`,
    {},
    { headers: { Authorization: `Bearer ${token}` } }
  );
  return response.data.shareId;
};

/**
 * fetchSharedReview
 * @param {string} shareId
 * @returns {{ code, language, mode, response, createdAt }}
 */
export const fetchSharedReview = async (shareId) => {
  const response = await axios.get(`${BASE_URL}/ai/shared/${shareId}`);
  return response.data.review;
};