// src/app.js
import express from "express";
import cors from "cors";

import aiRoutes from "./routes/ai.routes.js";
import authRoutes from "./routes/auth.routes.js";
import executionRoutes from "./routes/execution.routes.js";
import analyticsRoutes from "./routes/analytics.routes.js";

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/auth", authRoutes);
app.use("/ai", aiRoutes);

app.use("/execute",   executionRoutes);
app.use("/analytics", analyticsRoutes);
// Health check
app.get("/", (req, res) => {
  res.json({
    status: "OK",
    message: "AI Code Reviewer API is running",
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

// Global error handler
app.use((err, req, res) => {
  console.error(err.stack);

  res.status(500).json({
    message: "Something went wrong.",
    error: err.message,
  });
});

export default app;