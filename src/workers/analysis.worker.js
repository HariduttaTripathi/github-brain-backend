import dotenv from "dotenv";
dotenv.config();

import { Worker } from "bullmq";
import { initializeRedis, redisConnection } from "../config/redis.js";
import mongoose from "mongoose";

import Analysis from "../models/analysis.model.js";
import { getUserProfile, getUserRepos } from "../services/github.service.js";
import { extractSkills, calculateSkillScores } from "../services/skill.service.js"; // 🔥 import calculateSkillScores
import { buildSkillGraph } from "../services/graph.service.js";
import { generateRecommendations } from "../services/recommendation.service.js";
import { getAIInsights } from "../services/ai.service.js";

// ✅ MongoDB Connection
try {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("✅ Worker DB connected");
} catch (err) {
  console.error("❌ MongoDB connection failed:", err.message);
  process.exit(1);
}

let worker = null;

const redisReady = await initializeRedis();
if (!redisReady || !redisConnection) {
  console.warn("⚠️ Redis not available. Worker not started.");
  process.exit(0);
} else {
  worker = new Worker(
    "analysis-queue",
    async (job) => {
      const { username } = job.data;

      if (!username) throw new Error("Username is required");

      const normalizedUsername = username.toLowerCase();

      try {
        console.log(`🚀 Processing ${normalizedUsername}`);

        await job.updateProgress(10);

        // 🔹 1. Fetch GitHub Data
        const profile = await getUserProfile(normalizedUsername);
        const repos = await getUserRepos(normalizedUsername);

        if (!profile) throw new Error("GitHub user not found");

        await job.updateProgress(30);

        // 🔹 2. Process Data
        const skills = extractSkills(repos);

        // 🔥 Calculate hybrid skill scores before passing to AI
        const skillScores = calculateSkillScores(repos);

        // 🔥 Pass skillScores to graph so edges get weights
        const graph = buildSkillGraph(skills, skillScores);

        const recommendations = generateRecommendations(skills);

        await job.updateProgress(60);

        // 🔥 3. AI Insights — pass repoCount + skillScores for smarter analysis
        let aiInsights = null;
        try {
          aiInsights = await getAIInsights(skills, repos.length, skillScores);
        } catch (aiError) {
          console.warn("⚠️ AI failed:", aiError.message);
          aiInsights = null;
        }

        await job.updateProgress(80);

        // 🔹 4. Save to MongoDB
        const result = await Analysis.findOneAndUpdate(
          { username: normalizedUsername },
          {
            username: normalizedUsername,
            repoCount: repos.length,
            skills,
            graph,
            recommendations,
            aiInsights,
            lastAnalyzed: new Date(),
          },
          { upsert: true, new: true }
        );

        await job.updateProgress(100);

        console.log(`✅ Done: ${normalizedUsername}`);

        return result;
      } catch (error) {
        console.error(`❌ Error (${normalizedUsername}):`, error.message);
        throw error;
      }
    },
    {
      connection: redisConnection,
      concurrency: 5,
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 2000,
      },
      removeOnComplete: {
        age: 3600,
        count: 100,
      },
      removeOnFail: {
        age: 24 * 3600,
      },
    }
  );

  // 🔹 Events
  worker.on("completed", (job) => {
    console.log(`🎉 Completed: ${job.id}`);
  });

  worker.on("failed", (job, err) => {
    console.error(`💥 Failed: ${job?.id}`, err.message);
  });

  worker.on("error", (err) => {
    console.error("🚨 Worker error:", err.message);
  });

  worker.on("progress", (job, progress) => {
    console.log(`📊 ${job.id} Progress: ${progress}%`);
  });

  // 🔥 Graceful Shutdown
  const shutdown = async () => {
    console.log("🛑 Shutting down worker...");
    await worker.close();
    await mongoose.connection.close();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}
