
import axios from "axios";

const aiServiceUrl = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000/analyze";

const deriveLevel = (skillScores) => {
  const values = Object.values(skillScores || {});
  if (!values.length) return "Junior";
  const avg = values.reduce((sum, value) => sum + Number(value || 0), 0) / values.length;
  if (avg >= 80) return "Senior";
  if (avg >= 55) return "Mid";
  return "Junior";
};

const buildLearningPath = (skills, level) => {
  const path = [];
  const hasFrontend = skills.some((name) => /react|angular|vue|frontend|html|css/i.test(name));
  const hasBackend = skills.some((name) => /node\.js|express|django|flask|backend|python/i.test(name));
  const hasCloud = skills.some((name) => /docker|kubernetes|aws|azure|gcp|devops/i.test(name));

  if (!hasFrontend) {
    path.push({
      topic: "Modern Frontend Architecture",
      resource: "React + Vite tutorial",
      url: "https://react.dev/learn",
      project: "Build a responsive web dashboard",
    });
  }

  if (!hasBackend) {
    path.push({
      topic: "Backend APIs and Databases",
      resource: "Node.js + Express guide",
      url: "https://expressjs.com/en/starter/basic-routing.html",
      project: "Create an authenticated REST API",
    });
  }

  if (!hasCloud) {
    path.push({
      topic: "Deployment and DevOps",
      resource: "Docker getting started",
      url: "https://docs.docker.com/get-started/",
      project: "Containerize an application and deploy it",
    });
  }

  if (!path.length) {
    path.push({
      topic: "Advanced system design",
      resource: "Designing scalable apps",
      url: "https://MartinFowler.com/articles/microservices.html",
      project: "Design a full-stack feature with CI/CD",
    });
  }

  return path.slice(0, 3);
};

const buildInsightFallback = (skills, repoCount, skillScores) => {
  const skillNames = skills.map((skill) => skill.name || skill).filter(Boolean);
  const topSkills = skillNames.slice(0, 3);
  const missingAreas = [];
  const normalized = skillNames.join(" ").toLowerCase();

  if (!/javascript|typescript|python|java|c#/i.test(normalized)) {
    missingAreas.push("Core programming language expertise");
  }
  if (!/node\.js|express|django|flask|backend/i.test(normalized)) {
    missingAreas.push("Backend or API development");
  }
  if (!/html|css|react|vue|angular|frontend/i.test(normalized)) {
    missingAreas.push("Modern frontend application experience");
  }
  if (!/docker|kubernetes|ci\/cd|aws|azure|gcp|devops/i.test(normalized)) {
    missingAreas.push("Deployment and cloud infrastructure knowledge");
  }

  return {
    summary: `This profile shows a strong focus on ${topSkills.join(", ")} with ${repoCount} repositories analyzed. The insights are based on detected skill strengths and common gaps for modern full-stack development.`, 
    level: deriveLevel(skillScores),
    confidence: 75,
    careerTrack: skillNames.some((name) => /react|frontend|css|html/i.test(name)) ? "Front-end Engineer" : "Full-stack Engineer",
    skillScore: skillScores || skillNames.reduce((acc, name) => ({ ...acc, [name]: 70 }), {}),
    skillGaps: missingAreas.length ? missingAreas.slice(0, 3) : ["Deepen architecture and deployment experience"],
    strengths: topSkills,
    projectsToBuild: [
      `Build a full-stack portfolio application using ${topSkills.join(", ")}`,
      "Create a production-ready web API with tests and documentation",
      "Deploy a project to a public cloud provider",
    ],
    whatToLearnNext: [
      {
        topic: "API Design",
        reason: "Modern applications need clean, maintainable backend services.",
      },
      {
        topic: "Testing & Deployment",
        reason: "Automated delivery and reliability are essential for production systems.",
      },
    ],
    learningPath: buildLearningPath(skillNames, deriveLevel(skillScores)),
  };
};

export const getAIInsights = async (skills, repoCount = 0, skillScores = {}) => {
  try {
    const res = await axios.post(aiServiceUrl, {
      skills,
      repoCount,
      skillScores,
    }, {
      timeout: 2000,
      validateStatus: () => true,
    });

    if (res.status >= 400) {
      throw new Error(`AI service returned ${res.status}`);
    }

    const insights = res.data?.insights;
    if (insights && typeof insights === "object") {
      return insights;
    }

    return buildInsightFallback(skills, repoCount, skillScores);
  } catch (err) {
    console.warn(`AI service unavailable (${aiServiceUrl}), using fallback insights.`, err.message);
    return buildInsightFallback(skills, repoCount, skillScores);
  }
};
