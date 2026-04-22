import { getAnalysisQueue } from "../queues/analysis.queue.js";

export const getJobStatus = async (req, res) => {
  try {
    const { jobId } = req.params;
    const analysisQueue = getAnalysisQueue();

    const job = await analysisQueue.getJob(jobId);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    const state = await job.getState();

    res.json({
      jobId,
      status: state, // waiting | active | completed | failed
      progress: job.progress || 0,
      result: job.returnvalue || null,
      failedReason: job.failedReason || null,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};