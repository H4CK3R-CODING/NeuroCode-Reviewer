import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL;

/**
 * requestReview
 * ✅ Updated: now accepts roomId so backend can broadcast to room
 */
export const requestReview = async (
  code,
  language,
  mode,
  convertTo,
  token,
  roomId = null,
) => {
  const response = await axios.post(
    `${BASE_URL}/ai/get-review`,
    { code, language, mode, convertTo, roomId },
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return response.data;
};

export const fetchHistory = async (token) => {
  const response = await axios.get(`${BASE_URL}/ai/history`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data.reviews;
};

export const shareReview = async (reviewId, token) => {
  const response = await axios.post(
    `${BASE_URL}/ai/share/${reviewId}`,
    {},
    { headers: { Authorization: `Bearer ${token}` } },
  );
  return response.data.shareId;
};

export const fetchSharedReview = async (shareId) => {
  const response = await axios.get(`${BASE_URL}/ai/shared/${shareId}`);
  return response.data.review;
};
