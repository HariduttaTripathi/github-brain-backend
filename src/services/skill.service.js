// export const extractSkills = (repos) => {
//   const skills = new Set();

//   repos.forEach((repo) => {
//     const lang = repo.language;

//     if (!lang) return;

//     // Basic mapping
//     if (lang === "JavaScript") {
//       skills.add("JavaScript");
//       skills.add("Node.js");
//     }

//     if (lang === "HTML" || lang === "CSS") {
//       skills.add("Frontend");
//     }

//     if (lang === "Python") {
//       skills.add("Python");
//     }
//   });

//   return Array.from(skills);
// };


export const extractSkills = (repos) => {
  const skillFrequency = {};

  repos.forEach((repo) => {
    const lang = repo.language;
    if (!lang) return;

    // Basic mapping — track frequency per skill
    if (lang === "JavaScript") {
      skillFrequency["JavaScript"] = (skillFrequency["JavaScript"] || 0) + 1;
      skillFrequency["Node.js"] = (skillFrequency["Node.js"] || 0) + 1;
    }
    if (lang === "HTML" || lang === "CSS") {
      skillFrequency["Frontend"] = (skillFrequency["Frontend"] || 0) + 1;
    }
    if (lang === "Python") {
      skillFrequency["Python"] = (skillFrequency["Python"] || 0) + 1;
    }
    if (lang === "TypeScript") {
      skillFrequency["TypeScript"] = (skillFrequency["TypeScript"] || 0) + 1;
    }
  });

  return Array.from(Object.keys(skillFrequency));
};

// 🔥 Hybrid scoring: repo frequency + skill depth weight
export const calculateSkillScores = (repos) => {
  const skillFrequency = {};
  const totalRepos = repos.length || 1;

  repos.forEach((repo) => {
    const lang = repo.language;
    if (!lang) return;

    if (lang === "JavaScript") {
      skillFrequency["JavaScript"] = (skillFrequency["JavaScript"] || 0) + 1;
      skillFrequency["Node.js"] = (skillFrequency["Node.js"] || 0) + 0.8;
    }
    if (lang === "HTML" || lang === "CSS") {
      skillFrequency["Frontend"] = (skillFrequency["Frontend"] || 0) + 1;
    }
    if (lang === "Python") {
      skillFrequency["Python"] = (skillFrequency["Python"] || 0) + 1;
    }
    if (lang === "TypeScript") {
      skillFrequency["TypeScript"] = (skillFrequency["TypeScript"] || 0) + 1;
    }
  });

  // Depth weights — how complex each skill typically is
  const depthWeight = {
    JavaScript: 1.0,
    "Node.js": 0.9,
    Python: 1.0,
    TypeScript: 1.1,
    Frontend: 0.8,
  };

  const scores = {};
  for (const [skill, freq] of Object.entries(skillFrequency)) {
    const freqScore = (freq / totalRepos) * 60;          // max 60 pts from frequency
    const depthScore = (depthWeight[skill] || 0.8) * 40; // max 40 pts from depth
    scores[skill] = Math.min(100, Math.round(freqScore + depthScore));
  }

  return scores;
};