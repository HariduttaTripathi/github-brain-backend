import Analysis from "../models/analysis.model.js";
import { getAnalysisQueue } from "../queues/analysis.queue.js";

const formatAnalysisResponse = (analysis) => {
  if (!analysis) return null;

  return {
    analysisId: analysis._id,
    username: analysis.username,
    status: analysis.status || "pending",
    repository: {
      name: analysis.repositoryName,
      url: analysis.repositoryUrl,
    },
    repoCount: analysis.repoCount || 0,
    lastAnalyzed: analysis.lastAnalyzed,
    complexity: analysis.complexity || 0,
    technologies: analysis.technologies || [],
    languages: analysis.languages || {},
    skills: analysis.skills || [],
    graph: analysis.graph || { nodes: [], edges: [] },
    recommendations: analysis.recommendations || [],
    aiInsights: analysis.aiInsights || {},
    error: analysis.error || null,
  };
};

export const analyzeUser = async (req, res) => {
  const { username } = req.params;
  const userId = req.user._id;

  try {
    const force = req.query.force === "true";

    let existing = null;
    if (!force) {
      existing = await Analysis.findOne({ userId, username });
      if (existing) {
        return res.json({
          status: existing.status || "completed",
          analysisId: existing._id,
          message: "Existing analysis returned",
          data: formatAnalysisResponse(existing),
        });
      }
    }

    const analysis = await Analysis.findOneAndUpdate(
      { userId, username },
      {
        userId,
        username,
        status: 'processing',
        lastAnalyzed: new Date(),
      },
      { upsert: true, new: true }
    );

    const analysisQueue = getAnalysisQueue();

    const job = await analysisQueue.add("analyze-user", {
      userId: userId.toString(),
      username,
      analysisId: analysis._id.toString(),
    });

    res.json({
      status: "processing",
      jobId: job.id,
      analysisId: analysis._id,
      message: "Analysis started. Track using /api/job/:jobId",
    });
  } catch (error) {
    const status = error.message.includes("Redis queue is unavailable") ? 503 : 500;
    res.status(status).json({ error: error.message });
  }
};

export const getAnalysisById = async (req, res) => {
  const { analysisId } = req.params;
  const userId = req.user._id;

  try {
    const analysis = await Analysis.findOne({ _id: analysisId, userId });
    if (!analysis) {
      return res.status(404).json({ error: "Analysis not found" });
    }
    res.json({
      status: "success",
      analysisId: analysis._id,
      data: formatAnalysisResponse(analysis),
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
