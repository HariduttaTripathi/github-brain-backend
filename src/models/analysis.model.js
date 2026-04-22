import mongoose from "mongoose";

const analysisSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  username: {
    type: String,
    required: true,
  },
  repoCount: {
    type: Number,
    default: 0,
  },
  skills: [String],
  graph: {
    nodes: [String],
    edges: [
      {
        from: String,
        to: String,
        weight: Number,
        type: String,
      },
    ],
  },
  recommendations: [String],
  aiInsights: {
    summary: { type: String, default: null },
    level: { type: String, default: null },
    confidence: { type: Number, default: null },
    careerTrack: { type: String, default: null },
    skillScore: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    skillGaps: [String],
    strengths: [String],
    projectsToBuild: [String],
    whatToLearnNext: [
      {
        topic: String,
        reason: String,
      },
    ],
    learningPath: [
      {
        topic: String,
        resource: String,
        url: String,
        project: String,
      },
    ],
  },
  lastAnalyzed: {
    type: Date,
    default: Date.now,
  },
});

export default mongoose.model("Analysis", analysisSchema);
