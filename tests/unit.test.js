'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const SecurityUtils = require('../js/security.js');
const { portfolioData } = require('../js/data.js');
const { NeuralEngine } = require('../js/neural-sandbox.js');
const { routeIntent } = require('../js/voice-emulator.js');
const { generateFaqResponse } = require('../js/ai-assistant.js');

test('SecurityUtils.escapeHtml escapes dangerous HTML characters and strips control chars', () => {
  const payload = '<script>alert("XSS")</script>\x00\x07';
  const out = SecurityUtils.escapeHtml(payload);
  assert.equal(out.includes('<'), false);
  assert.equal(out.includes('>'), false);
  assert.equal(out.includes('\x00'), false);
  assert.equal(out.includes('&lt;script&gt;'), true);
});

test('SecurityUtils.validateUrl allows safe schemes and rejects dangerous protocols', () => {
  assert.equal(SecurityUtils.validateUrl('https://github.com/AryanXCode646/Q-Plastic').valid, true);
  assert.equal(SecurityUtils.validateUrl('mailto:aryansaxena407@gmail.com').valid, true);
  assert.equal(SecurityUtils.validateUrl('#projects').valid, true);

  const dangerous = [
    'javascript:alert(1)',
    'JaVaScRiPt:alert(1)',
    'java\tscript:alert(1)',
    'vbscript:msgbox(1)',
    'data:text/html,<script>alert(1)</script>',
    'file:///etc/passwd',
    '//evil.example.com/steal',
    ''
  ];

  for (const url of dangerous) {
    const res = SecurityUtils.validateUrl(url);
    assert.equal(res.valid, false, `Expected ${JSON.stringify(url)} to be rejected`);
    assert.equal(res.url, '#');
  }
});

test('portfolioData contains verified repositories, complete case studies, and no fabricated percentages', () => {
  assert.equal(portfolioData.personal.name, 'Aryan Saxena');
  assert.equal(portfolioData.projects.length, 6);

  for (const p of portfolioData.projects) {
    assert.ok(p.github.startsWith('https://github.com/AryanXCode646/'), `Project ${p.id} must link to specific repo`);
    assert.notEqual(p.github, 'https://github.com/AryanXCode646');
    for (const field of ['problem', 'approach', 'contribution', 'challenges', 'testing', 'measuredResults', 'limitations']) {
      assert.ok(typeof p[field] === 'string' && p[field].length > 15, `Project ${p.id} missing ${field}`);
    }
    assert.ok(Array.isArray(p.decisions) && p.decisions.length >= 2);
  }

  for (const s of portfolioData.skills) {
    assert.equal('level' in s, false, `Skill ${s.name} should not contain arbitrary percentage`);
    assert.ok(['Primary', 'Working', 'Foundational'].includes(s.proficiency));
  }
});

test('NeuralEngine.forwardPass computes exact deterministic layer outputs and activations', () => {
  const input = [0.85, 0.30, 0.65, 0.15];

  for (const actName of ['relu', 'gelu', 'sigmoid', 'tanh']) {
    const r1 = NeuralEngine.forwardPass(input, actName);
    const r2 = NeuralEngine.forwardPass(input, actName);
    assert.deepEqual(r1, r2, `${actName} forwardPass must be deterministic`);
    assert.equal(r1.layers.length, 4);
    assert.equal(r1.outputs.length, 3);
    for (const val of r1.outputs) {
      assert.ok(Number.isFinite(val), `${actName} output must be finite`);
    }
  }

  // Independent manual verification of Layer 0 -> Layer 1 neuron 0 under ReLU
  const w0 = NeuralEngine.FIXED_WEIGHTS[0];
  const b0 = NeuralEngine.FIXED_BIASES[0][0];
  const expectedZ0 =
    b0 +
    input[0] * w0[0][0] +
    input[1] * w0[1][0] +
    input[2] * w0[2][0] +
    input[3] * w0[3][0];
  const expectedA0 = Math.max(0, expectedZ0);
  const resRelu = NeuralEngine.forwardPass(input, 'relu');
  assert.ok(Math.abs(resRelu.layers[1][0] - expectedA0) < 1e-12);

  // Numerical stability on extreme values and non-finite inputs
  assert.equal(NeuralEngine.ACTIVATIONS.sigmoid(1000), 1);
  assert.equal(NeuralEngine.ACTIVATIONS.sigmoid(-1000), 0);
  const safeRes = NeuralEngine.forwardPass([NaN, Infinity, -Infinity, 0.5], 'tanh');
  assert.ok(safeRes.outputs.every((v) => Number.isFinite(v)));
});

test('VoiceIntentSimulator routeIntent classifies known and unknown commands deterministically', () => {
  const q = routeIntent('Inspect Q-Plastic quantum simulator');
  assert.equal(q.recognized, true);
  assert.equal(q.intent, 'SIM_ROUTE_QPLASTIC');

  const d = routeIntent('Summarize ARL drone navigation');
  assert.equal(d.recognized, true);
  assert.equal(d.intent, 'SIM_ROUTE_ARL');

  const unk = routeIntent('order pizza right now');
  assert.equal(unk.recognized, false);
  assert.equal(unk.intent, 'UNRECOGNIZED_COMMAND');
});

test('Portfolio FAQ generateFaqResponse grounds answers in portfolioData and handles unknown queries', () => {
  const skillsAns = generateFaqResponse('What are your PyTorch skills?', portfolioData);
  assert.ok(skillsAns.includes('PyTorch'));

  const qAns = generateFaqResponse('Tell me about Q-Plastic', portfolioData);
  assert.ok(qAns.includes('https://github.com/AryanXCode646/Q-Plastic'));

  const unknownAns = generateFaqResponse('What is the weather on Mars?', portfolioData);
  assert.ok(unknownAns.includes('local keyword-based FAQ matcher'));
});

test('Repository has no inline onclick handlers or unsafe-inline script CSP', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.equal(/\sonclick\s*=/i.test(html), false, 'index.html must not contain inline onclick');
  assert.equal(html.includes("script-src 'self';"), true, 'CSP must restrict script-src to self');
  assert.equal(html.includes("'unsafe-inline'"), true); // style-src only
  const scriptSrcMatch = html.match(/script-src\s+([^;]+);/);
  assert.ok(scriptSrcMatch && !scriptSrcMatch[1].includes('unsafe-inline'), 'script-src must not allow unsafe-inline');
});

test('Cloudflare Pages _headers defines required HTTP security headers without unsafe-inline script CSP', () => {
  const headersRaw = fs.readFileSync(path.join(__dirname, '..', '_headers'), 'utf8');
  assert.ok(headersRaw.includes('/*'), '_headers must target /*');
  assert.ok(headersRaw.includes("frame-ancestors 'none'"), 'HTTP CSP must enforce frame-ancestors none');
  assert.ok(headersRaw.includes('X-Content-Type-Options: nosniff'));
  assert.ok(headersRaw.includes('X-Frame-Options: DENY'));
  assert.ok(headersRaw.includes('Referrer-Policy: strict-origin-when-cross-origin'));
  assert.ok(headersRaw.includes('Permissions-Policy:'));
  assert.ok(headersRaw.includes('Strict-Transport-Security:'));
  const cspLine = headersRaw.split('\n').find((l) => l.includes('Content-Security-Policy:')) || '';
  const scriptSrcMatch = cspLine.match(/script-src\s+([^;]+);/);
  assert.ok(scriptSrcMatch && !scriptSrcMatch[1].includes('unsafe-inline'), 'HTTP CSP script-src must not allow unsafe-inline');
});

test('wrangler.toml configures Cloudflare Pages output directory to _site', () => {
  const wranglerRaw = fs.readFileSync(path.join(__dirname, '..', 'wrangler.toml'), 'utf8');
  assert.match(wranglerRaw, /pages_build_output_dir\s*=\s*"_site"/);
});

test('Production build script generates _site with only runtime assets', async () => {
  const { buildSite } = await import('../scripts/build.mjs');
  const { outputDir } = buildSite();

  const expectedFiles = [
    'index.html',
    'favicon.svg',
    'robots.txt',
    'sitemap.xml',
    '.nojekyll',
    '_headers',
    'css/style.css',
    'js/main.js',
    'js/security.js'
  ];
  for (const relPath of expectedFiles) {
    assert.ok(fs.existsSync(path.join(outputDir, relPath)), `_site must include ${relPath}`);
  }

  const excludedPaths = [
    'tests',
    'scripts',
    'lighthouse-reports',
    'node_modules',
    '.git',
    'package.json',
    'wrangler.toml',
    'README.md'
  ];
  for (const relPath of excludedPaths) {
    assert.equal(fs.existsSync(path.join(outputDir, relPath)), false, `_site must exclude ${relPath}`);
  }
});

test('personal.phone and raw phone digits are removed from source and _site output', () => {
  assert.equal(portfolioData.personal.phone, undefined);
  assert.equal('phone' in portfolioData.personal, false);
  const { outputDir } = require('node:fs').existsSync(path.join(__dirname, '..', '_site'))
    ? { outputDir: path.join(__dirname, '..', '_site') }
    : { outputDir: null };
  if (outputDir) {
    const html = fs.readFileSync(path.join(outputDir, 'index.html'), 'utf8');
    const dataJs = fs.readFileSync(path.join(outputDir, 'js', 'data.js'), 'utf8');
    assert.equal(html.includes('9219191966'), false);
    assert.equal(dataJs.includes('9219191966'), false);
  }
});
