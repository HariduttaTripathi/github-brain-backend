import express from "express";
import { analyzeUser, getAnalysisById } from "../controllers/analysis.controller.js";
import { authenticateToken } from "../middlewares/auth.middleware.js";
import Analysis from "../models/analysis.model.js";
import {
  buildDeveloperComparison,
  buildPersonalizedLearningRoadmap,
  buildCareerPathSuggestions,
} from "../services/insightExtensions.service.js";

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

router.get("/compare/:leftUsername/:rightUsername", authenticateToken, async (req, res) => {
  try {
    const { leftUsername, rightUsername } = req.params;
    const [leftAnalysis, rightAnalysis] = await Promise.all([
      Analysis.findOne({ userId: req.user._id, username: leftUsername.toLowerCase() }),
      Analysis.findOne({ userId: req.user._id, username: rightUsername.toLowerCase() }),
    ]);

    if (!leftAnalysis || !rightAnalysis) {
      return res.status(404).json({ error: "Both developers must have completed analyses" });
    }

    res.json({
      status: "success",
      data: buildDeveloperComparison(leftAnalysis, rightAnalysis),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/roadmap/:username", authenticateToken, async (req, res) => {
  try {
    const analysis = await Analysis.findOne({ userId: req.user._id, username: req.params.username.toLowerCase() });

    if (!analysis) {
      return res.status(404).json({ error: "Analysis not found" });
    }

    res.json({
      status: "success",
      data: buildPersonalizedLearningRoadmap(analysis),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get("/career-path/:username", authenticateToken, async (req, res) => {
  try {
    const analysis = await Analysis.findOne({ userId: req.user._id, username: req.params.username.toLowerCase() });

    if (!analysis) {
      return res.status(404).json({ error: "Analysis not found" });
    }

    res.json({
      status: "success",
      data: buildCareerPathSuggestions(analysis),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
