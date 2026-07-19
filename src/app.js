import express from "express";
import cors from "cors";
import session from 'express-session';
import passport from './config/passport.js';

import analysisRoutes from "./routes/analysis.routes.js";
import jobRoutes from "./routes/job.routes.js";
import authRoutes from "./routes/auth.routes.js";

import {
  redisEnabled,
  redisAvailable,
  redisHost,
  redisPort,
} from "./config/redis.js";

const app = express();

// 🔹 Middlewares
app.use(cors({
  origin: process.env.ALLOWED_ORIGIN || true,
  credentials: true
}));
app.options(/(.*)/, cors());
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-session-secret',
  resave: false,
  saveUninitialized: false,
}));
app.use(passport.initialize());
app.use(passport.session());

// 🔹 Routes
app.use("/api/auth", authRoutes);
app.use("/api/analyze", analysisRoutes);
app.use("/api/job", jobRoutes);

// 🔹 Root Route
app.get("/", (req, res) => {
  res.json({
    message: "GitHub Brain Backend Running 🚀",
    websocket: "ws://localhost:PORT/ws",
  });
});

// 🔹 Health Check
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    services: {
      redis: {
        enabled: redisEnabled,
        status: redisEnabled
          ? redisAvailable
            ? "connected"
            : "unavailable"
          : "disabled",
        host: redisHost,
        port: redisPort,
      },
      api: "running",
      websocket: "running",
    },
    timestamp: new Date(),
  });
});

// 🔴 Global Error Handler
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON' });
  }

  console.error("❌ Global Error:", err.message);
  res.status(500).json({
    error: err.message || "Internal Server Error",
  });
});

export default app;
