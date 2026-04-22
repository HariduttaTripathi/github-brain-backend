import "dotenv/config";
console.log("GOOGLE_CLIENT_ID:", process.env.GOOGLE_CLIENT_ID);
import http from "http";
import app from "./src/app.js";
import { connectDB } from "./src/config/db.js";
import { initializeRedis } from "./src/config/redis.js";
import { initializeWebSocket } from "./src/services/websocket.js";
import { getAnalysisQueue } from "./src/queues/analysis.queue.js";

const start = async () => {
  await connectDB();
  await initializeRedis();

  const PORT = process.env.PORT || 5000;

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