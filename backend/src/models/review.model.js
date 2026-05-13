// src/models/review.model.js
import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    code: {
      type: String,
      required: true,
    },
    language: {
      type: String,
      required: true,
      enum: [
        "javascript",
        "python",
        "java",
        "cpp",
        "typescript",
        "go",
        "rust",
      ],
      default: "javascript",
    },
    mode: {
      type: String,
      required: true,
      enum: ["review", "explain", "fix", "convert"],
      default: "review",
    },
    convertTo: {
      type: String, // Only used when mode = "convert"
      default: null,
    },
    response: {
      type: String,
      required: true,
    },
    shareId: {
      type: String,
      unique: true,
      sparse: true, // allows multiple null values
      default: null, // null means not shared yet
    },
  },
  { timestamps: true }
);

const Review = mongoose.model("Review", reviewSchema);

export default Review;