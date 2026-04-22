
export const generateRecommendations = (skills, skillScores = {}) => {
  const recommendations = new Set();

  // Rule-based recommendations
  if (skills.includes("JavaScript")) {
    recommendations.add("Learn Node.js");
    recommendations.add("Understand Async Programming");
  }

  if (skills.includes("Node.js")) {
    recommendations.add("Learn Express");
    recommendations.add("Learn MongoDB");
    recommendations.add("Explore REST API Design");
  }

  if (skills.includes("MongoDB")) {
    recommendations.add("Learn Indexing & Optimization");
    recommendations.add("Explore NoSQL Data Modeling");
  }

  if (skills.includes("React")) {
    recommendations.add("Learn Next.js");
    recommendations.add("Understand State Management");
  }

  if (skills.includes("Python")) {
    recommendations.add("Explore Django or Flask");
    recommendations.add("Learn Data Structures");
  }

  // 🔥 Fix 4: Filter out recommendations for skills already scored >= 60
  // e.g. don't recommend "Learn Node.js" if Node.js score is already 60+
  const skillNameMap = {
    "Learn Node.js": "Node.js",
    "Learn Express": "Express",
    "Learn MongoDB": "MongoDB",
    "Understand Async Programming": "JavaScript",
    "Explore REST API Design": "Node.js",
    "Learn Indexing & Optimization": "MongoDB",
    "Explore NoSQL Data Modeling": "MongoDB",
    "Learn Next.js": "React",
    "Understand State Management": "React",
    "Explore Django or Flask": "Python",
    "Learn Data Structures": "Python",
  };

  return Array.from(recommendations).filter((rec) => {
    const relatedSkill = skillNameMap[rec];
    if (!relatedSkill) return true; // keep if no mapping
    const score = skillScores[relatedSkill];
    return !score || score < 60; // filter out if already proficient
  });
};