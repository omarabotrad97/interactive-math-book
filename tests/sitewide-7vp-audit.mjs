import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const AXE_PATH = path.resolve(process.cwd(), 'node_modules', 'axe-core', 'axe.min.js');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

function startDistServer() {
  const notFound = [];
  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    if (cleanUrl === '/api/ai/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, configured: false, staticTestMock: true }));
      return;
    }
    const relPath =
      cleanUrl === '/' ? 'index.html' : decodeURIComponent(cleanUrl).replace(/^\/+/, '');
    const fullPath = path.resolve(DIST_DIR, relPath);
    if (!fullPath.startsWith(DIST_DIR)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    fs.readFile(fullPath, (err, buf) => {
      if (err) {
        notFound.push(req.url);
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end(buf);
    });
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        url: `http://127.0.0.1:${addr.port}`,
        notFound,
        close: () => new Promise((r) => server.close(r)),
      });
    });
  });
}

async function run() {
  assert.ok(fs.existsSync(path.join(DIST_DIR, 'index.html')), 'dist/index.html must exist');
  const axeSrc = fs.readFileSync(AXE_PATH, 'utf8');
  const srv = await startDistServer();
  const browser = await chromium.launch({ headless: true });

  const consoleErrors = [];
  const pageErrors = [];
  const viewports = [
    { name: '320x568', width: 320, height: 568 },
    { name: '360x800', width: 360, height: 800 },
    { name: '390x844', width: 390, height: 844 },
    { name: '768x1024', width: 768, height: 1024 },
    { name: '1366x768', width: 1366, height: 768 },
    { name: '1920x1080', width: 1920, height: 1080 },
    { name: '568x320', width: 568, height: 320 },
  ];

  const routes = [
    { key: 'catalog', path: '/', ready: '#grades-grid' },
    { key: 'g1-units', path: '/#/grade/1', ready: '[data-grade-units-page="grade1"]' },
    { key: 'g5-units', path: '/#/grade/5', ready: '[data-grade-units-page="grade5"]' },
    { key: 'g1-map', path: '/#/grade/1/u0', ready: '#g1-u0-lessons-grid, main' },
    { key: 'g5-u1-map', path: '/#/grade/5/u1', ready: '[data-unit-map="grade5_u1"]' },
    { key: 'g5-u2-map', path: '/#/grade/5/u2', ready: '[data-unit-map="grade5_u2"]' },
    { key: 'g1-l1-s1', path: '/#/g1/u0-lesson1?slide=0', ready: '#g1-position-view[data-g1-ready="true"]' },
    { key: 'g1-l2', path: '/#/g1/u0-lesson2', ready: '#g1-numbers123-view[data-g1-ready="true"]' },
    { key: 'g1-l5', path: '/#/g1/u0-lesson5', ready: '#g1-numbers678-view[data-g1-ready="true"]' },
    { key: 'g1-cars', path: '/#/g1/cars-preview', ready: '#g1-l5-cars-preview-view[data-g1-ready="true"]' },
    { key: 'g5-map', path: '/#/lesson/lesson1', ready: 'h1' },
    { key: 'g5-l1-exit', path: '/#/lesson/lesson1/station/20', ready: '#l1-shell:not([hidden])' },
    { key: 'g5-l4', path: '/#/lesson/lesson4/station/0', ready: '#l1-shell:not([hidden])' },
    { key: 'g5-exam', path: '/#/lesson/unit1_exam/play', ready: '#unit1-exam-view:not([hidden])' },
    { key: 'g5-u2l1', path: '/#/lesson/u2_lesson1/station/0', ready: '#l1-shell:not([hidden])' },
    { key: 'g5-proj-u1', path: '/#/project/u1', ready: 'h1' },
  ];

  let checks = 0;
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, locale: 'ar-JO' });
    const page = await context.newPage();
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => pageErrors.push(String(e)));

    await page.goto(srv.url, { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.setItem('rihla-test-mode', '1'));

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of routes) {
        await page.goto(`${srv.url}${route.path}`, { waitUntil: 'networkidle' });
        await page.waitForSelector(route.ready, { timeout: 10000 });
        await page.waitForTimeout(140);

        const audit = await page.evaluate(() => ({
          dir: document.documentElement.dir,
          sw: document.documentElement.scrollWidth,
          cw: document.documentElement.clientWidth,
          nativeSelects: document.querySelectorAll('select').length,
          iframes: document.querySelectorAll('iframe').length,
        }));

        checks += 1;
        assert.equal(audit.dir, 'rtl', `RTL mismatch on ${route.key}@${vp.name}`);
        assert.equal(audit.nativeSelects, 0, `Native <select> found on ${route.key}@${vp.name}`);
        assert.equal(audit.iframes, 0, `Unexpected iframe on ${route.key}@${vp.name}`);
        assert.ok(
          audit.sw <= audit.cw,
          `Overflow on ${route.key}@${vp.name}: ${audit.sw} > ${audit.cw}`,
        );
      }
    }

    // Run axe-core on key desktop breakpoints (1366x768) in addition to mobile checks
    await page.setViewportSize({ width: 1366, height: 768 });
    const axeDesktop = {};
    for (const r of [
      { key: 'catalog', path: '/', ready: '#grades-grid' },
      { key: 'g1-units', path: '/#/grade/1', ready: '[data-grade-units-page="grade1"]' },
      { key: 'g5-units', path: '/#/grade/5', ready: '[data-grade-units-page="grade5"]' },
      { key: 'g5-u1-map', path: '/#/grade/5/u1', ready: '[data-unit-map="grade5_u1"]' },
      { key: 'g5-u2-map', path: '/#/grade/5/u2', ready: '[data-unit-map="grade5_u2"]' },
      { key: 'g5-map', path: '/#/lesson/lesson1', ready: 'h1' },
      { key: 'g1-l1-s1', path: '/#/g1/u0-lesson1?slide=0', ready: '#g1-position-view[data-g1-ready="true"]' },
    ]) {
      await page.goto(`${srv.url}${r.path}`, { waitUntil: 'networkidle' });
      await page.waitForSelector(r.ready);
      await page.evaluate((s) => {
        if (!window.axe) eval(s);
      }, axeSrc);
      const res = await page.evaluate(() => window.axe.run(document, { rules: { region: { enabled: false } } }));
      axeDesktop[`${r.key}-1366`] = res.violations.length;
      assert.equal(
        res.violations.length,
        0,
        `Axe violations on ${r.key}@1366: ${JSON.stringify(res.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.html) })))}`,
      );
    }

    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
    assert.equal(srv.notFound.length, 0, `404s: ${srv.notFound.join(', ')}`);

    console.log('SITEWIDE_7VP_OK:', JSON.stringify({ viewportCount: viewports.length, routeCount: routes.length, checks, axeDesktop }));
  } finally {
    await browser.close();
    await srv.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
