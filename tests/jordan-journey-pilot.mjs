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

    // 1. Multi-viewport layout, RTL, full-bleed WebP aspect integrity, touch targets, zero overlap
    for (const vp of [
      { name: '320x568', width: 320, height: 568, isPhone: true },
      { name: '375x667', width: 375, height: 667, isPhone: true },
      { name: '390x844', width: 390, height: 844, isPhone: true },
      { name: '412x915', width: 412, height: 915, isPhone: true },
      { name: '768x1024', width: 768, height: 1024, isPhone: false },
      { name: '1366x768', width: 1366, height: 768, isPhone: false },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`${srv.url}/#/grade/1/u0`, { waitUntil: 'networkidle' });
      await page.waitForSelector('[data-world-segment="north-forests"]');
      await page.waitForSelector('[data-lesson-node="g1_u0_l1"]');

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

        const img = document.querySelector('[data-world-segment="north-forests"] img');
        const imgRect = img ? img.getBoundingClientRect() : null;
        const navEl = document.querySelector('nav[aria-label="التنقل الرئيسي"]');
        const navRect = navEl ? navEl.getBoundingClientRect() : null;
        const natRatio = img && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 0;
        const renRatio = imgRect && imgRect.height ? imgRect.width / imgRect.height : 0;

        const nodeRects = Array.from(document.querySelectorAll('[data-lesson-node]')).map((el) => {
          const r = el.getBoundingClientRect();
          return {
            id: el.getAttribute('data-lesson-node'),
            left: r.left,
            top: r.top,
            right: r.right,
            bottom: r.bottom,
          };
        });

        const overlaps = [];
        for (let i = 0; i < nodeRects.length; i += 1) {
          for (let j = i + 1; j < nodeRects.length; j += 1) {
            const a = nodeRects[i];
            const b = nodeRects[j];
            const gapX = Math.max(a.left - b.right, b.left - a.right);
            const gapY = Math.max(a.top - b.bottom, b.top - a.bottom);
            if (gapX < 10 && gapY < 10) {
              overlaps.push(`${a.id}<->${b.id}`);
            }
          }
        }

        return {
          dir: doc.getAttribute('dir'),
          lang: doc.getAttribute('lang'),
          scrollWidth: doc.scrollWidth,
          clientWidth: doc.clientWidth,
          clientHeight: doc.clientHeight,
          terrainBottom: imgRect ? Math.round(imgRect.bottom) : 0,
          navTop: navRect ? Math.round(navRect.top) : 0,
          selects: document.querySelectorAll('select').length,
          nodeCount: nodeRects.length,
          imgLoaded: Boolean(img && img.complete && img.naturalWidth > 0),
          aspectDiff: Math.abs(natRatio - renRatio),
          overlaps,
          smallButtons,
        };
      });

      assert.equal(audit.dir, 'rtl');
      assert.equal(audit.lang, 'ar');
      assert.equal(audit.selects, 0);
      assert.equal(audit.nodeCount, 5, 'Pilot shows strictly the 5 real Grade 1 lessons');
      assert.equal(audit.imgLoaded, true, `North Forests WebP failed to load at ${vp.name}`);
      if (vp.isPhone) {
        assert.ok(
          audit.terrainBottom >= audit.navTop,
          `Phone screen should have zero gap above BottomNavigation at ${vp.name}: terrainBottom=${audit.terrainBottom}, navTop=${audit.navTop}`,
        );
      }
      assert.ok(audit.aspectDiff < 0.02, `Image aspect ratio distorted at ${vp.name}: diff=${audit.aspectDiff}`);
      assert.deepEqual(audit.overlaps, [], `Node overlaps at ${vp.name}`);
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

    // 2. Verify live store states (perfect, completed, current, available) + screenshots + axe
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
        completedSlides: ['s1', 's2', 's3', 's4', 's5'],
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
    await page.waitForSelector('[data-lesson-node="g1_u0_l5"][data-lesson-status="available"]');

    const axeMobile = await runAxe(page, 'adventure-map-390x844');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    await maybeShot(page, 'map-mobile-top-390x844.png');
    await maybeShot(page, 'map-mobile-full-390x844.png', true);

    await page.setViewportSize({ width: 412, height: 915 });
    await page.waitForTimeout(150);
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(100);
    await maybeShot(page, 'map-mobile-412x915.png');

    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(100);

    // 3. Click node 5 -> opens LessonDetailsSheet with lesson title, progress bar, CTA -> launches Lesson 5
    await page.click('[data-lesson-node="g1_u0_l5"]');
    await page.waitForSelector('div[role="dialog"]:has-text("الدرس 5: الأعداد: 6، 7، 8")');
    await page.waitForTimeout(200);
    await maybeShot(page, 'map-mobile-sheet-390x844.png');
    await page.click('div[role="dialog"] button:has-text("ابدأ الدرس")');
    await page.waitForURL(/#\/g1\/u0-lesson5$/);
    await page.waitForSelector('#g1-numbers678-view[data-g1-ready="true"]');

    // 4. Desktop capture + axe check on /#/journey/grade1
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.goto(`${srv.url}/#/journey/grade1`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-world-segment="north-forests"]');
    const axeDesktop = await runAxe(page, 'adventure-map-1366x768');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(150);
    await maybeShot(page, 'map-desktop-1366x768.png');

    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
    assert.equal(srv.notFound.length, 0, `404 requests: ${srv.notFound.join(', ')}`);

    console.log(
      'JORDAN_JOURNEY_PILOT_OK:',
      JSON.stringify({ axeMobile, axeDesktop, lessonsVerified: 5, terrainLoaded: true }),
    );
  } finally {
    await browser.close();
    await srv.close();
  }
}

run().catch((err) => {
  console.error('JORDAN_JOURNEY_PILOT_FAIL:', err);
  process.exit(1);
});
