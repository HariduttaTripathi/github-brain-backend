import "dotenv/config";
console.log("GOOGLE_CLIENT_ID:", process.env.GOOGLE_CLIENT_ID);
import http from "http";
import app from "./src/app.js";
import { connectDB } from "./src/config/db.js";
import { initializeRedis } from "./src/config/redis.js";
import { initializeWebSocket } from "./src/services/websocket.js";
import { getAnalysisQueue } from "./src/queues/analysis.queue.js";

const getAvailablePort = (preferredPort) => new Promise((resolve, reject) => {
  const server = http.createServer();
  server.once("error", (error) => {
    if (error.code === "EADDRINUSE") {
      resolve(getAvailablePort(preferredPort + 1));
    } else {
      reject(error);
    }
  });
  server.once("listening", () => {
    const { port } = server.address();
    server.close(() => resolve(port));
  });
  server.listen(preferredPort);
});

const start = async () => {
  const dbReady = await connectDB();
  await initializeRedis();

  if (!dbReady) {
    console.warn("⚠️ Continuing without MongoDB. API routes that require persistence will be unavailable until a database is configured.");
  }

  const preferredPort = Number(process.env.PORT || 5000);
  const PORT = await getAvailablePort(preferredPort);

  // 🔥 Create HTTP server manually so WebSocket can share it
  const server = http.createServer(app);

  // 🔥 Initialize WebSocket server on the same port
  initializeWebSocket(server);

  // 🔥 Initialize queue + QueueEvents (starts listening for job events)
  getAnalysisQueue();

  server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`🔌 WebSocket ready at ws://localhost:${PORT}/ws`);
  });
};

start().catch((error) => {
  console.error(error);
  process.exit(1);
});