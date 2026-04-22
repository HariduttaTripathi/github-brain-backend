import express from "express";
import { analyzeUser } from "../controllers/analysis.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import Analysis from "../models/analysis.model.js";

const router = express.Router();

router.post("/:username", authenticateToken, analyzeUser);

// Get user's analyses
router.get("/", authenticateToken, async (req, res) => {
  try {
    const analyses = await Analysis.find({ userId: req.user._id }).sort({ lastAnalyzed: -1 });
    res.json(analyses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
