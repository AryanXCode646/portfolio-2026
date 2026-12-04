import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const REPORT_DIR = path.join(ROOT_DIR, 'lighthouse-reports');
const RUNS_PER_MODE = Number(process.env.LH_RUNS || 3);
const SHOULD_ASSERT = process.argv.includes('--assert');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || '/').split('?')[0];
      const relPath = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
      const filePath = path.resolve(ROOT_DIR, relPath);

      if (!filePath.startsWith(ROOT_DIR + path.sep) && filePath !== path.join(ROOT_DIR, 'index.html')) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }

      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
        res.end(data);
      });
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}/` });
    });
  });
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function extractMetrics(lhr) {
  const score = (id) => Math.round((lhr.categories[id]?.score ?? 0) * 100);
  const num = (id) => lhr.audits[id]?.numericValue ?? null;

  const warnings = Object.values(lhr.audits)
    .filter((a) => a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== 'informative')
    .map((a) => ({
      id: a.id,
      title: a.title,
      score: Math.round(a.score * 100),
      displayValue: a.displayValue || ''
    }));

  return {
    scores: {
      performance: score('performance'),
      accessibility: score('accessibility'),
      bestPractices: score('best-practices'),
      seo: score('seo')
    },
    metrics: {
      fcpMs: Math.round(num('first-contentful-paint') ?? 0),
      lcpMs: Math.round(num('largest-contentful-paint') ?? 0),
      tbtMs: Math.round(num('total-blocking-time') ?? 0),
      cls: Number((num('cumulative-layout-shift') ?? 0).toFixed(4)),
      siMs: Math.round(num('speed-index') ?? 0)
    },
    warnings
  };
}

async function runMode(mode, url, chromePort) {
  const isDesktop = mode === 'desktop';
  const config = {
    extends: 'lighthouse:default',
    settings: {
      formFactor: isDesktop ? 'desktop' : 'mobile',
      screenEmulation: isDesktop
        ? { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false }
        : { mobile: true, width: 412, height: 823, deviceScaleFactor: 1.75, disabled: false },
      throttlingMethod: 'simulate',
      ...(isDesktop
        ? {
            throttling: {
              rttMs: 40,
              throughputKbps: 10240,
              cpuSlowdownMultiplier: 1,
              requestLatencyMs: 0,
              downloadThroughputKbps: 0,
              uploadThroughputKbps: 0
            }
          }
        : {}),
      onlyCategories: ['performance', 'accessibility', 'best-practices', 'seo']
    }
  };

  const runs = [];
  for (let i = 1; i <= RUNS_PER_MODE; i++) {
    const runnerResult = await lighthouse(
      url,
      {
        port: chromePort,
        output: ['json', 'html'],
        logLevel: 'error'
      },
      config
    );

    const [jsonReport, htmlReport] = runnerResult.report;
    fs.writeFileSync(path.join(REPORT_DIR, `${mode}-run-${i}.json`), jsonReport, 'utf8');
    fs.writeFileSync(path.join(REPORT_DIR, `${mode}-run-${i}.html`), htmlReport, 'utf8');

    const parsed = extractMetrics(runnerResult.lhr);
    runs.push(parsed);
    console.log(
      `[${mode} #${i}] Perf=${parsed.scores.performance} A11y=${parsed.scores.accessibility} BP=${parsed.scores.bestPractices} SEO=${parsed.scores.seo} | LCP=${parsed.metrics.lcpMs}ms FCP=${parsed.metrics.fcpMs}ms TBT=${parsed.metrics.tbtMs}ms CLS=${parsed.metrics.cls}`
    );
  }

  return {
    runs,
    medianScores: {
      performance: median(runs.map((r) => r.scores.performance)),
      accessibility: median(runs.map((r) => r.scores.accessibility)),
      bestPractices: median(runs.map((r) => r.scores.bestPractices)),
      seo: median(runs.map((r) => r.scores.seo))
    },
    medianMetrics: {
      fcpMs: median(runs.map((r) => r.metrics.fcpMs)),
      lcpMs: median(runs.map((r) => r.metrics.lcpMs)),
      tbtMs: median(runs.map((r) => r.metrics.tbtMs)),
      cls: median(runs.map((r) => r.metrics.cls)),
      siMs: median(runs.map((r) => r.metrics.siMs))
    },
    warnings: runs[runs.length - 1].warnings
  };
}

async function main() {
  fs.mkdirSync(REPORT_DIR, { recursive: true });
  const { server, url } = await startStaticServer();
  const chromePath = process.env.CHROME_PATH || chromium.executablePath();
  const chrome = await chromeLauncher.launch({
    chromePath,
    chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage']
  });

  try {
    console.log(`Running Lighthouse (${RUNS_PER_MODE} runs per mode) against ${url}`);
    const desktop = await runMode('desktop', url, chrome.port);
    const mobile = await runMode('mobile', url, chrome.port);

    const summary = {
      timestamp: new Date().toISOString(),
      runsPerMode: RUNS_PER_MODE,
      desktop,
      mobile
    };
    fs.writeFileSync(path.join(REPORT_DIR, 'summary.json'), JSON.stringify(summary, null, 2), 'utf8');

    console.log('\n=== MEDIAN RESULTS ===');
    console.log('Desktop:', JSON.stringify(desktop.medianScores), JSON.stringify(desktop.medianMetrics));
    console.log('Mobile :', JSON.stringify(mobile.medianScores), JSON.stringify(mobile.medianMetrics));

    if (desktop.warnings.length || mobile.warnings.length) {
      console.log('\n=== AUDIT WARNINGS (<90) ===');
      console.log('Desktop warnings:', JSON.stringify(desktop.warnings));
      console.log('Mobile warnings :', JSON.stringify(mobile.warnings));
    }

    if (SHOULD_ASSERT) {
      const failures = [];
      if (desktop.medianScores.performance < 95) failures.push(`Desktop Performance ${desktop.medianScores.performance} < 95`);
      if (mobile.medianScores.performance < 90) failures.push(`Mobile Performance ${mobile.medianScores.performance} < 90`);
      for (const [modeName, res] of [['Desktop', desktop], ['Mobile', mobile]]) {
        if (res.medianScores.accessibility < 95) failures.push(`${modeName} Accessibility ${res.medianScores.accessibility} < 95`);
        if (res.medianScores.bestPractices < 95) failures.push(`${modeName} Best Practices ${res.medianScores.bestPractices} < 95`);
        if (res.medianScores.seo < 95) failures.push(`${modeName} SEO ${res.medianScores.seo} < 95`);
        if (res.medianMetrics.lcpMs >= 2500) failures.push(`${modeName} LCP ${res.medianMetrics.lcpMs}ms >= 2500ms`);
        if (res.medianMetrics.cls >= 0.1) failures.push(`${modeName} CLS ${res.medianMetrics.cls} >= 0.1`);
      }
      if (failures.length > 0) {
        console.error('\nLighthouse assertion failures:\n - ' + failures.join('\n - '));
        process.exitCode = 1;
      }
    }
  } finally {
    await chrome.kill();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
