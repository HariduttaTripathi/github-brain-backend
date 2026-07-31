import test from 'node:test';
import assert from 'node:assert/strict';

import {
  buildDeveloperComparison,
  buildPersonalizedLearningRoadmap,
  buildCareerPathSuggestions,
} from '../src/services/insightExtensions.service.js';

test('buildDeveloperComparison highlights shared and unique skills', () => {
  const left = {
    username: 'alice',
    skills: [
      { name: 'React', score: 85 },
      { name: 'Node.js', score: 60 },
    ],
    aiInsights: { skillScore: { React: 85, 'Node.js': 60 } },
  };

  const right = {
    username: 'bob',
    skills: [
      { name: 'React', score: 70 },
      { name: 'Python', score: 82 },
    ],
    aiInsights: { skillScore: { React: 70, Python: 82 } },
  };

  const comparison = buildDeveloperComparison(left, right);

  assert.equal(comparison.overallWinner, 'right');
  assert.deepEqual(comparison.sharedSkills, ['React']);
  assert.deepEqual(comparison.uniqueToLeft, ['Node.js']);
  assert.deepEqual(comparison.uniqueToRight, ['Python']);
});

test('buildPersonalizedLearningRoadmap uses skill gaps to create steps', () => {
  const analysis = {
    skills: [{ name: 'React', score: 80 }, { name: 'Node.js', score: 65 }],
    aiInsights: {
      skillGaps: ['Backend or API development', 'Deployment and cloud infrastructure knowledge'],
      learningPath: [
        {
          topic: 'Modern Frontend Architecture',
          resource: 'React + Vite tutorial',
          url: 'https://react.dev/learn',
        },
      ],
    },
  };

  const roadmap = buildPersonalizedLearningRoadmap(analysis);

  assert.ok(roadmap.length >= 2);
  assert.ok(roadmap.some((step) => step.topic.includes('Backend')));
  assert.ok(roadmap.some((step) => step.topic.includes('Deployment')));
});

test('buildCareerPathSuggestions returns role options based on skills', () => {
  const analysis = {
    skills: [{ name: 'React', score: 88 }, { name: 'Node.js', score: 72 }, { name: 'Docker', score: 69 }],
    aiInsights: { careerTrack: 'Full-stack Engineer' },
  };

  const suggestions = buildCareerPathSuggestions(analysis);

  assert.ok(suggestions.some((role) => role.role === 'Full-Stack Engineer'));
  assert.ok(suggestions.some((role) => role.role === 'Frontend Engineer'));
});
