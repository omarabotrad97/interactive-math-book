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

async function inspectSlideMetrics(page, label) {
  return page.evaluate((lbl) => {
    const doc = document.documentElement;
    const hOverflow = doc.scrollWidth > doc.clientWidth;
    const vOverflow = doc.scrollHeight > window.innerHeight + 2;
    const nativeSelects = document.querySelectorAll('select').length;
    const legacyCount = document.querySelectorAll('#g1-action-row, mark.g1-keyword').length;
    const smallButtons = [];
    document.querySelectorAll('button, [role="button"], a[href]').forEach((el) => {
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
    const scene = document.querySelector('.g1-pilot-scene-wrap');
    const sceneRect = scene?.getBoundingClientRect();
    const footer = document.querySelector('footer');
    const footerRect = footer?.getBoundingClientRect();
    return {
      label: lbl,
      lang: doc.getAttribute('lang'),
      dir: doc.getAttribute('dir'),
      hOverflow,
      vOverflow,
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      scrollHeight: doc.scrollHeight,
      innerHeight: window.innerHeight,
      nativeSelects,
      legacyCount,
      smallButtons,
      sceneHeight: sceneRect ? Math.round(sceneRect.height) : 0,
      scenePct: sceneRect ? Math.round((sceneRect.height / window.innerHeight) * 1000) / 10 : 0,
      footerVisible: footerRect ? footerRect.bottom <= window.innerHeight + 2 : false,
    };
  }, label);
}

const VIEWPORTS = [
  { name: '320x568', width: 320, height: 568 },
  { name: '390x844', width: 390, height: 844 },
  { name: '1366x768', width: 1366, height: 768 },
];

const AXE_SLIDES = new Set([1, 4, 6, 10, 14, 15]);
const SHOT_SLIDES = new Set([1, 4, 6, 10, 13, 14, 15]);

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
      viewportSweep: [],
      axeViolations: {},
      flows: {},
    };

    // 1. Sweep all 16 slides across mobile (320, 390) & desktop (1366)
    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (let i = 0; i < 16; i += 1) {
        await page.goto(`${srv.url}/#/g1/u0-lesson1?slide=${i}`, { waitUntil: 'networkidle' });
        await page.waitForSelector('#g1-position-view[data-g1-ready="true"]');
        await page.waitForSelector('#g1-scene-svg');
        await page.waitForSelector(`#g1-slide-badge:has-text("${i + 1} / 16")`);

        const label = `s${String(i + 1).padStart(2, '0')}-${vp.name}`;
        const m = await inspectSlideMetrics(page, label);
        report.viewportSweep.push(m);

        assert.equal(m.lang, 'ar', `Expected lang=ar on ${label}`);
        assert.equal(m.dir, 'rtl', `Expected dir=rtl on ${label}`);
        assert.equal(m.nativeSelects, 0, `Unexpected native <select> on ${label}`);
        assert.equal(m.legacyCount, 0, `Legacy DOM leaked on ${label}`);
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
        assert.ok(m.footerVisible, `Footer clipped/scrolled below fold on ${label}`);
        assert.ok(m.sceneHeight >= 140, `Scene too small on ${label}: ${m.sceneHeight}px`);

        if (vp.name === '390x844' && AXE_SLIDES.has(i)) {
          report.axeViolations[label] = await runAxe(page, label);
        }
        if ((vp.name === '390x844' || vp.name === '1366x768') && SHOT_SLIDES.has(i)) {
          await maybeShot(page, `${label}.png`);
        }
      }
    }

    // 2. Functional interactive verification across all 6 component families at 390x844
    await page.setViewportSize({ width: 390, height: 844 });

    // A) Slides 2-4 (PositionalSceneSlide): Slide 2 Under + Wrong -> Hint -> Correct -> Slide 3
    await page.goto(`${srv.url}/#/g1/u0-lesson1?slide=1`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#g1-scene-svg');
    await page.click('button[aria-label="القرد فوق الغصن"]');
    await page.click('#g1-primary-check-btn');
    await page.waitForSelector('#g1-feedback[data-tone="hint"]');
    await page.click('#g1-monkey-under');
    await page.click('#g1-primary-check-btn');
    await page.waitForSelector('#g1-feedback[data-tone="correct"]');
    await page.click('#g1-next-action-btn');
    await page.waitForURL(/#\/g1\/u0-lesson1\?slide=2$/);
    await page.click('#g1-bird-front');
    await page.click('#g1-primary-check-btn');
    await page.waitForSelector('#g1-feedback[data-tone="correct"]');
    await page.click('#g1-next-action-btn');
    await page.waitForURL(/#\/g1\/u0-lesson1\?slide=3$/);
    await page.click('#g1-bird-behind');
    await page.click('#g1-primary-check-btn');
    await page.waitForSelector('#g1-feedback[data-tone="correct"]');
    report.flows.positional = 'Slides 2-4 solved & verified';

    // B) Slides 5-6 (DirectionDragSlide): Card tap moves monkey immediately + SVG pointer drag on Slide 5 + ArrowLeft on Slide 6
    await page.click('#g1-next-action-btn');
    await page.waitForURL(/#\/g1\/u0-lesson1\?slide=4$/);
    await page.waitForSelector('#g1-dir-monkey');
    await page.click('button[aria-label="تحريك القرد إلى اليسار"]');
    await page.waitForTimeout(350);
    const leftDragTf = await page.evaluate(() =>
      document.getElementById('g1-monkey-drag-offset')?.getAttribute('transform') || '',
    );
    const leftMatch = /translate\(\s*(-?\d+(?:\.\d+)?)/.exec(leftDragTf);
    assert.ok(leftMatch && Number(leftMatch[1]) < -100, `Expected monkey to glide left on card tap, got ${leftDragTf}`);
    await page.click('#g1-primary-check-btn');
    await page.waitForSelector('#g1-feedback[data-tone="hint"]');
    await page.waitForTimeout(380);
    const resetDragTf = await page.evaluate(() =>
      document.getElementById('g1-monkey-drag-offset')?.getAttribute('transform') || '',
    );
    const resetMatch = /translate\(\s*(-?\d+(?:\.\d+)?)/.exec(resetDragTf);
    assert.ok(resetMatch && Math.abs(Number(resetMatch[1])) < 5, `Expected monkey to glide back to center after wrong check, got ${resetDragTf}`);
    // Real pointer drag on SVG monkey toward right arrow
    const monkeyBox = await page.locator('#g1-dir-monkey').boundingBox();
    assert.ok(monkeyBox, 'Expected monkey SVG boundingBox on Slide 5');
    const mx = monkeyBox.x + monkeyBox.width / 2;
    const my = monkeyBox.y + monkeyBox.height / 2;
    await page.mouse.move(mx, my);
    await page.mouse.down();
    await page.mouse.move(mx + 130, my, { steps: 10 });
    await page.mouse.up();
    await page.waitForSelector('#g1-feedback[data-tone="correct"]');
    await maybeShot(page, 's05-solved-390x844.png');
    await page.click('#g1-next-action-btn');
    await page.waitForURL(/#\/g1\/u0-lesson1\?slide=5$/);
    await page.waitForSelector('#g1-dir-monkey');
    await page.locator('#g1-dir-monkey').focus();
    await page.keyboard.press('ArrowLeft');
    await page.waitForSelector('#g1-feedback[data-tone="correct"]');
    report.flows.directionDrag = 'Slide 5 drag + Slide 6 ArrowLeft solved';

    // C) Slides 7-10 (SpatialCheckChoiceSlide): 4 choices + animal chirp tap + check
    await page.click('#g1-next-action-btn');
    await page.waitForURL(/#\/g1\/u0-lesson1\?slide=6$/);
    await page.waitForSelector('#g1-table-cat');
    await page.click('#g1-table-cat');
    const choiceCount = await page.locator('.g1-pilot-choices button').count();
    assert.equal(choiceCount, 4, 'Expected 4 AnswerCards on Slide 7');
    await page.click('.g1-pilot-choices button:has-text("أَمامَ")');
    await page.click('#g1-primary-check-btn');
    await page.waitForSelector('#g1-feedback[data-tone="correct"]');
    await page.click('#g1-next-action-btn');
    await page.waitForURL(/#\/g1\/u0-lesson1\?slide=7$/);
    await page.click('.g1-pilot-choices button:has-text("خَلْفَ")');
    await page.click('#g1-primary-check-btn');
    await page.waitForSelector('#g1-feedback[data-tone="correct"]');
    await page.click('#g1-next-action-btn');
    await page.waitForURL(/#\/g1\/u0-lesson1\?slide=8$/);
    await page.click('.g1-pilot-choices button:has-text("فَوْقَ")');
    await page.click('#g1-primary-check-btn');
    await page.waitForSelector('#g1-feedback[data-tone="correct"]');
    await page.click('#g1-next-action-btn');
    await page.waitForURL(/#\/g1\/u0-lesson1\?slide=9$/);
    await page.click('.g1-pilot-choices button:has-text("تَحْتَ")');
    await page.click('#g1-primary-check-btn');
    await page.waitForSelector('#g1-feedback[data-tone="correct"]');
    report.flows.spatialChoice = 'Slides 7-10 solved';

    // D) Slides 11-14 (FlowerPathMazeSlide): Wrong bush hint + full 9-step maze on Slide 14
    await page.click('#g1-next-action-btn');
    await page.waitForURL(/#\/g1\/u0-lesson1\?slide=10$/);
    await page.waitForSelector('#g1-scene-svg');
    // Wrong direction first -> hint
    await page.click('#g1-dpad-right');
    await page.waitForSelector('#g1-feedback[data-tone="hint"]');
    // Solve Slide 11: up -> left
    await page.click('#g1-dpad-up');
    await page.waitForTimeout(500);
    await page.click('#g1-dpad-left');
    await page.waitForSelector('#g1-feedback[data-tone="correct"]');

    // Jump to Slide 14 (Full path) and walk all 9 steps to the flower
    await page.goto(`${srv.url}/#/g1/u0-lesson1?slide=13`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#g1-goal-flower');
    const fullPathKeys = [
      'ArrowUp',
      'ArrowLeft',
      'ArrowUp',
      'ArrowUp',
      'ArrowRight',
      'ArrowUp',
      'ArrowRight',
      'ArrowRight',
      'ArrowRight',
    ];
    for (const k of fullPathKeys) {
      await page.keyboard.press(k);
      await page.waitForTimeout(500);
    }
    await page.waitForSelector('#g1-feedback[data-tone="correct"]');
    await maybeShot(page, 's14-bloomed-390x844.png');
    report.flows.flowerMaze = 'Slide 11 wrong-hint + Slide 14 9-step flower finale solved';

    // E) Slide 15 (TalkSummarySlide): Click all 6 concept pills -> completion -> continue
    await page.click('#g1-next-action-btn');
    await page.waitForURL(/#\/g1\/u0-lesson1\?slide=14$/);
    await page.waitForSelector('#g1-talk-above');
    const talkButtons = page.locator('.g1-talk-btn');
    assert.equal(await talkButtons.count(), 6, 'Expected 6 concept pills on Slide 15');
    for (let i = 0; i < 6; i += 1) {
      await talkButtons.nth(i).click();
    }
    await page.waitForSelector('#g1-feedback[data-tone="correct"]');
    await maybeShot(page, 's15-all6-390x844.png');
    report.flows.talkSummary = 'Slide 15 all 6 concepts explored';

    // F) Slide 16 (HomeActivitySlide): Demo + 4 guided rounds -> LessonCompletion
    await page.click('#g1-next-action-btn');
    await page.waitForURL(/#\/g1\/u0-lesson1\?slide=15$/);
    await page.waitForSelector('#g1-home-monkey');
    await page.click('#g1-home-demo-btn');
    await page.waitForSelector('#g1-feedback[data-tone="hint"]');
    const dirBtns = {
      up: 'button:has-text("الأَمامُ")',
      right: 'button:has-text("يَمينٌ")',
      down: 'button:has-text("الْخَلْفُ")',
      left: 'button:has-text("يَسارٌ")',
    };
    const rounds = [
      { dir: 'up', steps: 2 },
      { dir: 'right', steps: 3 },
      { dir: 'down', steps: 1 },
      { dir: 'left', steps: 2 },
    ];
    for (let rIdx = 0; rIdx < rounds.length; rIdx += 1) {
      const r = rounds[rIdx];
      for (let s = 0; s < r.steps; s += 1) {
        await page.click(dirBtns[r.dir]);
        await page.waitForTimeout(420);
      }
      if (rIdx < rounds.length - 1) {
        await page.waitForTimeout(2100);
      }
    }
    await page.waitForSelector('#g1-next-action-btn');
    await page.click('#g1-next-action-btn');
    await page.waitForSelector('button:has-text("إعادة اللعب")');
    await maybeShot(page, 's16-completion-390x844.png');

    // Verify all solved slides persisted cleanly in store
    const stored = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}'),
    );
    report.flows.homeActivityAndCompletion = {
      completedSlidesCount: (stored?.grade1?.u0Lesson1?.completedSlides || []).length,
      completedSlides: stored?.grade1?.u0Lesson1?.completedSlides || [],
    };
    assert.ok(
      report.flows.homeActivityAndCompletion.completedSlides.includes('slide-16-home-activity'),
      'Expected slide-16-home-activity persisted',
    );

    // Reload on Slide 16 -> still mounts React LessonLayout without legacy leak
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForSelector('#g1-position-view[data-g1-ready="true"] #g1-home-monkey');
    assert.equal(await page.locator('#g1-action-row, mark.g1-keyword').count(), 0);

    // 3. Real mobile touch-drag regression verification (Chrome Android CDP touch events)
    const touchCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      isMobile: true,
      locale: 'ar',
    });
    const touchPage = await touchCtx.newPage();
    touchPage.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    touchPage.on('pageerror', (err) => pageErrors.push(String(err)));

    const cdp = await touchCtx.newCDPSession(touchPage);
    await touchPage.goto(`${srv.url}/#/g1/u0-lesson1?slide=4`, { waitUntil: 'networkidle' });
    await touchPage.waitForSelector('#g1-dir-monkey');
    await touchPage.evaluate(() => {
      window.__touchCancels = 0;
      window.addEventListener('pointercancel', () => {
        window.__touchCancels += 1;
      }, true);
    });
    const s5Box = await touchPage.locator('#g1-dir-monkey').boundingBox();
    assert.ok(s5Box, 'Expected Slide 5 monkey box in mobile touch context');
    const sx = Math.round(s5Box.x + s5Box.width / 2);
    const sy = Math.round(s5Box.y + s5Box.height / 2);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: sx, y: sy, id: 1 }],
    });
    for (let step = 1; step <= 10; step += 1) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: sx + step * 14, y: sy, id: 1 }],
      });
      await touchPage.waitForTimeout(16);
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await touchPage.waitForSelector('#g1-feedback[data-tone="correct"]', { timeout: 5000 });
    assert.equal(
      await touchPage.evaluate(() => window.__touchCancels),
      0,
      'Slide 5 touch drag must not fire pointercancel',
    );

    // Reset Slide 5 cleanly via Retry button and test mobile AnswerCard taps move monkey immediately on Slide 5 & Slide 6 + Check solves cleanly
    await touchPage.tap('#g1-retry-btn');
    await touchPage.waitForSelector('#g1-feedback[data-tone="idle"]');
    await touchPage.tap('button[aria-label="تحريك القرد إلى اليمين"]');
    await touchPage.waitForTimeout(350);
    const rightCardTf = await touchPage.evaluate(() =>
      document.getElementById('g1-monkey-drag-offset')?.getAttribute('transform') || '',
    );
    const rightMatch = /translate\(\s*(-?\d+(?:\.\d+)?)/.exec(rightCardTf);
    assert.ok(rightMatch && Number(rightMatch[1]) > 100, `Expected monkey to glide right on mobile card tap, got ${rightCardTf}`);
    await maybeShot(touchPage, 's05-card-tap-moved-390x844.png');
    await touchPage.tap('#g1-primary-check-btn');
    await touchPage.waitForSelector('#g1-feedback[data-tone="correct"]', { timeout: 5000 });
    const doneWalkAttr = await touchPage.evaluate(() =>
      document.getElementById('g1-monkey-walker')?.getAttribute('data-walk'),
    );
    assert.equal(doneWalkAttr, 'right-done', 'Expected right-done state after checking right selection');

    // Slide 6 SVG right/left arrow tap via real CDP touch event on #g1-dir-left
    await touchPage.goto(`${srv.url}/#/g1/u0-lesson1?slide=5`, { waitUntil: 'networkidle' });
    await touchPage.waitForSelector('#g1-dir-left');
    const s6ArrowBox = await touchPage.locator('#g1-dir-left').boundingBox();
    assert.ok(s6ArrowBox, 'Expected Slide 6 left SVG arrow box');
    const ax = Math.round(s6ArrowBox.x + s6ArrowBox.width / 2);
    const ay = Math.round(s6ArrowBox.y + s6ArrowBox.height / 2);
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: ax, y: ay, id: 3 }],
    });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await touchPage.waitForSelector('#g1-feedback[data-tone="correct"]', { timeout: 5000 });

    await touchPage.goto(`${srv.url}/#/g1/u0-lesson1?slide=15`, { waitUntil: 'networkidle' });
    await touchPage.waitForSelector('#g1-home-monkey');
    await touchPage.evaluate(() => {
      window.__s16Cancels = 0;
      window.addEventListener('pointercancel', () => {
        window.__s16Cancels += 1;
      }, true);
    });
    const s16Box = await touchPage.locator('#g1-home-monkey').boundingBox();
    assert.ok(s16Box, 'Expected Slide 16 monkey box in mobile touch context');
    const hx = Math.round(s16Box.x + s16Box.width / 2);
    const hy = Math.round(s16Box.y + s16Box.height / 2);
    let movedOnTouch = false;
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: hx, y: hy, id: 2 }],
    });
    for (let step = 1; step <= 8; step += 1) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: hx + step * 10, y: hy, id: 2 }],
      });
      await touchPage.waitForTimeout(16);
      if (step === 6) {
        const tf = await touchPage.evaluate(() =>
          document.getElementById('g1-home-monkey-pos')?.getAttribute('transform'),
        );
        if (tf && tf !== 'translate(320.0 224.0)' && tf !== 'translate(320 224)') {
          movedOnTouch = true;
        }
      }
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    assert.ok(movedOnTouch, 'Slide 16 monkey must move smoothly under real touchMove');
    assert.equal(
      await touchPage.evaluate(() => window.__s16Cancels),
      0,
      'Slide 16 touch drag must not fire pointercancel',
    );
    await touchCtx.close();
    report.flows.mobileTouchDrag = 'Slide 5 & Slide 16 CDP real touch drag OK (0 pointercancel)';

    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
    assert.equal(srv.notFound.length, 0, `404 requests: ${srv.notFound.join(', ')}`);

    console.log('G1_LESSON1_ALL_SLIDES_OK:', JSON.stringify(report.flows, null, 2));
    console.log('AXE_SCORES:', JSON.stringify(report.axeViolations));
  } finally {
    await browser.close();
    await srv.close();
  }
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
