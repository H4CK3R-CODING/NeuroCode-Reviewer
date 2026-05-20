import { generateReview } from "../services/ai.service.js";
import Review from "../models/review.model.js";
import User from "../models/user.model.js";
import { getIO } from "../config/socket.js";
import { v4 as uuidv4 } from "uuid";

/**
 * getReview — POST /ai/get-review
 * Protected. Body: { code, language, mode, convertTo?, roomId? }
 *
 * ✅ New: if roomId is provided, broadcasts the completed review
 * to everyone else in that socket room.
 */
export const getReview = async (req, res) => {
  try {
    const { code, language, mode, convertTo, roomId } = req.body;

    if (!code) return res.status(400).json({ message: "Code is required." });
    if (!language)
      return res.status(400).json({ message: "Language is required." });
    if (!mode) return res.status(400).json({ message: "Mode is required." });
    if (mode === "convert" && !convertTo)
      return res
        .status(400)
        .json({ message: "convertTo is required for convert mode." });

    const response = await generateReview(code, language, mode, convertTo);

    const review = await Review.create({
      userId: req.user._id,
      code,
      language,
      mode,
      convertTo: convertTo || null,
      response,
      roomId: roomId || null,
    });

    await User.findByIdAndUpdate(req.user._id, { $inc: { reviewCount: 1 } });

    // ── Broadcast to collaborators ────────────────────────────
    // The user who clicked Run gets the response via HTTP (below).
    // Everyone else in the room gets it via this socket emit.
    if (roomId) {
      try {
        getIO().to(roomId).emit("review-done", {
          response,
          triggeredBy: req.user.name,
        });
      } catch (err) {
        console.warn("Socket emit failed (non-critical):", err.message);
      }
    }

    res.status(200).json({ reviewId: review._id, response });
  } catch (error) {
    res
      .status(500)
      .json({ message: "AI review failed.", error: error.message });
  }
};

/**
 * getHistory — GET /ai/history
 */
export const getHistory = async (req, res) => {
  try {
    const reviews = await Review.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .select("mode language code response shareId createdAt");
    res.status(200).json({ reviews });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to fetch history.", error: error.message });
  }
};

/**
 * shareReview — POST /ai/share/:reviewId
 */
export const shareReview = async (req, res) => {
  try {
    const review = await Review.findOne({
      _id: req.params.reviewId,
      userId: req.user._id,
    });
    if (!review) return res.status(404).json({ message: "Review not found." });

    if (!review.shareId) {
      review.shareId = uuidv4();
      await review.save();
    }

    res.status(200).json({ shareId: review.shareId });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to share review.", error: error.message });
  }
};

/**
 * getSharedReview — GET /ai/shared/:shareId (public)
 */
export const getSharedReview = async (req, res) => {
  try {
    const review = await Review.findOne({ shareId: req.params.shareId }).select(
      "code language mode response createdAt",
    );
    if (!review)
      return res.status(404).json({ message: "Shared review not found." });

    res.status(200).json({ review });
  } catch (error) {
    res
      .status(500)
      .json({
        message: "Failed to fetch shared review.",
        error: error.message,
      });
  }
};
