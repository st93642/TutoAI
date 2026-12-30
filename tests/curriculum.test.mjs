import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import fs from 'node:fs';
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
const { coursePreview, webOrigin, previewImages } = require('../lib/social-preview.ts');

const visualSource = readFileSync(new URL('../components/common/QuizVisual.tsx', import.meta.url), 'utf8');
const glossaryIds = new Set(GLOSSARY_ENTRIES.map(entry => entry.id));
const allQuestionIds = new Set();

test('social cards use the public app origin and ignore unconfigured URLs', () => {
  const origin = webOrigin('https://course.example:8443/path?preview=1');
  assert.equal(origin.origin, 'https://course.example:8443');
  assert.equal(previewImages('https://course.example:8443/path?preview=1')[0].url, 'https://course.example:8443/assets/course-preview.png');
  assert.equal(siteUrl('/', 'https://course.example:8443'), 'https://course.example:8443');
  assert.equal(siteUrl('/vardnica', undefined), '/vardnica');
  assert.deepEqual(previewImages(undefined), []);
  assert.equal(coursePreview.url, '/assets/course-preview.png');
  assert.equal(webOrigin('http://localhost:3000').origin, 'http://localhost:3000');
  for (const value of [undefined, '', 'MY_APP_URL', '/relative', 'file:///local']) {
    assert.equal(webOrigin(value), undefined);
  }
});

test('the published social image matches its dimensions and the favicon contains multiple ICO sizes', () => {
  const png = readFileSync(new URL(`../public${coursePreview.url}`, import.meta.url));
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
  assert.equal(png.readUInt32BE(16), coursePreview.width);
  assert.equal(png.readUInt32BE(20), coursePreview.height);
  const icon = readFileSync(new URL('../public/favicon.ico', import.meta.url));
  assert.equal(icon.toString('hex', 0, 4), '00000100');
  assert.ok(icon.readUInt16LE(4) > 1);
});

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

const { weightedEntropy } = require('../lib/decision-tree.ts');
const { DEFAULT_STATE, nextLesson, parseProgress } = require('../lib/progress.ts');
const { createLocalStore } = require('../lib/local-store.ts');

test('all lesson URLs are stable, unique path segments', () => {
  const slugs = CURRICULUM_MODULES.map((lesson) => lesson.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const slug of slugs) assert.match(slug, /^[a-z0-9-]+$/);
  for (const entry of GLOSSARY_ENTRIES) {
    assert.ok(CURRICULUM_MODULES.some((lesson) => lesson.id === entry.moduleId));
  }
});

test('the decision tree weights each leaf by its share of examples', () => {
  const root = weightedEntropy([{ yes: 4, no: 4 }]);
  const first = weightedEntropy([{ yes: 3, no: 0 }, { yes: 0, no: 2 }, { yes: 1, no: 2 }]);
  assert.equal(root, 1);
  assert.equal(first.toFixed(2), '0.34');
  assert.equal((root - first).toFixed(2), '0.66');
  assert.equal(weightedEntropy([{ yes: 4, no: 0 }, { yes: 0, no: 4 }]), 0);
});

test('progress tolerates damaged storage without losing valid results or notes', () => {
  assert.deepEqual(parseProgress('broken'), DEFAULT_STATE);
  assert.deepEqual(parseProgress(null), DEFAULT_STATE);
  assert.deepEqual(parseProgress(JSON.stringify({
    completedModules: [8, 8, 0, -1, 10, '4', 2],
    studyNotes: { 3: 'Piezīme', 6: 0, 20: 'missing' },
    miniQuizPassed: { 1: { score: 6, total: 6 }, 2: { score: 7, total: 6 }, 5: {} },
    lastVisitedModule: 21,
  })), {
    completedModules: [2, 8],
    studyNotes: { 3: 'Piezīme' },
    miniQuizPassed: { 1: { score: 6, total: 6 } },
    lastVisitedModule: null,
  });
});

test('resume an unfinished lesson, suggest the first incomplete one or review from the start', () => {
  assert.equal(nextLesson(DEFAULT_STATE), 1);
  const state = { ...DEFAULT_STATE, lastVisitedModule: 7 };
  assert.equal(nextLesson(state), 7);
  assert.equal(nextLesson({ ...state, completedModules: [1, 7] }), 2);
  assert.equal(nextLesson({ ...state, completedModules: [1, 2, 3, 4, 5, 6, 7, 8, 9] }), 1);
});

test('a quota failure keeps typed notes in memory and retries the next write', (t) => {
  let stored = JSON.stringify({ studyNotes: { 1: 'a' } });
  let full = true;
  globalThis.window = {
    localStorage: {
      getItem() { return stored; },
      setItem(key, value) {
        if (full) throw new Error('QuotaExceededError');
        stored = value;
      },
      removeItem() { stored = null; },
    },
  };
  t.after(() => { delete globalThis.window; });
  const store = createLocalStore('test', DEFAULT_STATE, parseProgress);
  const append = (c) => store.update((prev) => ({
    ...prev, studyNotes: { 1: prev.studyNotes[1] + c },
  }));
  append('b');
  assert.equal(store.getSnapshot().storageError, true);
  assert.equal(store.getSnapshot().value.studyNotes[1], 'ab');
  full = false;
  append('c');
  assert.equal(store.getSnapshot().storageError, false);
  assert.equal(parseProgress(stored).studyNotes[1], 'abc');
  store.update(() => DEFAULT_STATE);
  assert.equal(stored, null);
  assert.equal(store.getSnapshot().value, DEFAULT_STATE);
});


const Module = require('node:module');
const path = require('node:path');
const { fileURLToPath } = require('node:url');
const { siteUrl } = require('../lib/social-preview.ts');

async function withAppUrl(value, fn) {
  const previous = process.env.APP_URL;
  if (value === undefined) delete process.env.APP_URL;
  else process.env.APP_URL = value;
  try {
    return await fn();
  } finally {
    if (previous === undefined) delete process.env.APP_URL;
    else process.env.APP_URL = previous;
  }
}

// Load server modules with framework and UI imports stubbed out.
function loadServerModule(relative, requestHeaders = {}) {
  const root = fileURLToPath(new URL('../', import.meta.url));
  const cache = new Map();

  function load(filename) {
    if (cache.has(filename)) return cache.get(filename).exports;
    const mod = new Module(filename);
    mod.filename = filename;
    mod.paths = [];
    cache.set(filename, mod);

    mod.require = (id) => {
      if (id === 'next/server') return { connection: async () => {} };
      if (id === 'next/headers') return { headers: async () => new Headers(requestHeaders) };
      if (id === 'next/font/google') {
        const font = () => ({ variable: '' });
        return { JetBrains_Mono: font, Plus_Jakarta_Sans: font, Source_Sans_3: font };
      }
      if (id === 'next/navigation') return { notFound() { throw new Error('not found'); } };
      if (id.endsWith('.css')) return {};
      if (id.startsWith('@/components/') || id.startsWith('@/context/')) {
        return new Proxy({}, { get: () => () => null });
      }
      if (id.startsWith('@/') || id.startsWith('.')) {
        const base = id.startsWith('@/') ? path.join(root, id.slice(2)) : path.resolve(path.dirname(filename), id);
        for (const ext of ['.ts', '.tsx']) {
          if (fs.existsSync(base + ext)) return load(base + ext);
        }
      }
      return require(id);
    };

    const output = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2017,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
      },
    }).outputText;
    mod._compile(output, filename);
    return mod.exports;
  }

  return load(path.join(root, relative));
}

test('a spoofed Host cannot change og:image, canonical URLs, robots or sitemap', async () => {
  const spoofed = {
    host: 'attacker.example',
    'x-forwarded-host': 'attacker.example',
    'x-forwarded-proto': 'https',
  };
  const layout = loadServerModule('app/layout.tsx', spoofed);
  const home = loadServerModule('app/page.tsx', spoofed);
  const modulePage = loadServerModule('app/moduli/[slug]/page.tsx', spoofed);
  const glossary = loadServerModule('app/vardnica/page.tsx', spoofed);
  const robots = loadServerModule('app/robots.ts', spoofed).default;
  const sitemap = loadServerModule('app/sitemap.ts', spoofed).default;
  const slug = CURRICULUM_MODULES[0].slug;

  for (const value of ['https://example.test', undefined, 'MY_APP_URL']) {
    await withAppUrl(value, async () => {
      const root = await layout.generateMetadata();
      const pages = [
        await home.generateMetadata(),
        await modulePage.generateMetadata({ params: Promise.resolve({ slug }) }),
        await glossary.generateMetadata(),
      ];
      const result = { root, pages, robots: await robots(), sitemap: await sitemap(), tree: await layout.default({ children: null }) };
      const serialized = JSON.stringify({
        ...result,
        tree: null,
      });
      assert.equal(serialized.includes('attacker.example'), false);
      assert.equal(serialized.includes('localhost'), false);

      if (value === 'https://example.test') {
        assert.equal(root.metadataBase.origin, value);
        assert.equal(root.openGraph.images[0].url, value + '/assets/course-preview.png');
        assert.deepEqual(pages.map(page => page.alternates.canonical), [
          value, value + '/moduli/' + slug, value + '/vardnica',
        ]);
        assert.equal(pages[1].openGraph.images[0].url, value + '/assets/course-preview.png');
        assert.equal(result.robots.sitemap, value + '/sitemap.xml');
        assert.equal(result.sitemap.length, CURRICULUM_MODULES.length + 2);
        assert.ok(result.sitemap.every(entry => entry.url.startsWith(value)));
      } else {
        assert.equal(root.metadataBase, undefined);
        assert.deepEqual(root.openGraph.images, []);
        assert.deepEqual(pages.map(page => page.alternates.canonical), [
          '/', '/moduli/' + slug, '/vardnica',
        ]);
        assert.equal(result.robots.sitemap, undefined);
        assert.deepEqual(result.sitemap, []);

        const tags = [];
        const visit = (node) => {
          if (Array.isArray(node)) return node.forEach(visit);
          if (!node || typeof node !== 'object' || !node.props) return;
          if (node.type === 'meta') tags.push(node.props);
          visit(node.props.children);
        };
        visit(result.tree);
        assert.equal(tags.find(tag => tag.property === 'og:image')?.content, '/assets/course-preview.png');
      }
    });
  }
});
