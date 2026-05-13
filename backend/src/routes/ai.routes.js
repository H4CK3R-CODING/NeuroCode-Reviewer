// src/routes/ai.routes.js
import express from "express";

import {
  getReview,
  getHistory,
  shareReview,
  getSharedReview,
} from "../controller/ai.controller.js";

import { protect } from "../middleware/auth.middleware.js";

import { reviewLimiter } from "../middleware/rateLimit.middleware.js";

const router = express.Router();

router.post(
  "/get-review",
  protect,
  reviewLimiter,
  getReview
); // auth + rate limit

router.get("/history", protect, getHistory);

router.post(
  "/share/:reviewId",
  protect,
  shareReview
);

router.get(
  "/shared/:shareId",
  getSharedReview
); // public

export default router;