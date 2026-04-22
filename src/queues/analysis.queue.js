import { Queue, QueueEvents } from "bullmq";
import { redisConnection, redisHost, redisPort } from "../config/redis.js";
import {
  emitJobProgress,
  emitJobComplete,
  emitJobFailed,
} from "../services/websocket.js";

// 🔴 Fallback when Redis is not available
class DisabledQueue {
  async add() {
    throw new Error(
      "Redis queue is unavailable. Start Redis or configure REDIS_HOST/REDIS_PORT."
    );
  }

  async getJob() {
    return null;
  }
}

let analysisQueue = null;
let queueEvents = null;

export const getAnalysisQueue = () => {
  if (analysisQueue) return analysisQueue;

  if (!redisConnection) {
    console.warn("⚠️ Redis not connected. Queue disabled.");
    return new DisabledQueue();
  }

  // ✅ Create Queue
  analysisQueue = new Queue("analysis-queue", {
    connection: redisConnection,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 5000,
      },
      removeOnComplete: 50,
      removeOnFail: 20,
    },
  });

  // 🔥 QueueEvents (FALLBACK ONLY)
  queueEvents = new QueueEvents("analysis-queue", {
    connection: {
      host: redisHost || "127.0.0.1",
      port: redisPort || 6379,
    },
  });

  queueEvents.on("waiting", ({ jobId }) => {
    console.log(`📋 Job ${jobId} waiting`);
  });

  // ⚠️ ONLY emit if worker WS is NOT connected
  queueEvents.on("progress", ({ jobId, data }) => {
    console.log(`📊 [Fallback] Job ${jobId} progress: ${data}`);

    // fallback emit (safe)
    emitJobProgress(jobId, data);
  });

  queueEvents.on("completed", async ({ jobId }) => {
    console.log(`✅ [Fallback] Job ${jobId} completed`);

    try {
      const job = await analysisQueue.getJob(jobId);
      const result = job?.returnvalue ?? null;

      emitJobComplete(jobId, result);
    } catch (err) {
      console.error("WS fallback complete error:", err.message);
    }
  });

  queueEvents.on("failed", ({ jobId, failedReason }) => {
    console.log(`💥 [Fallback] Job ${jobId} failed: ${failedReason}`);
    emitJobFailed(jobId, failedReason);
  });

  queueEvents.on("error", (err) => {
    console.error("QueueEvents error:", err.message);
  });

  console.log("✅ Analysis Queue initialized");
  console.log("🛟 QueueEvents fallback active");

  return analysisQueue;
};
