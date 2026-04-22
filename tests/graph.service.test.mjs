import { buildSkillGraph } from '../src/services/graph.service.js';
import { test, describe } from 'node:test';
import assert from 'node:assert';

describe('buildSkillGraph', () => {
  test('should build graph with basic skills', () => {
    const skills = ['JavaScript', 'Node.js'];
    const result = buildSkillGraph(skills);

    assert(result.nodes.includes('JavaScript'));
    assert(result.nodes.includes('Node.js'));
    assert(result.nodes.includes('Backend')); // Should be added from relations

    const jsToNodeEdge = result.edges.find(edge =>
      edge.from === 'JavaScript' && edge.to === 'Node.js'
    );
    assert(jsToNodeEdge);
    assert.strictEqual(jsToNodeEdge.weight, 0.9);
    assert.strictEqual(jsToNodeEdge.type, 'runtime_for');

    const nodeToBackendEdge = result.edges.find(edge =>
      edge.from === 'Node.js' && edge.to === 'Backend'
    );
    assert(nodeToBackendEdge);
    assert.strictEqual(nodeToBackendEdge.weight, 0.8);
    assert.strictEqual(nodeToBackendEdge.type, 'enables');
  });

  test('should handle empty skills array', () => {
    const result = buildSkillGraph([]);

    assert.deepStrictEqual(result.nodes, []);
    assert.deepStrictEqual(result.edges, []);
  });

  test('should adjust weights based on skill scores', () => {
    const skills = ['JavaScript'];
    const skillScores = { 'JavaScript': 80 };
    const result = buildSkillGraph(skills, skillScores);

    const jsToNodeEdge = result.edges.find(edge =>
      edge.from === 'JavaScript' && edge.to === 'Node.js'
    );

    assert(jsToNodeEdge);
    // Weight should be adjusted: (80/100 * 0.5) + (0.9 * 0.5) = 0.4 + 0.45 = 0.85
    assert.strictEqual(jsToNodeEdge.weight, 0.85);
  });

  test('should not add edges for skills not in input', () => {
    const skills = ['Python'];
    const result = buildSkillGraph(skills);

    // Should not include JavaScript -> Node.js edge
    const jsEdge = result.edges.find(edge => edge.from === 'JavaScript');
    assert(!jsEdge);

    // Should include Python -> Backend edge
    const pythonEdge = result.edges.find(edge =>
      edge.from === 'Python' && edge.to === 'Backend'
    );
    assert(pythonEdge);
  });

  test('should handle skills with no defined relations', () => {
    const skills = ['UnknownSkill'];
    const result = buildSkillGraph(skills);

    assert.deepStrictEqual(result.nodes, ['UnknownSkill']);
    assert.deepStrictEqual(result.edges, []);
  });
});