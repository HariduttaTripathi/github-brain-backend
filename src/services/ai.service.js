
import axios from "axios";

const aiServiceUrl = process.env.AI_SERVICE_URL || "http://localhost:8000/analyze";

// 🔥 Now accepts repoCount and skillScores
export const getAIInsights = async (skills, repoCount = 0, skillScores = {}) => {
  try {
    const res = await axios.post(aiServiceUrl, {
      skills,
      repoCount,   // 🔥 passed to Python
      skillScores, // 🔥 passed to Python
    });

    return res.data?.insights ?? null;
  } catch (err) {
    console.error(`AI error calling ${aiServiceUrl}:`, err.message);
    return null;
  }
};
