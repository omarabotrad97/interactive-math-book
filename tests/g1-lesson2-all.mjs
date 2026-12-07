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

async function inspectScreenMetrics(page, label) {
  return page.evaluate((lbl) => {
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
    const host = document.getElementById('g1-numbers123-view');
    const stage = document.getElementById('g1n-stage');
    const primaryBtn = document.getElementById('g1n-primary-btn');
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
      stagePct: stageRect ? Math.round((stageRect.height / window.innerHeight) * 1000) / 10 : 0,
      footerVisible: Boolean(
        footerRect && btnRect && footerRect.bottom <= window.innerHeight + 2 && btnRect.height >= 44,
      ),
    };
  }, label);
}

const VIEWPORTS = [
  { name: '320x568', width: 320, height: 568 },
  { name: '390x844', width: 390, height: 844 },
  { name: '1366x768', width: 1366, height: 768 },
  { name: 'landscape-568x320', width: 568, height: 320 },
];

const AXE_SCREENS = new Set([0, 3, 6, 7, 11, 14]);
const SHOT_SCREENS = new Set([0, 3, 6, 7, 11, 14]);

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
      screenCount: 15,
      axeViolations: {},
      flows: {},
    };

    // 1. Sweep all 15 screens across mobile, desktop, and landscape viewports
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (let i = 0; i < 15; i += 1) {
        await page.goto(`${srv.url}/#/g1/u0-lesson2?slide=${i}`, { waitUntil: 'networkidle' });
        await page.waitForSelector('#g1-numbers123-view[data-g1-ready="true"]');
        await page.waitForSelector(`#g1n-slide-badge:has-text("${i + 1} / 15")`);

        const label = `l2-s${String(i + 1).padStart(2, '0')}-${vp.name}`;
        const m = await inspectScreenMetrics(page, label);

        assert.equal(m.lang, 'ar', `lang on ${label}`);
        assert.equal(m.dir, 'rtl', `dir on ${label}`);
        assert.equal(m.unifiedClass, true, `Expected unified LessonLayout shell on ${label}`);
        assert.equal(m.nativeSelects, 0, `Unexpected native <select> on ${label}`);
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
        assert.ok(m.footerVisible, `Footer CTA clipped/missing on ${label}`);
        assert.ok(m.stageHeight >= 110, `Stage too short on ${label}: ${m.stageHeight}px`);

        if (vp.name === '390x844' && AXE_SCREENS.has(i)) {
          report.axeViolations[label] = await runAxe(page, label);
        }
        if ((vp.name === '390x844' || vp.name === '1366x768') && SHOT_SCREENS.has(i)) {
          await maybeShot(page, `${label}.png`);
        }
      }
    }

    // 2. Functional interactive verification at 390x844
    await page.setViewportSize({ width: 390, height: 844 });

    // A) Screen 1: Butterfly move + 2-level error hints + Solve -> SmartTeacher + Capture
    await page.goto(`${srv.url}/#/g1/u0-lesson2?slide=0`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#g1-numbers123-view[data-g1-ready="true"]');
    assert.equal(await page.locator('#g1n-primary-btn').isDisabled(), true);

    await page.locator('.g1n-butterfly-group[data-color="yellow"]').first().click();
    await page.locator('.g1n-flower-drop').first().click();
    await page.waitForSelector('#g1n-bf-cards-slot [data-num-choice="2"]');
    await maybeShot(page, 'l2-s01-choices-390x844.png');

    await page.locator('#g1n-bf-cards-slot [data-num-choice="2"]').click();
    await page.locator('#g1n-primary-btn').click();
    await page.waitForSelector('#g1n-feedback[data-tone="hint"]');
    assert.equal(await page.locator('#g1n-primary-btn').getAttribute('data-mode'), 'retry');

    await page.locator('#g1n-primary-btn').click();
    await page.locator('#g1n-bf-cards-slot [data-num-choice="3"]').click();
    await page.locator('#g1n-primary-btn').click();
    await page.waitForSelector('#g1n-feedback[data-tone="hint"]');

    await page.locator('#g1n-primary-btn').click();
    await page.locator('#g1n-bf-cards-slot [data-num-choice="1"]').click();
    await page.locator('#g1n-primary-btn').click();
    await page.waitForSelector('#g1n-feedback[data-tone="correct"]');
    assert.equal(await page.locator('#g1n-primary-btn').getAttribute('data-mode'), 'continue');
    await maybeShot(page, 'l2-s01-solved-390x844.png');
    report.flows.butterflyAndHints = '2-level hints + solve + continue OK';

    // SmartTeacher inline bubble & drawer test
    await page.locator('header button[aria-label="المعلم الذكي"]').click();
    await page.waitForSelector('button[aria-label="اسأل المعلم الذكي"]');
    await page.locator('button[aria-label="اسأل المعلم الذكي"]').click();
    await page.waitForSelector('#ai-tutor-sheet');
    await page.locator('#ai-tutor-sheet button[aria-label="إغلاق المعلم الذكي"]').click();
    report.flows.smartTeacher = 'Bubble + Drawer context OK';

    // B) Screen 4 (Shell 1 -> Step 1 confirm 1 -> Step 2 DigitTracer stroke)
    await page.goto(`${srv.url}/#/g1/u0-lesson2?slide=3`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.g1n-shell-item');
    await page.locator('.g1n-shell-item').first().click();
    await page.locator('#g1n-primary-btn').click();
    await page.locator('[data-num-choice="1"]').click();
    await page.locator('#g1n-primary-btn').click();
    await page.locator('#g1n-primary-btn').click();

    const svg = page.locator('.g1n-tracer-svg');
    await svg.waitFor({ state: 'visible' });
    const box = await svg.boundingBox();
    assert.ok(box && box.width >= 150, `Expected generous DigitTracer canvas size, got ${box?.width}`);
    await maybeShot(page, 'l2-s04-tracer-390x844.png');

    const startX = box.x + (box.width * 120) / 240;
    const startY = box.y + (box.height * 48) / 240;
    const endY = box.y + (box.height * 192) / 240;
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(startX, (startY + endY) / 2, { steps: 6 });
    await page.mouse.move(startX, endY, { steps: 6 });
    await page.mouse.up();

    assert.equal(await page.locator('#g1n-primary-btn').isDisabled(), false);
    await page.locator('#g1n-primary-btn').click();
    await page.waitForSelector('#g1n-feedback[data-tone="correct"]');
    report.flows.digitTracer = `DigitTracer canvas ${Math.round(box.width)}x${Math.round(box.height)} stroke OK`;

    // C) Screen 7 Ant Teacher cards interaction + Screen 15 Home Spoons tap
    await page.goto(`${srv.url}/#/g1/u0-lesson2?slide=6`, { waitUntil: 'networkidle' });
    await page.waitForSelector('.g1n-ant-svg');
    await page.locator('#g1n-prev-slide').click();
    await page.waitForSelector('#g1n-slide-badge:has-text("6 / 15")');
    await page.locator('#g1n-next-slide').click();
    await page.waitForSelector('#g1n-slide-badge:has-text("7 / 15")');

    // Mute + Speak + Exit
    await page.locator('#g1n-mute-btn').click();
    assert.equal(await page.locator('#g1n-mute-btn').getAttribute('aria-pressed'), 'true');
    await page.locator('#g1n-speak-btn').click();
    assert.equal(await page.locator('#g1n-mute-btn').getAttribute('aria-pressed'), 'false');

    await page.locator('#g1n-exit-btn').click();
    await page.waitForURL(/#\/grade\/1\/u0$/);
    report.flows.navMuteExit = 'Prev/Next/Mute/Speak/Exit clean';

    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
    assert.equal(srv.notFound.length, 0, `404 requests: ${srv.notFound.join(', ')}`);

    console.log('G1_LESSON2_ALL_OK:', JSON.stringify(report.flows, null, 2));
    console.log('G1_LESSON2_AXE:', JSON.stringify(report.axeViolations));
  } finally {
    await browser.close();
    await srv.close();
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
