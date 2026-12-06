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
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
      res.end(buf);
    });
  });
  return new Promise((resolve) => {
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      resolve({ url: `http://127.0.0.1:${addr.port}`, notFound, close: () => new Promise((r) => srv.close(r)) });
    });
  });
}

async function runAxe(page, label) {
  await page.addScriptTag({ content: axeCore.source });
  const results = await page.evaluate(async () => {
    return window.axe.run(document, {
      rules: {
        region: { enabled: false },
      },
    });
  });
  const blocking = results.violations.filter((v) => v.impact === 'critical' || v.impact === 'serious');
  if (blocking.length > 0) {
    console.error(`AXE_VIOLATIONS [${label}]:`, JSON.stringify(blocking.map((b) => ({ id: b.id, impact: b.impact, nodes: b.nodes.map((n) => n.html) })), null, 2));
  }
  assert.equal(blocking.length, 0, `Critical/Serious axe violations on ${label}: ${blocking.map((b) => b.id).join(', ')}`);
  return results.violations.length;
}

async function checkLayoutAndTargets(page, label, requirePrimaryFooterVisible = false) {
  return page.evaluate(({ lbl, checkFooterBtn }) => {
    const doc = document.documentElement;
    const hOverflow = doc.scrollWidth > doc.clientWidth;
    const lang = doc.getAttribute('lang');
    const dir = doc.getAttribute('dir');
    const nativeSelects = document.querySelectorAll('select').length;

    const smallButtons = [];
    document.querySelectorAll('button, [role="button"], a[href]').forEach((el) => {
      if (el.classList.contains('sr-only')) return;
      const st = window.getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden') return;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      if (r.width < 43.5 || r.height < 43.5) {
        smallButtons.push({
          text: (el.textContent || el.getAttribute('aria-label') || el.id || el.tagName).trim().slice(0, 40),
          w: Math.round(r.width),
          h: Math.round(r.height),
        });
      }
    });

    let footerBtnCheck = null;
    if (checkFooterBtn) {
      const btn = document.getElementById('g1-primary-check-btn') || document.getElementById('g1-next-action-btn');
      if (!btn) {
        footerBtnCheck = { present: false, visibleInView: false };
      } else {
        const r = btn.getBoundingClientRect();
        footerBtnCheck = {
          present: true,
          visibleInView: r.width > 0 && r.height >= 44 && r.top >= 0 && r.bottom <= window.innerHeight + 1,
          top: Math.round(r.top),
          bottom: Math.round(r.bottom),
          vh: window.innerHeight,
        };
      }
    }

    return {
      label: lbl,
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      hOverflow,
      lang,
      dir,
      nativeSelects,
      smallButtons,
      footerBtnCheck,
    };
  }, { lbl: label, checkFooterBtn: requirePrimaryFooterVisible });
}

async function maybeShot(page, name) {
  if (!SHOT_DIR) return;
  fs.mkdirSync(SHOT_DIR, { recursive: true });
  await page.screenshot({ path: path.join(SHOT_DIR, name) });
}

const VIEWPORTS = [
  { name: '320x568', width: 320, height: 568 },
  { name: '360x800', width: 360, height: 800 },
  { name: '390x844', width: 390, height: 844 },
  { name: '768x1024', width: 768, height: 1024 },
  { name: '1366x768', width: 1366, height: 768 },
  { name: '1920x1080', width: 1920, height: 1080 },
  { name: 'landscape-568x320', width: 568, height: 320 },
];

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

    const report = { home: [], pilot: [], axe: {}, pilotFlow: {} };

    // 1. Home Page across all 6 required viewports + landscape
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`${srv.url}/#/grades`, { waitUntil: 'networkidle' });
      await page.waitForSelector('#grades-grid');
      const res = await checkLayoutAndTargets(page, `home-${vp.name}`, false);
      report.home.push(res);
      assert.equal(res.lang, 'ar');
      assert.equal(res.dir, 'rtl');
      assert.equal(res.nativeSelects, 0);
      assert.equal(res.hOverflow, false, `Horizontal overflow on home-${vp.name}: ${res.scrollWidth} > ${res.clientWidth}`);
      assert.equal(res.smallButtons.length, 0, `Touch targets < 44px on home-${vp.name}: ${JSON.stringify(res.smallButtons)}`);

      if (vp.name === '320x568') await maybeShot(page, 'home-320.png');
      if (vp.name === '1366x768') await maybeShot(page, 'home-1366.png');
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${srv.url}/#/grades`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#grades-grid');
    report.axe.home = await runAxe(page, 'home-390');
    await page.click('[data-open-grade="grade1"]');
    await page.waitForURL(/#\/grade\/1$/);
    await page.click('text=الوحدة التمهيدية');
    await page.waitForURL(/#\/grade\/1\/u0$/);
    report.axe.catalogExpanded = await runAxe(page, 'home-expanded-390');
    await maybeShot(page, 'home-grade1-open-390.png');

    // 2. Grade 1 Pilot Slide 1 across all 6 viewports + landscape 568x320
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`${srv.url}/#/g1/u0-lesson1`, { waitUntil: 'networkidle' });
      await page.waitForSelector('#g1-position-view[data-g1-ready="true"]');
      await page.waitForSelector('#g1-scene-svg');
      const res = await checkLayoutAndTargets(page, `pilot-${vp.name}`, true);
      report.pilot.push(res);
      assert.equal(res.hOverflow, false, `Horizontal overflow on pilot-${vp.name}: ${res.scrollWidth} > ${res.clientWidth}`);
      assert.equal(res.smallButtons.length, 0, `Touch targets < 44px on pilot-${vp.name}: ${JSON.stringify(res.smallButtons)}`);
      assert.ok(res.footerBtnCheck?.visibleInView, `Primary footer CTA clipped/hidden on pilot-${vp.name}: ${JSON.stringify(res.footerBtnCheck)}`);

      if (vp.name === '320x568') await maybeShot(page, 'pilot-320.png');
      if (vp.name === '390x844') await maybeShot(page, 'pilot-390.png');
      if (vp.name === '1366x768') await maybeShot(page, 'pilot-1366.png');
      if (vp.name === 'landscape-568x320') await maybeShot(page, 'pilot-landscape-568x320.png');
    }

    // 3. Interactive Pilot Slide Flow + SmartTeacher + Axe
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${srv.url}/#/g1/u0-lesson1`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#g1-position-view[data-g1-ready="true"]');
    await page.waitForSelector('#g1-scene-svg');
    report.axe.pilotInitial = await runAxe(page, 'pilot-initial-390');

    // Wrong choice via ground monkey SVG click -> Check -> hint feedback + bubble
    await page.click('#g1-monkey-ground');
    await page.click('#g1-primary-check-btn');
    await page.waitForSelector('#g1-feedback[data-tone="hint"]');
    await page.waitForSelector('[data-answer-state="wrong"]');
    const wrongFooterRes = await checkLayoutAndTargets(page, 'pilot-wrong-390', true);
    assert.ok(wrongFooterRes.footerBtnCheck?.visibleInView, 'Primary button must stay visible even when FeedbackPanel shows');
    await maybeShot(page, 'pilot-wrong-hint-390.png');

    // Correct choice via branch AnswerCard -> Check -> correct feedback + happy mood + store persisted
    await page.click('button[aria-label="القرد فوق الغصن"]');
    await page.click('#g1-primary-check-btn');
    await page.waitForSelector('#g1-feedback[data-tone="correct"]');
    await page.waitForSelector('[data-answer-state="correct"]');
    await page.waitForSelector('#g1-next-action-btn');
    report.pilotFlow = await page.evaluate(() => {
      const bm = document.getElementById('g1-monkey-branch');
      const stored = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
      return {
        monkeyMood: bm?.getAttribute('data-mood'),
        completedSlides: stored?.grade1?.u0Lesson1?.completedSlides || [],
      };
    });
    assert.equal(report.pilotFlow.monkeyMood, 'happy');
    assert.ok(report.pilotFlow.completedSlides.includes('slide-01-above'), 'Pilot slide completion persisted to store');
    await maybeShot(page, 'pilot-solved-390.png');
    report.axe.pilotSolved = await runAxe(page, 'pilot-solved-390');

    // Open SmartTeacher from inline bubble
    await page.click('button[aria-label="اسأل المعلم الذكي"]');
    await page.waitForSelector('#ai-tutor-sheet');
    await page.waitForTimeout(260);
    const tutorCheck = await checkLayoutAndTargets(page, 'smart-teacher-390', false);
    assert.equal(tutorCheck.hOverflow, false, 'SmartTeacher horizontal overflow at 390px');
    report.axe.smartTeacher = await runAxe(page, 'smart-teacher-390');
    await maybeShot(page, 'smart-teacher-390.png');
    await page.click('#ai-tutor-sheet button[aria-label="إغلاق المعلم الذكي"]');
    await page.waitForTimeout(260);

    // Advance from Pilot Slide 1 -> Slide 2 cleanly
    await page.click('#g1-next-action-btn');
    await page.waitForURL(/#\/g1\/u0-lesson1\?slide=1$/);
    await page.waitForSelector('#g1-position-view[data-g1-ready="true"]');
    await page.waitForSelector('#g1-slide-badge:has-text("2 / 16")');

    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
    assert.equal(srv.notFound.length, 0, `404 requests: ${srv.notFound.join(', ')}`);

    console.log('PHASE1_UI_AUDIT_OK:', JSON.stringify(report, null, 2));
  } finally {
    await browser.close();
    await srv.close();
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
