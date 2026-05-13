// src/middleware/rateLimit.middleware.js
import rateLimit from "express-rate-limit";

/**
 * reviewLimiter
 * Allows max 20 AI review requests per 15 minutes per IP.
 * Prevents abuse of the Gemini API.
 */
const reviewLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20,
  message: {
    message:
      "Too many requests. Please wait 15 minutes before trying again.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

export { reviewLimiter };