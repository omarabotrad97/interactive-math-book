import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import axeCore from 'axe-core';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const SHOT_DIR = process.env.SHOT_DIR || '';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function startServer() {
  const notFound = [];
  const srv = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    if (cleanUrl === '/api/ai/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, configured: false, staticTestMock: true }));
      return;
    }
    const rel = cleanUrl === '/' ? 'index.html' : decodeURIComponent(cleanUrl).replace(/^\/+/, '');
    const fp = path.resolve(DIST_DIR, rel);
    if (!fp.startsWith(DIST_DIR)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }
    fs.readFile(fp, (err, buf) => {
      if (err) {
        notFound.push(req.url);
        res.writeHead(404);
        return res.end('Not found');
      }
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream',
      });
      res.end(buf);
    });
  });
  return new Promise((resolve) => {
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      resolve({
        url: `http://127.0.0.1:${addr.port}`,
        notFound,
        close: () => new Promise((r) => srv.close(r)),
      });
    });
  });
}

async function maybeShot(page, name, fullPage = false) {
  if (!SHOT_DIR) return;
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  await page.screenshot({ path: path.join(SHOT_DIR, name), fullPage });
}

async function runAxe(page, label) {
  await page.addScriptTag({ content: axeCore.source });
  const results = await page.evaluate(async () =>
    window.axe.run(document, { rules: { region: { enabled: false } } }),
  );
  const blocking = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious',
  );
  assert.equal(
    blocking.length,
    0,
    `Axe blocking violations on ${label}: ${JSON.stringify(blocking.map((b) => b.id))}`,
  );
  return results.violations.length;
}

async function run() {
  const srv = await startServer();
  const browser = await chromium.launch({ headless: true });
  const consoleErrors = [];
  const pageErrors = [];

  try {
    const context = await browser.newContext({ locale: 'ar-JO' });
    const page = await context.newPage();
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => pageErrors.push(String(e)));

    // 1. Multi-viewport layout, RTL, WebP hero banners, touch targets >= 44px, zero overflow
    for (const vp of [
      { name: '320x568', width: 320, height: 568 },
      { name: '390x844', width: 390, height: 844 },
      { name: '768x1024', width: 768, height: 1024 },
      { name: '1366x768', width: 1366, height: 768 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`${srv.url}/`, { waitUntil: 'networkidle' });
      await page.waitForSelector('#grades-grid');
      await page.waitForSelector('h1:has-text("اختر مغامرتك!")');

      const audit = await page.evaluate(() => {
        const doc = document.documentElement;
        const smallButtons = [];
        document.querySelectorAll('button, a[href]').forEach((el) => {
          if (el.classList.contains('sr-only')) return;
          const st = getComputedStyle(el);
          if (st.display === 'none' || st.visibility === 'hidden') return;
          const r = el.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) return;
          if (r.width < 43.5 || r.height < 43.5) {
            smallButtons.push({
              txt: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 32),
              w: Math.round(r.width),
              h: Math.round(r.height),
            });
          }
        });

        const imgs = Array.from(document.querySelectorAll('#grades-grid img')).map((im) => ({
          complete: im.complete,
          naturalWidth: im.naturalWidth,
          ratioDiff: Math.abs(
            (im.naturalWidth / Math.max(1, im.naturalHeight)) -
              (im.getBoundingClientRect().width / Math.max(1, im.getBoundingClientRect().height)),
          ),
        }));

        const cards = Array.from(document.querySelectorAll('[data-grade-card]')).map((el) =>
          el.getAttribute('data-grade-card'),
        );

        return {
          dir: doc.getAttribute('dir'),
          lang: doc.getAttribute('lang'),
          scrollWidth: doc.scrollWidth,
          clientWidth: doc.clientWidth,
          selects: document.querySelectorAll('select').length,
          cards,
          imgs,
          smallButtons,
        };
      });

      assert.equal(audit.dir, 'rtl');
      assert.equal(audit.lang, 'ar');
      assert.equal(audit.selects, 0);
      assert.deepEqual(audit.cards, ['grade1', 'grade5']);
      assert.equal(audit.imgs.length, 2);
      for (const im of audit.imgs) {
        assert.ok(im.complete && im.naturalWidth > 0, 'World banner WebP failed to load');
        assert.ok(im.ratioDiff < 0.03, `Banner aspect distorted: diff=${im.ratioDiff}`);
      }
      assert.ok(
        audit.scrollWidth <= audit.clientWidth,
        `Horizontal overflow at ${vp.name}: ${audit.scrollWidth} > ${audit.clientWidth}`,
      );
      assert.equal(
        audit.smallButtons.length,
        0,
        `Small targets at ${vp.name}: ${JSON.stringify(audit.smallButtons)}`,
      );
    }

    // 2. Capture fresh default mobile view (`390x844`) + axe + live progress states
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${srv.url}/#/grades`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#duo-grade-btn-grade1:has-text("ابدأ المغامرة")');
    const axeMobile = await runAxe(page, 'grade-portal-390x844');
    await maybeShot(page, 'grades-mobile-390x844.png');
    await maybeShot(page, 'grades-mobile-full-390x844.png', true);

    // Inject real progress (`grade1` -> in_progress 2/5 + 5 stars; `grade5` -> lesson1 completed)
    await page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
      state.grade1 = {
        lastActiveLesson: 'u0Lesson3',
        u0Lesson1: {
          completedSlides: Array.from({ length: 16 }, (_, i) => `s${i + 1}`),
          started: true,
          slideRecords: { s1: { status: 'completed_independent', assisted: false } },
        },
        u0Lesson2: {
          completedSlides: Array.from({ length: 15 }, (_, i) => `s${i + 1}`),
          started: true,
          slideRecords: { s1: { status: 'completed_assisted', assisted: true } },
        },
      };
      state.completed = [0, 1, 2];
      localStorage.setItem('rihlat_almalayeen_state_v1', JSON.stringify(state));
    });

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('#duo-grade-btn-grade1:has-text("تابع المغامرة")');
    await page.waitForSelector('#duo-grade-btn-grade5:has-text("تابع المغامرة")');
    await maybeShot(page, 'grades-mobile-progress-390x844.png');

    // 3. Test whole-card clickability (`article[data-grade-card="grade1"]` -> `/#/grade/1`) -> Unit 0 Map -> Back to Units -> Back to Grades
    await page.click('[data-grade-card="grade1"] h2');
    await page.waitForURL(/#\/grade\/1$/);
    await page.waitForSelector('[data-grade-units-page="grade1"]');
    await page.waitForSelector('[data-featured-unit="g1_u0"]');
    await page.click('[data-open-unit-map="g1_u0"]');
    await page.waitForURL(/#\/grade\/1\/u0$/);
    await page.waitForSelector('[data-world-segment="north-forests"]');
    await page.click('[data-back-to-units="true"]');
    await page.waitForURL(/#\/grade\/1$/);
    await page.waitForSelector('[data-grade-units-page="grade1"]');
    await page.click('[data-back-to-grades="true"]');
    await page.waitForURL(/#\/grades$/);
    await page.waitForSelector('#grades-grid');

    // 4. Test Grade 5 card opens `/#/grade/5` -> Petra Kingdom Unit 1 Map -> Back to Grade 5 Units
    await page.click('[data-grade-card="grade5"] h2');
    await page.waitForURL(/#\/grade\/5$/);
    await page.waitForSelector('[data-grade-units-page="grade5"]');
    await page.waitForSelector('[data-featured-unit="g5_u1"]');
    await page.click('[data-open-unit-map="g5_u1"]');
    await page.waitForURL(/#\/grade\/5\/u1$/);
    await page.waitForSelector('[data-world-segment="petra-kingdom"]');
    await page.click('[data-back-to-units="true"]');
    await page.waitForURL(/#\/grade\/5$/);

    // 5. Tablet (`768x1024`) & Desktop (`1366x768`) 2-col layout + axe check
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto(`${srv.url}/#/grades`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#grades-grid');
    await maybeShot(page, 'grades-tablet-768x1024.png');

    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto(`${srv.url}/#/grades`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#grades-grid');
    const axeDesktop = await runAxe(page, 'grade-portal-1366x768');
    await maybeShot(page, 'grades-desktop-1366x768.png');

    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
    assert.equal(srv.notFound.length, 0, `404 requests: ${srv.notFound.join(', ')}`);

    console.log(
      'GRADE_SELECTION_PORTAL_OK:',
      JSON.stringify({ axeMobile, axeDesktop, cardsVerified: 2, roundtripVerified: true }),
    );
  } finally {
    await browser.close();
    await srv.close();
  }
}

run().catch((err) => {
  console.error('GRADE_SELECTION_PORTAL_FAIL:', err);
  process.exit(1);
});
