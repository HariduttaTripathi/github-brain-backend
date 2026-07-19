import express from "express";
import { analyzeUser, getAnalysisById } from "../controllers/analysis.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import Analysis from "../models/analysis.model.js";

const router = express.Router();

router.post("/:username", authenticateToken, analyzeUser);
router.get("/:analysisId", authenticateToken, getAnalysisById);

// Get user's analyses
router.get("/", authenticateToken, async (req, res) => {
  try {
    const analyses = await Analysis.find({ userId: req.user._id }).sort({ lastAnalyzed: -1 });

    res.json({
      status: "success",
      count: analyses.length,
      data: analyses.map((analysis) => ({
        analysisId: analysis._id,
        username: analysis.username,
        status: analysis.status,
        repository: {
          name: analysis.repositoryName,
          url: analysis.repositoryUrl,
        },
        repoCount: analysis.repoCount,
        lastAnalyzed: analysis.lastAnalyzed,
      })),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
