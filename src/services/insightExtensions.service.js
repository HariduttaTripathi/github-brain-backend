const toSkillMap = (skills = []) => {
  const result = {};

  skills.forEach((skill) => {
    const name = typeof skill === 'string' ? skill : skill?.name;
    if (!name) return;
    result[name] = typeof skill === 'string' ? 50 : Number(skill?.score || 0);
  });

  return result;
};

export const buildDeveloperComparison = (leftAnalysis, rightAnalysis) => {
  const leftSkills = toSkillMap(leftAnalysis?.skills || []);
  const rightSkills = toSkillMap(rightAnalysis?.skills || []);

  const sharedSkills = Object.keys(leftSkills).filter((skill) => skill in rightSkills);
  const uniqueToLeft = Object.keys(leftSkills).filter((skill) => !(skill in rightSkills));
  const uniqueToRight = Object.keys(rightSkills).filter((skill) => !(skill in leftSkills));

  const leftScore = Object.values(leftSkills).reduce((sum, value) => sum + value, 0);
  const rightScore = Object.values(rightSkills).reduce((sum, value) => sum + value, 0);

  return {
    leftUsername: leftAnalysis?.username || 'left',
    rightUsername: rightAnalysis?.username || 'right',
    sharedSkills,
    uniqueToLeft,
    uniqueToRight,
    overallWinner: leftScore >= rightScore ? 'left' : 'right',
    summary: `${leftAnalysis?.username || 'left'} and ${rightAnalysis?.username || 'right'} share ${sharedSkills.length} skills and each bring ${Math.max(uniqueToLeft.length, uniqueToRight.length)} distinct strengths to the table.`,
  };
};

export const buildPersonalizedLearningRoadmap = (analysis) => {
  const skillGaps = analysis?.aiInsights?.skillGaps || [];
  const existingPath = analysis?.aiInsights?.learningPath || [];
  const skills = (analysis?.skills || []).map((skill) => skill?.name).filter(Boolean);

  const roadmap = [];

  if (skillGaps.includes('Backend or API development')) {
    roadmap.push({
      topic: 'Backend APIs and Databases',
      reason: 'Strengthen server-side architecture and data modeling.',
      priority: 'high',
    });
  }

  if (skillGaps.includes('Deployment and cloud infrastructure knowledge')) {
    roadmap.push({
      topic: 'Deployment and DevOps',
      reason: 'Improve release automation and cloud readiness.',
      priority: 'high',
    });
  }

  if (skills.includes('React') || skills.includes('Frontend')) {
    roadmap.push({
      topic: 'Frontend Performance and Testing',
      reason: 'Build deeper confidence in user-facing quality and delivery.',
      priority: 'medium',
    });
  }

  if (existingPath.length) {
    existingPath.slice(0, 2).forEach((item) => {
      roadmap.push({
        topic: item.topic,
        reason: item.resource || 'Continue building practical experience around this topic.',
        priority: 'medium',
        resourceUrl: item.url || null,
      });
    });
  }

  return roadmap.slice(0, 5);
};

const normalizeCareerTrack = (value) => {
  if (!value) return null;
  return value
    .replace(/\b(and|of|the)\b/gi, (match) => match.toLowerCase())
    .split(/\s+/)
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (['and', 'of', 'the'].includes(lower)) return lower;
      if (index === 0 || /^(?:[A-Z]{2,}|[A-Z])$/.test(word)) return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
};

export const buildCareerPathSuggestions = (analysis) => {
  const skillNames = (analysis?.skills || []).map((skill) => skill?.name).filter(Boolean);
  const normalized = skillNames.join(' ').toLowerCase();

  const roles = [];

  if (normalized.includes('react') || normalized.includes('frontend')) {
    roles.push({ role: 'Frontend Engineer', match: 0.9, reason: 'Strong frontend signal from your detected skill set.' });
  }

  if (normalized.includes('node') || normalized.includes('express') || normalized.includes('backend')) {
    roles.push({ role: 'Backend Engineer', match: 0.84, reason: 'Your profile shows solid server-side development capability.' });
  }

  if ((normalized.includes('react') || normalized.includes('frontend')) && (normalized.includes('node') || normalized.includes('express') || normalized.includes('backend'))) {
    roles.push({ role: 'Full-Stack Engineer', match: 0.91, reason: 'Your profile blends strong frontend and backend signals, which is ideal for full-stack work.' });
  }

  if (normalized.includes('docker') || normalized.includes('kubernetes') || normalized.includes('aws') || normalized.includes('azure')) {
    roles.push({ role: 'DevOps Engineer', match: 0.8, reason: 'Cloud and deployment experience points to operations-focused growth.' });
  }

  if (analysis?.aiInsights?.careerTrack) {
    const normalizedTrack = normalizeCareerTrack(analysis.aiInsights.careerTrack);
    roles.unshift({ role: normalizedTrack || analysis.aiInsights.careerTrack, match: 0.88, reason: 'This matches your current AI-derived career profile.' });
  }

  return roles.slice(0, 4);
};
