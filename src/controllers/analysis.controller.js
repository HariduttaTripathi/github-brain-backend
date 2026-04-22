import Analysis from "../models/analysis.model.js";
import { getAnalysisQueue } from "../queues/analysis.queue.js";

export const analyzeUser = async (req, res) => {
  const { username } = req.params;
  const userId = req.user._id;

  try {
    // 🔥 optional: allow force re-analysis
    const force = req.query.force === "true";

    // 🔹 Check if already exists (and not forcing)
    if (!force) {
      const existing = await Analysis.findOne({ userId, username });

      if (existing) {
        return res.json({
          status: "completed",
          data: existing,
        });
      }
    }

    // 🔹 Add job to queue
    const analysisQueue = getAnalysisQueue();

    const job = await analysisQueue.add("analyze-user", {
      userId: userId.toString(),
      username,
    });

    // 🔥 return jobId for tracking
    res.json({
      status: "processing",
      jobId: job.id,
      message: "Analysis started. Track using /api/job/:jobId",
    });

  } catch (error) {
    const status = error.message.includes("Redis queue is unavailable") ? 503 : 500;

    res.status(status).json({
      error: error.message,
    });
  }
};
