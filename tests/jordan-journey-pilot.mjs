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

    // 1. Multi-viewport layout, RTL, touch targets >= 44px, and 6 Jordanian regions check
    for (const vp of [
      { name: '320x568', width: 320, height: 568 },
      { name: '390x844', width: 390, height: 844 },
      { name: '768x1024', width: 768, height: 1024 },
      { name: '1366x768', width: 1366, height: 768 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`${srv.url}/#/grade/1/u0`, { waitUntil: 'networkidle' });
      await page.waitForSelector('h1:has-text("رحلة الصف الأول في عالم المغامرات الأردني")');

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
        return {
          dir: doc.getAttribute('dir'),
          lang: doc.getAttribute('lang'),
          scrollWidth: doc.scrollWidth,
          clientWidth: doc.clientWidth,
          selects: document.querySelectorAll('select').length,
          worlds: Array.from(document.querySelectorAll('[data-world-id]')).map((el) =>
            el.getAttribute('data-world-id'),
          ),
          smallButtons,
        };
      });

      assert.equal(audit.dir, 'rtl');
      assert.equal(audit.lang, 'ar');
      assert.equal(audit.selects, 0);
      assert.ok(
        audit.scrollWidth <= audit.clientWidth,
        `Horizontal overflow at ${vp.name}: ${audit.scrollWidth} > ${audit.clientWidth}`,
      );
      assert.deepEqual(audit.worlds, [
        'north-forests',
        'edu-city',
        'mosaic-castle',
        'petra-kingdom',
        'wadi-rum',
        'aqaba-beach',
      ]);
      assert.equal(
        audit.smallButtons.length,
        0,
        `Small targets at ${vp.name}: ${JSON.stringify(audit.smallButtons)}`,
      );
    }

    // 2. Verify all 5 visual statuses (perfect, completed, current, available, locked) + axe + screenshots
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => {
      const state = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
      state.grade1 = state.grade1 || {};
      state.grade1.lastActiveLesson = 'u0Lesson3';
      state.grade1.u0Lesson1 = {
        completedSlides: Array.from({ length: 16 }, (_, i) => `s${i + 1}`),
        totalSlides: 16,
        started: true,
        slideRecords: { s1: { status: 'completed_independent', assisted: false } },
      };
      state.grade1.u0Lesson2 = {
        completedSlides: Array.from({ length: 15 }, (_, i) => `s${i + 1}`),
        totalSlides: 15,
        started: true,
        slideRecords: { s1: { status: 'completed_assisted', assisted: true } },
      };
      state.grade1.u0Lesson3 = {
        completedSlides: ['s1', 's2', 's3', 's4'],
        totalSlides: 11,
        started: true,
      };
      localStorage.setItem('rihlat_almalayeen_state_v1', JSON.stringify(state));
    });

    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('[data-lesson-node="g1_u0_l1"][data-lesson-status="perfect"]');
    await page.waitForSelector('[data-lesson-node="g1_u0_l2"][data-lesson-status="completed"]');
    await page.waitForSelector('[data-lesson-node="g1_u0_l3"][data-lesson-status="current"]');
    await page.waitForSelector('[data-lesson-node="g1_u0_l4"][data-lesson-status="available"]');
    await page.waitForSelector('[data-lesson-node="g1_u0_l6"][data-lesson-status="locked"]');

    const axeMobile = await runAxe(page, 'journey-390x844');
    await maybeShot(page, 'journey-mobile-top-390x844.png');
    await maybeShot(page, 'journey-mobile-full-390x844.png', true);

    // 3. Test locked node click -> shows CurriculumInfoModal unlock explanation
    await page.click('[data-lesson-node="g1_u0_l6"]');
    await page.waitForSelector('div[role="dialog"]:has-text("الدرس 6: العددان: 9، 10")');
    await page.click('div[role="dialog"] button:has-text("حسنًا، فهمت")');
    await page.waitForTimeout(250);

    // 4. Test open lesson click -> launches Lesson 5 directly
    await page.click('[data-lesson-node="g1_u0_l5"]');
    await page.waitForURL(/#\/g1\/u0-lesson5$/);
    await page.waitForSelector('#g1-numbers678-view[data-g1-ready="true"]');

    // 5. Desktop full capture + axe check
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto(`${srv.url}/#/journey/grade1`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-world-id="north-forests"]');
    const axeDesktop = await runAxe(page, 'journey-1366x768');
    await maybeShot(page, 'journey-desktop-1366x768.png');

    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
    assert.equal(srv.notFound.length, 0, `404 requests: ${srv.notFound.join(', ')}`);

    console.log(
      'JORDAN_JOURNEY_PILOT_OK:',
      JSON.stringify({ axeMobile, axeDesktop, worldsVerified: 6, statusesVerified: 5 }),
    );
  } finally {
    await browser.close();
    await srv.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
