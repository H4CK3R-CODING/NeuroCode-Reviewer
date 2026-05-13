// src/controller/ai.controller.js
import { generateReview } from "../services/ai.service.js";
import Review from "../models/review.model.js";
import User from "../models/user.model.js";
import { v4 as uuidv4 } from "uuid";

/**
 * getReview
 * POST /ai/get-review
 * Protected route — requires valid JWT
 * Body: { code, language, mode, convertTo? }
 */
const getReview = async (req, res) => {
  try {
    const { code, language, mode, convertTo } = req.body;

    // ── Validation ──────────────────────────────
    if (!code) {
      return res.status(400).json({
        message: "Code is required.",
      });
    }

    if (!language) {
      return res.status(400).json({
        message: "Language is required.",
      });
    }

    if (!mode) {
      return res.status(400).json({
        message: "Mode is required.",
      });
    }

    if (mode === "convert" && !convertTo) {
      return res.status(400).json({
        message: "convertTo is required for convert mode.",
      });
    }

    // ── Call AI Service ──────────────────────────
    const response = await generateReview(
      code,
      language,
      mode,
      convertTo
    );

    // ── Save to DB ───────────────────────────────
    const review = await Review.create({
      userId: req.user._id,
      code,
      language,
      mode,
      convertTo: convertTo || null,
      response,
    });

    // ── Increment user's review count ────────────
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { reviewCount: 1 },
    });

    res.status(200).json({
      reviewId: review._id,
      response,
    });
  } catch (error) {
    console.error("Error in getReview:", error);
    res.status(500).json({
      message: "AI review failed.",
      error: error.message,
    });
  }
};

/**
 * getHistory
 * GET /ai/history
 * Protected route — returns all reviews for logged-in user
 */
const getHistory = async (req, res) => {
  try {
    const reviews = await Review.find({
      userId: req.user._id,
    })
      .sort({ createdAt: -1 }) // newest first
      .select("mode language code response shareId createdAt");

    res.status(200).json({ reviews });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch history.",
      error: error.message,
    });
  }
};

/**
 * shareReview
 * POST /ai/share/:reviewId
 * Protected route — generates a public shareId for a review
 */
const shareReview = async (req, res) => {
  try {
    const review = await Review.findOne({
      _id: req.params.reviewId,
      userId: req.user._id, // ensure ownership
    });

    if (!review) {
      return res.status(404).json({
        message: "Review not found.",
      });
    }

    if (!review.shareId) {
      review.shareId = uuidv4();
      await review.save();
    }

    res.status(200).json({
      shareId: review.shareId,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to share review.",
      error: error.message,
    });
  }
};

/**
 * getSharedReview
 * GET /ai/shared/:shareId
 * Public route — no auth required
 */
const getSharedReview = async (req, res) => {
  try {
    const review = await Review.findOne({
      shareId: req.params.shareId,
    }).select("code language mode response createdAt");

    if (!review) {
      return res.status(404).json({
        message: "Shared review not found.",
      });
    }

    res.status(200).json({ review });
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch shared review.",
      error: error.message,
    });
  }
};

export {
  getReview,
  getHistory,
  shareReview,
  getSharedReview,
};