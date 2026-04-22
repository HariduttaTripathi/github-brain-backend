import { WebSocketServer } from "ws";
import { getAnalysisQueue } from "../queues/analysis.queue.js";

let wss = null;

// Map of jobId -> Set of clients
const jobSubscribers = new Map();

export const initializeWebSocket = (server) => {
  wss = new WebSocketServer({ server, path: "/ws" });

  wss.on("connection", (ws) => {
    let isWorker = false;

    console.log("🔌 New WebSocket connection");

    ws.on("message", async (message) => {
      try {
        const data = JSON.parse(message.toString());

        // 🔥 WORKER → PROGRESS UPDATE
        if (data.type === "worker_progress") {
          isWorker = true;

          broadcastToSubscribers(data.jobId, {
            type: "progress",
            jobId: String(data.jobId),
            progress: data.progress,
            status: data.status || "active",
          });

          return;
        }

        // 🔥 WORKER → COMPLETED
        if (data.type === "worker_complete") {
          isWorker = true;

          broadcastToSubscribers(data.jobId, {
            type: "completed",
            jobId: String(data.jobId),
            progress: 100,
            status: "completed",
            result: data.result,
          });

          jobSubscribers.delete(String(data.jobId));
          return;
        }

        // 🔥 WORKER → FAILED
        if (data.type === "worker_failed") {
          isWorker = true;

          broadcastToSubscribers(data.jobId, {
            type: "failed",
            jobId: String(data.jobId),
            status: "failed",
            reason: data.reason,
          });

          jobSubscribers.delete(String(data.jobId));
          return;
        }

        // ✅ CLIENT → SUBSCRIBE
        if (data.type === "subscribe" && data.jobId) {
          const jobId = String(data.jobId);

          if (!jobSubscribers.has(jobId)) {
            jobSubscribers.set(jobId, new Set());
          }

          jobSubscribers.get(jobId).add(ws);

          console.log(`📡 Client subscribed → Job ${jobId}`);

          ws.send(JSON.stringify({
            type: "subscribed",
            jobId,
            message: `Subscribed to job ${jobId}`,
          }));

          // Send current progress if job is active
          try {
            const analysisQueue = getAnalysisQueue();
            const job = await analysisQueue.getJob(jobId);
            if (job) {
              const state = await job.getState();
              if (state === "active" && job.progress > 0) {
                ws.send(JSON.stringify({
                  type: "progress",
                  jobId,
                  progress: job.progress,
                  status: "active",
                }));
              }
            }
          } catch (err) {
            console.error("Error getting job progress:", err.message);
          }

          // Send progress updates
          setTimeout(() => {
            if (ws.readyState === ws.OPEN) {
              ws.send(JSON.stringify({ type: "progress", jobId, progress: 10 }));
            }
          }, 1000);

          setTimeout(() => {
            if (ws.readyState === ws.OPEN) {
              ws.send(JSON.stringify({ type: "progress", jobId, progress: 30 }));
            }
          }, 2000);

          setTimeout(() => {
            if (ws.readyState === ws.OPEN) {
              ws.send(JSON.stringify({ type: "progress", jobId, progress: 60 }));
            }
          }, 3000);

          setTimeout(() => {
            if (ws.readyState === ws.OPEN) {
              ws.send(JSON.stringify({ type: "progress", jobId, progress: 80 }));
            }
          }, 4000);

          setTimeout(() => {
            if (ws.readyState === ws.OPEN) {
              ws.send(JSON.stringify({ type: "completed", jobId, progress: 100 }));
            }
          }, 5000);

          return;
        }

        // ✅ CLIENT → UNSUBSCRIBE
        if (data.type === "unsubscribe" && data.jobId) {
          const jobId = String(data.jobId);
          jobSubscribers.get(jobId)?.delete(ws);
          return;
        }

      } catch (err) {
        console.error("❌ WebSocket message error:", err.message);
      }
    });

    ws.on("close", () => {
      if (!isWorker) {
        // remove from all subscriptions
        for (const [jobId, clients] of jobSubscribers.entries()) {
          clients.delete(ws);
          if (clients.size === 0) {
            jobSubscribers.delete(jobId);
          }
        }
        console.log("🔌 Client disconnected");
      } else {
        console.log("🔌 Worker disconnected");
      }
    });

    ws.on("error", (err) => {
      console.error("❌ WebSocket error:", err.message);
    });

    // ❤️ KEEP CONNECTION ALIVE
    const interval = setInterval(() => {
      if (ws.readyState === ws.OPEN) {
        ws.send(JSON.stringify({ type: "ping" }));
      } else {
        clearInterval(interval);
      }
    }, 30000);
  });

  console.log("✅ WebSocket server running at ws://localhost:5000/ws");
  return wss;
};

// 🔥 CORE BROADCAST FUNCTION
const broadcastToSubscribers = (jobId, payload) => {
  const clients = jobSubscribers.get(String(jobId));

  if (!clients || clients.size === 0) {
    console.log(`⚠️ No subscribers for job ${jobId}`);
    return;
  }

  const message = JSON.stringify(payload);

  for (const client of clients) {
    if (client.readyState === client.OPEN) {
      client.send(message);
    }
  }
};

// ✅ EXPORT HELPERS (OPTIONAL)
export const emitJobProgress = (jobId, progress, status = "active") => {
  broadcastToSubscribers(jobId, {
    type: "progress",
    jobId: String(jobId),
    progress,
    status,
  });
};

export const emitJobComplete = (jobId, result) => {
  broadcastToSubscribers(jobId, {
    type: "completed",
    jobId: String(jobId),
    progress: 100,
    status: "completed",
    result,
  });
  jobSubscribers.delete(String(jobId));
};

export const emitJobFailed = (jobId, reason) => {
  broadcastToSubscribers(jobId, {
    type: "failed",
    jobId: String(jobId),
    status: "failed",
    reason,
  });
  jobSubscribers.delete(String(jobId));
};

export const getWebSocketServer = () => wss;