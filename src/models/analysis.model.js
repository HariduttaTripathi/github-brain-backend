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
  repositoryName: {
    type: String,
    default: null,
  },
  repositoryUrl: {
    type: String,
    default: null,
  },
  repoCount: {
    type: Number,
    default: 0,
  },
  technologies: {
    type: [String],
    default: [],
  },
  languages: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  complexity: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending',
  },
  skills: [
    {
      name: String,
      score: Number,
      category: String,
      technologies: [String],
    },
  ],
  graph: {
    nodes: [
      {
        id: String,
        name: String,
        score: Number,
        category: String,
      },
    ],
    edges: [
      {
        source: String,
        target: String,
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
  error: {
    type: String,
    default: null,
  },
});

export default mongoose.model("Analysis", analysisSchema);
