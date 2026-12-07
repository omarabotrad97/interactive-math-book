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

async function maybeShot(page, name) {
  if (!SHOT_DIR) return;
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  await page.screenshot({ path: path.join(SHOT_DIR, name) });
}

async function runAxe(page, label) {
  await page.addScriptTag({ content: axeCore.source });
  const results = await page.evaluate(async () => {
    return window.axe.run(document, {
      rules: { region: { enabled: false } },
    });
  });
  const blocking = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious',
  );
  if (blocking.length > 0) {
    console.error(
      `AXE_VIOLATIONS [${label}]:`,
      JSON.stringify(
        blocking.map((b) => ({
          id: b.id,
          impact: b.impact,
          nodes: b.nodes.map((n) => n.html),
        })),
        null,
        2,
      ),
    );
  }
  assert.equal(
    blocking.length,
    0,
    `Critical/Serious axe violations on ${label}: ${blocking.map((b) => b.id).join(', ')}`,
  );
  return results.violations.length;
}

const LESSONS = [
  {
    slug: 'u0-lesson3',
    hostId: 'g1-numbers45-view',
    prefix: 'g1n3',
    count: 11,
    sampleScreens: [0, 2, 4, 8, 10],
    shotScreens: [0, 2, 8],
  },
  {
    slug: 'u0-lesson4',
    hostId: 'g1-zero-view',
    prefix: 'g1n4',
    count: 13,
    sampleScreens: [0, 2, 3, 5, 10, 11, 12],
    shotScreens: [2, 10, 11],
  },
  {
    slug: 'u0-lesson5',
    hostId: 'g1-numbers678-view',
    prefix: 'g1n5',
    count: 18,
    sampleScreens: [0, 1, 4, 7, 11, 14, 17],
    shotScreens: [1, 4, 14],
  },
  {
    slug: 'cars-preview',
    hostId: 'g1-l5-cars-preview-view',
    prefix: 'g1p',
    count: 3,
    sampleScreens: [0, 1, 2],
    shotScreens: [0, 1],
  },
];

const VIEWPORTS = [
  { name: '320x568', width: 320, height: 568 },
  { name: '390x844', width: 390, height: 844 },
  { name: '1366x768', width: 1366, height: 768 },
  { name: 'landscape-568x320', width: 568, height: 320 },
];

async function inspectMetrics(page, hostId, prefix, label) {
  return page.evaluate(
    ({ hid, pfx, lbl }) => {
      const doc = document.documentElement;
      const hOverflow = doc.scrollWidth > doc.clientWidth;
      const nativeSelects = document.querySelectorAll('select').length;
      const smallButtons = [];
      document.querySelectorAll('button, a[href]').forEach((el) => {
        if (el.classList.contains('sr-only')) return;
        const st = window.getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden') return;
        const r = el.getBoundingClientRect();
        if (r.width === 0 || r.height === 0) return;
        if (r.width < 43.5 || r.height < 43.5) {
          smallButtons.push({
            text: (el.textContent || el.getAttribute('aria-label') || el.id || el.tagName)
              .trim()
              .slice(0, 40),
            w: Math.round(r.width),
            h: Math.round(r.height),
          });
        }
      });
      const host = document.getElementById(hid);
      const stage = document.getElementById(`${pfx}-stage`);
      const primaryBtn = document.getElementById(`${pfx}-primary-btn`);
      const footer = document.querySelector('footer');
      const stageRect = stage?.getBoundingClientRect();
      const btnRect = primaryBtn?.getBoundingClientRect();
      const footerRect = footer?.getBoundingClientRect();
      return {
        label: lbl,
        lang: doc.getAttribute('lang'),
        dir: doc.getAttribute('dir'),
        unifiedClass: Boolean(host?.classList.contains('g1-unified-lesson')),
        hOverflow,
        scrollWidth: doc.scrollWidth,
        clientWidth: doc.clientWidth,
        nativeSelects,
        smallButtons,
        stageHeight: stageRect ? Math.round(stageRect.height) : 0,
        footerVisible: Boolean(
          footerRect && btnRect && footerRect.bottom <= window.innerHeight + 2 && btnRect.height >= 44,
        ),
      };
    },
    { hid: hostId, pfx: prefix, lbl: label },
  );
}

async function run() {
  const srv = await startServer();
  const browser = await chromium.launch({ headless: true });
  const consoleErrors = [];
  const pageErrors = [];

  try {
    const context = await browser.newContext({ locale: 'ar' });
    const page = await context.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(String(err)));

    const report = {
      screenChecks: 0,
      axe: {},
      interactions: {},
    };

    // 1. Multi-viewport sweep across ALL screens of L3, L4, L5, and Cars Preview at 390x844
    //    + sample screens across 320x568, 1366x768, and 568x320 landscape
    for (const lesson of LESSONS) {
      for (const vp of VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        const indices =
          vp.name === '390x844'
            ? Array.from({ length: lesson.count }, (_, k) => k)
            : lesson.sampleScreens;

        for (const i of indices) {
          await page.goto(`${srv.url}/#/g1/${lesson.slug}?slide=${i}`, {
            waitUntil: 'networkidle',
          });
          await page.waitForSelector(`#${lesson.hostId}[data-g1-ready="true"]`);
          if (lesson.slug === 'cars-preview') {
            await page.waitForSelector(`#${lesson.prefix}-slide-badge`);
          } else {
            await page.waitForSelector(
              `#${lesson.prefix}-slide-badge:has-text("${i + 1} / ${lesson.count}")`,
            );
          }

          const label = `${lesson.slug}-s${String(i + 1).padStart(2, '0')}-${vp.name}`;
          const m = await inspectMetrics(page, lesson.hostId, lesson.prefix, label);
          report.screenChecks += 1;

          assert.equal(m.lang, 'ar', `lang on ${label}`);
          assert.equal(m.dir, 'rtl', `dir on ${label}`);
          assert.equal(m.unifiedClass, true, `Expected unified LessonLayout on ${label}`);
          assert.equal(m.nativeSelects, 0, `Unexpected <select> on ${label}`);
          assert.equal(
            m.hOverflow,
            false,
            `Horizontal overflow on ${label}: ${m.scrollWidth} > ${m.clientWidth}`,
          );
          assert.equal(
            m.smallButtons.length,
            0,
            `Touch target <44px on ${label}: ${JSON.stringify(m.smallButtons)}`,
          );
          assert.ok(m.footerVisible, `Footer CTA clipped/hidden on ${label}`);
          assert.ok(m.stageHeight >= 110, `Stage too short on ${label}: ${m.stageHeight}px`);

          if (vp.name === '390x844' && lesson.shotScreens.includes(i)) {
            report.axe[label] = await runAxe(page, label);
            await maybeShot(page, `${label}.png`);
          } else if (vp.name === '1366x768' && lesson.shotScreens.includes(i)) {
            await maybeShot(page, `${label}.png`);
          }
        }
      }
    }

    // 2. Functional interactive verification across L3, L4, L5 & Cars Preview on 390x844
    await page.setViewportSize({ width: 390, height: 844 });

    // A) Lesson 3: Flower Vase + DigitTracer + SmartTeacher + Exit
    await page.goto(`${srv.url}/#/g1/u0-lesson3?slide=0`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#g1-numbers45-view[data-g1-ready="true"]');
    await page.locator('.g1n3-flower-item').first().click();
    await page.locator('#g1n3-vase-drop').click();
    report.interactions.l3 = 'Flower vase placement interactive OK';

    // B) Lesson 4: Zero Independent Exit Ticket (slide=11 has noHints: true)
    await page.goto(`${srv.url}/#/g1/u0-lesson4?slide=11`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#g1-zero-view[data-g1-ready="true"]');
    assert.equal(await page.locator('.g1z-helper-toggle').count(), 0, 'Exit ticket must hide helper toggles');
    await page.locator('button[aria-label="زيادة العدد"]').click();
    await page.locator('#g1n4-primary-btn').click();
    await page.waitForSelector('#g1n4-feedback[data-tone="error"]');
    assert.equal(await page.locator('.g1z-visual-helper').count(), 0, 'Exit ticket must keep noHints on wrong attempt');
    await page.locator('button[aria-label="إنقاص العدد"]').click();
    await page.locator('#g1n4-primary-btn').click();
    await page.waitForSelector('#g1n4-feedback[data-tone="correct"]');
    report.interactions.l4 = 'Zero exit ticket noHints + dial wrong->correct OK';

    // C) Lesson 5: Simplified single-grid Cars Explore (6 red) tap-to-count auto-sync + horizontal dial + unclipped 1-row guided cards
    await page.goto(`${srv.url}/#/g1/u0-lesson5?slide=1`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#g1-numbers678-view[data-g1-ready="true"]');
    assert.equal(await page.locator('#g1n5-cars-grid .g1n5-car-tile').count(), 21, 'Expected single 21-car grid');
    assert.equal(await page.locator('.g1n5-row-tab').count(), 0, 'Row tabs must be removed to simplify interaction');
    await maybeShot(page, 'l5-s02-clean-390x844.png');

    // Wrong color tap does not increment count
    await page.locator('#g1n5-cars-grid .g1n5-car-tile[data-car-color="blue"]').first().click();
    assert.equal((await page.locator('#g1n5-cars-tapped-num').textContent()).trim(), '0');

    // Tapping red cars auto-updates BOTH counter and horizontal dial readout
    const redCars = page.locator('#g1n5-cars-grid .g1n5-car-tile[data-car-color="red"]');
    await redCars.nth(0).click();
    await redCars.nth(1).click();
    assert.equal((await page.locator('#g1n5-cars-tapped-num').textContent()).trim(), '2');
    assert.equal((await page.locator('#g1z-dial-readout-l5_explore_red_cars').textContent()).trim(), '2');

    // Verify dial (-, readout, +) aligns horizontally on one row (never stacked vertically)
    const dialAligned = await page.evaluate(() => {
      const m = document.getElementById('g1z-dial-minus-l5_explore_red_cars')?.getBoundingClientRect();
      const r = document.getElementById('g1z-dial-readout-l5_explore_red_cars')?.getBoundingClientRect();
      const p = document.getElementById('g1z-dial-plus-l5_explore_red_cars')?.getBoundingClientRect();
      if (!m || !r || !p) return false;
      return Math.abs(m.top - r.top) < 6 && Math.abs(r.top - p.top) < 6;
    });
    assert.equal(dialAligned, true, 'Expected horizontal dial alignment');

    // Error 1 opens visual halo helper without leaking row arithmetic
    await page.locator('#g1n5-primary-btn').click();
    await page.waitForSelector('#g1z-helper-l5_explore_red_cars');
    assert.equal(await page.locator('#g1n5-cars-grid .g1n5-car-tile.is-helper-target').count(), 4);
    await maybeShot(page, 'l5-s02-err1-390x844.png');

    // Error 2 opens 4 guided cards cleanly on ONE row without wrapping/clipping
    await page.locator('#g1n5-primary-btn').click();
    await page.waitForSelector('#g1z-guided-cards-l5_explore_red_cars .g1n-num-card');
    const guidedCheck = await page.evaluate(() => {
      const stageRect = document.getElementById('g1n5-stage')?.getBoundingClientRect();
      const cards = Array.from(document.querySelectorAll('#g1z-guided-cards-l5_explore_red_cars .g1n-num-card'));
      const rects = cards.map((c) => c.getBoundingClientRect());
      return {
        count: cards.length,
        singleRow: rects.every((r) => Math.abs(r.top - rects[0].top) <= 4),
        unclipped: Boolean(stageRect && rects.every((r) => r.bottom <= stageRect.bottom + 2)),
      };
    });
    assert.equal(guidedCheck.count, 4);
    assert.equal(guidedCheck.singleRow, true, 'Expected all 4 guided cards on a single horizontal row');
    assert.equal(guidedCheck.unclipped, true, 'Expected all 4 guided cards completely visible without bottom clipping');
    await maybeShot(page, 'l5-s02-err2-390x844.png');

    // Tap remaining 4 red cars -> readout reaches 6 automatically -> Check solves cleanly!
    for (let k = 2; k < 6; k += 1) {
      await redCars.nth(k).click();
    }
    assert.equal((await page.locator('#g1n5-cars-tapped-num').textContent()).trim(), '6');
    assert.equal((await page.locator('#g1z-dial-readout-l5_explore_red_cars').textContent()).trim(), '6');
    await page.locator('#g1n5-primary-btn').click();
    await page.waitForSelector('#g1n5-feedback[data-tone="correct"]');

    await page.locator('#g1n5-next-slide').click();
    await page.waitForSelector('#g1n5-slide-badge:has-text("3 / 18")');
    report.interactions.l5 = 'Simplified single-grid Cars Explore (auto-sync + horizontal dial + 1-row cards) OK';

    // D) Cars Preview: Warmup progression -> Question 1 / 3 -> Exit
    await page.goto(`${srv.url}/#/g1/cars-preview?slide=0`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#g1-l5-cars-preview-view[data-g1-ready="true"]');
    await page.waitForSelector('#g1p-slide-badge:has-text("تمهيد")');
    for (let step = 0; step < 3; step += 1) {
      await page.locator('#g1p-primary-btn').click();
      await page.waitForTimeout(160);
    }
    await page.waitForSelector('#g1p-slide-badge:has-text("1 / 3")');
    await maybeShot(page, 'cars-preview-q1-390x844.png');
    await page.locator('#g1p-exit-btn').click();
    await page.waitForURL(/#\/grade\/1\/u0$/);
    report.interactions.carsPreview = 'Cars preview warmup -> Q1 (1 / 3) + Exit OK';

    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
    assert.equal(srv.notFound.length, 0, `404 requests: ${srv.notFound.join(', ')}`);

    console.log('G1_BATCH3_ALL_OK:', JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
    await srv.close();
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
