export const buildSkillGraph = (skills, skillScores = {}) => {
  const nodes = new Set();
  const edges = [];

  // Add all skills as nodes
  skills.forEach((skill) => nodes.add(skill));

  // Define relationships with base weights and semantic types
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
    if (skills.includes(from)) {
      nodes.add(to);

      // Refine weight using skillScore if available
      const score = skillScores[from];
      const weight = score
        ? parseFloat(((score / 100) * 0.5 + baseWeight * 0.5).toFixed(2))
        : baseWeight;

      edges.push({ from, to, weight, type });
    }
  });

  return {
    nodes: Array.from(nodes),
    edges,
  };
};