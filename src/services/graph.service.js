export const buildSkillGraph = (skills, skillScores = {}) => {
  const normalizedSkills = (Array.isArray(skills) ? skills : []).map((skill) => {
    if (typeof skill === 'string') {
      return {
        name: skill,
        score: skillScores[skill] ?? 0,
        category: 'other',
      };
    }

    return {
      name: skill?.name || skill?.id || 'unknown',
      score: skill?.score ?? skillScores[skill?.name] ?? 0,
      category: skill?.category || 'other',
    };
  });

  const nodes = normalizedSkills.map((skill) => ({
    id: skill.name,
    name: skill.name,
    score: skill.score,
    category: skill.category,
  }));

  const edges = [];
  const skillNames = new Set(normalizedSkills.map((skill) => skill.name));

  const relations = [
    ["JavaScript", "Node.js",     0.9,  "runtime_for"],
    ["Node.js",    "Backend",     0.8,  "enables"],
    ["React",      "Frontend",    0.9,  "enables"],
    ["MongoDB",    "NoSQL",       0.8,  "instance_of"],
    ["Express",    "Backend",     0.85, "framework_for"],
    ["Python",     "Backend",     0.75, "runtime_for"],
    ["TypeScript", "JavaScript",  0.9,  "superset_of"],
  ];

  relations.forEach(([from, to, baseWeight, type]) => {
    if (skillNames.has(from)) {
      const score = skillScores[from] || 0;
      const weight = score
        ? parseFloat(((score / 100) * 0.5 + baseWeight * 0.5).toFixed(2))
        : baseWeight;

      edges.push({ source: from, target: to, from, to, weight, type });
    }
  });

  return {
    nodes,
    edges,
    links: edges,
    nodeDetails: normalizedSkills,
  };
};