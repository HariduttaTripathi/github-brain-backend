const normalizeSkillName = (lang) => {
  if (!lang) return null;
  const normalized = String(lang).trim();
  if (normalized === 'JS' || normalized === 'JavaScript') return 'JavaScript';
  if (normalized === 'TS' || normalized === 'TypeScript') return 'TypeScript';
  if (normalized === 'HTML' || normalized === 'CSS') return 'Frontend';
  if (normalized === 'Python') return 'Python';
  return normalized;
};

const categoryForSkill = (skill) => {
  if (['JavaScript', 'TypeScript', 'React', 'Frontend'].includes(skill)) return 'frontend';
  if (['Node.js', 'Express', 'Python', 'Django', 'Flask', 'Backend'].includes(skill)) return 'backend';
  if (['MongoDB', 'PostgreSQL', 'MySQL', 'NoSQL', 'Database'].includes(skill)) return 'database';
  if (['Docker', 'Kubernetes', 'CI/CD', 'DevOps'].includes(skill)) return 'devops';
  if (['AI', 'Machine Learning', 'Data Science'].includes(skill)) return 'ai';
  return 'other';
};

export const extractSkills = (repos) => {
  const skillScores = calculateSkillScores(repos);

  return Object.entries(skillScores).map(([name, score]) => ({
    name,
    score,
    category: categoryForSkill(name),
    technologies: [name],
  }));
};

export const extractTechnologies = (repos) => {
  const technologySet = new Set();

  repos.forEach((repo) => {
    if (repo.language) {
      technologySet.add(repo.language);
    }
    if (Array.isArray(repo.topics)) {
      repo.topics.forEach((topic) => technologySet.add(topic));
    }
  });

  return Array.from(technologySet).sort();
};

export const extractLanguages = (repos) => {
  const counts = {};
  const total = repos.length || 1;

  repos.forEach((repo) => {
    if (repo.language) {
      counts[repo.language] = (counts[repo.language] || 0) + 1;
    }
  });

  const distribution = {};
  Object.entries(counts).forEach(([lang, count]) => {
    distribution[lang] = Math.round((count / total) * 100);
  });

  return distribution;
};

export const calculateComplexity = (repos, skillScores = {}) => {
  const base = Math.min(5 + repos.length * 0.5, 10);
  const topSkill = Object.values(skillScores).length
    ? Math.max(...Object.values(skillScores))
    : 0;
  return Math.round(Math.min(10, base + topSkill / 50));
};

export const calculateSkillScores = (repos) => {
  const scoreMap = {};
  const totalRepos = repos.length || 1;

  repos.forEach((repo) => {
    const lang = normalizeSkillName(repo.language);
    if (!lang) return;

    if (lang === 'JavaScript') {
      scoreMap['JavaScript'] = (scoreMap['JavaScript'] || 0) + 1;
      scoreMap['Node.js'] = (scoreMap['Node.js'] || 0) + 0.8;
    }
    if (lang === 'TypeScript') {
      scoreMap['TypeScript'] = (scoreMap['TypeScript'] || 0) + 1;
      scoreMap['JavaScript'] = (scoreMap['JavaScript'] || 0) + 0.5;
    }
    if (lang === 'Frontend') {
      scoreMap['Frontend'] = (scoreMap['Frontend'] || 0) + 1;
    }
    if (lang === 'Python') {
      scoreMap['Python'] = (scoreMap['Python'] || 0) + 1;
    }
  });

  const depthWeight = {
    JavaScript: 1.0,
    'Node.js': 0.9,
    Python: 1.0,
    TypeScript: 1.1,
    Frontend: 0.8,
  };

  const scores = {};
  Object.entries(scoreMap).forEach(([skill, freq]) => {
    const freqScore = (freq / totalRepos) * 60;
    const depthScore = (depthWeight[skill] || 0.8) * 40;
    scores[skill] = Math.min(100, Math.round(freqScore + depthScore));
  });

  return scores;
};