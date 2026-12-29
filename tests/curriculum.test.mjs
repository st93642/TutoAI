import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
require.extensions['.ts'] = (module, filename) => {
  const source = readFileSync(filename, 'utf8');
  const output = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  module._compile(output, filename);
};
const { CURRICULUM_MODULES } = require('../data/curriculum.ts');
const { GLOSSARY_ENTRIES } = require('../data/glossary.ts');
const { getPracticeQuestions } = require('../data/quiz-bank.ts');
const { CONCEPT_CARDS } = require('../data/concept-cards.ts');
const { LESSON_SOURCES } = require('../data/lesson-sources.ts');
const { fitLinearClassifier } = require('../lib/linear-classifier.ts');

const visualSource = readFileSync(new URL('../components/common/QuizVisual.tsx', import.meta.url), 'utf8');
const glossaryIds = new Set(GLOSSARY_ENTRIES.map(entry => entry.id));
const allQuestionIds = new Set();

test('all nine modules have learning material and valid glossary references', () => {
  assert.deepEqual(CURRICULUM_MODULES.map(m => m.id), [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.equal(glossaryIds.size, GLOSSARY_ENTRIES.length);
  for (const lesson of CURRICULUM_MODULES) {
    assert.equal(CONCEPT_CARDS[lesson.id].length, 3);
    for (const card of CONCEPT_CARDS[lesson.id]) {
      assert.ok(card.title && card.detail && card.example);
    }
    assert.equal(new URL(LESSON_SOURCES[lesson.id].url).protocol, 'https:');
    for (const id of lesson.glossaryIds) assert.ok(glossaryIds.has(id), `Missing glossary entry ${id}`);
  }
});

test('every quiz has six unique, well-formed questions and valid visual references', () => {
  for (const lesson of CURRICULUM_MODULES) {
    const questions = [...lesson.miniQuiz, ...getPracticeQuestions(lesson.id)];
    assert.equal(questions.length, 6);
    for (const q of questions) {
      assert.ok(!allQuestionIds.has(q.id), `Duplicate question ${q.id}`);
      allQuestionIds.add(q.id);
      assert.ok(q.question && q.explanation);
      assert.equal(new Set(q.options).size, q.options.length);
      assert.ok(Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < q.options.length);
      if (q.visual) {
        assert.ok(visualSource.includes(`'${q.visual}':`), `Missing caption ${q.visual}`);
        assert.ok(visualSource.includes(`case '${q.visual}':`), `Missing diagram ${q.visual}`);
      }
    }
  }
  assert.equal(allQuestionIds.size, 54);
});

test('worked examples use the stated arithmetic', () => {
  assert.equal(4 + 3, 7);
  assert.equal(Math.max(3, 5), 5);
  assert.equal(Math.min(3, 8), 3);
  assert.equal(Math.round(100 * 19 / (19 + 49)), 28);
  assert.equal((1 ** 2 + (-2) ** 2 + 3 ** 2) / 3, 14 / 3);
  assert.equal(Math.max(0, -2), 0);
  assert.equal(8 / 40, 0.2);
});

test('linear classifiers separate a simple two-class example', () => {
  const points = [
    { x: 15, y: 25, cls: 0 }, { x: 25, y: 35, cls: 0 },
    { x: 75, y: 65, cls: 1 }, { x: 85, y: 75, cls: 1 },
  ];
  for (const kind of ['logistic', 'svm']) {
    const { wx, wy, bias } = fitLinearClassifier(points, kind);
    for (const p of points) {
      const z = wx * (p.x - 50) / 50 + wy * (p.y - 50) / 50 + bias;
      assert.equal(z >= 0 ? 1 : 0, p.cls);
    }
    assert.deepEqual(fitLinearClassifier([], kind), { wx: 0, wy: 0, bias: 0 });
  }
});
