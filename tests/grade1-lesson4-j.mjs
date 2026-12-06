import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const AXE_PATH = path.join(ROOT, 'node_modules', 'axe-core', 'axe.js');
const OUTPUT_DIR =
  process.env.BOOK_AUDIT_DIR ||
  path.join(os.tmpdir(), 'book-stage-j-audit');
const SHOTS_DIR = path.join(OUTPUT_DIR, 'screenshots');

const VIEWPORTS = [
  { name: 'compact-320', width: 320, height: 568, mobile: true },
  { name: 'android-360', width: 360, height: 640, mobile: true },
  { name: 'ios-se-375', width: 375, height: 667, mobile: true },
  { name: 'modern-390', width: 390, height: 844, mobile: true },
  { name: 'tablet-768', width: 768, height: 1024, mobile: false },
  { name: 'desktop-1280', width: 1280, height: 800, mobile: false }
];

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
  '.woff': 'font/woff',
  '.ttf': 'font/ttf'
};

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const notFoundUrls = [];
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (urlPath === '/api/ai/health') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: true, configured: false, localStatic: true }));
        return;
      }
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      const fullPath = path.resolve(ROOT, rel);
      if (!fullPath.startsWith(ROOT)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      fs.readFile(fullPath, (err, buf) => {
        if (err) {
          if (rel === 'favicon.ico') {
            res.writeHead(204);
            res.end();
            return;
          }
          notFoundUrls.push(urlPath);
          console.error('STATIC_404:', req.url, fullPath);
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        const ext = path.extname(fullPath).toLowerCase();
        res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
        res.end(buf);
      });
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}`, notFoundUrls });
    });
  });
}

function attachErrorCollectors(page) {
  const errors = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`);
  });
  return errors;
}

async function installSpeechSpy(page) {
  await page.addInitScript(() => {
    window.__jUtterances = [];
    window.__jCancelCount = 0;
    const listeners = {};
    const synthMock = {
      speaking: false,
      paused: false,
      pending: false,
      getVoices() {
        return [{ name: 'Jordan Arabic', lang: 'ar-JO', default: true, localService: true }];
      },
      speak(utt) {
        window.__jUtterances.push(String((utt && utt.text) || ''));
        synthMock.speaking = true;
        setTimeout(() => {
          synthMock.speaking = false;
          if (utt && typeof utt.onend === 'function') {
            try {
              utt.onend({});
            } catch (_) {
              /* ignore */
            }
          }
        }, 25);
      },
      cancel() {
        window.__jCancelCount += 1;
        synthMock.speaking = false;
      },
      pause() {},
      resume() {},
      addEventListener(t, fn) {
        listeners[t] = fn;
      },
      removeEventListener() {}
    };
    try {
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, get: () => synthMock });
    } catch (_) {
      window.speechSynthesis = synthMock;
    }
    window.SpeechSynthesisUtterance = function MockUtt(text) {
      this.text = text;
      this.lang = 'ar-JO';
    };
  });
}

async function drawTracerPolyline(page, tracerSelector, viewBoxPoints, stepsPerSeg = 4) {
  const svgLoc = page.locator(`${tracerSelector} .g1n-tracer-svg`);
  const box = await svgLoc.boundingBox();
  assert.ok(box && box.width > 40, `Expected visible tracer SVG for ${tracerSelector}`);
  const toScreen = ([vx, vy]) => [box.x + (vx / 240) * box.width, box.y + (vy / 240) * box.height];
  const pts = viewBoxPoints.map(toScreen);
  await page.mouse.move(pts[0][0], pts[0][1]);
  await page.mouse.down();
  for (let i = 1; i < pts.length; i += 1) {
    await page.mouse.move(pts[i][0], pts[i][1], { steps: stepsPerSeg });
  }
  await page.mouse.up();
  await page.waitForTimeout(100);
}

/* Counter-clockwise textbook oval matching p.14 diagram (starts top-right 144,58) */
const ZERO_GOOD_PATH = [
  [144, 58],
  [120, 48],
  [90, 62],
  [72, 120],
  [84, 168],
  [120, 192],
  [154, 168],
  [168, 120],
  [156, 78]
];

const FOUR_GOOD_PATH_1 = [
  [84, 48],
  [84, 134],
  [180, 134]
];
const FOUR_GOOD_PATH_2 = [
  [148, 76],
  [148, 192]
];
const ONE_GOOD_PATH = [
  [120, 48],
  [120, 192]
];
const TWO_GOOD_PATH = [
  [74, 84],
  [102, 50],
  [148, 56],
  [166, 92],
  [136, 136],
  [96, 172],
  [76, 192],
  [124, 192],
  [168, 192]
];
const FIVE_STROKE_1 = [
  [92, 48],
  [130, 48],
  [164, 48]
];
const FIVE_STROKE_2 = [
  [90, 50],
  [78, 110],
  [126, 102],
  [166, 136],
  [152, 178],
  [106, 193],
  [68, 168]
];

async function measureViewportSlideLayout(page, viewport, slideIndex) {
  return page.evaluate(
    ({ vpWidth, vpHeight, idx }) => {
      const host = document.getElementById('g1-zero-view');
      const badge = document.getElementById('g1n4-slide-badge')?.textContent?.trim() || '';
      const rootDir = getComputedStyle(document.documentElement).direction;
      const overflowPx = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
      const stage = document.getElementById('g1n4-stage');
      const app = document.getElementById('g1n4-app');
      const stageScrollH = stage ? stage.scrollHeight : 0;
      const stageClientH = stage ? stage.clientHeight : 0;
      const stageInnerScrollDiff = Math.max(0, stageScrollH - stageClientH);
      const appScrollH = app ? app.scrollHeight : 0;
      const scrollRatio = Number((Math.max(appScrollH, document.documentElement.scrollHeight) / vpHeight).toFixed(3));

      const isVisible = (el) => {
        if (!el || el.closest('[hidden]')) return false;
        const cs = getComputedStyle(el);
        if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0;
      };

      const htmlTargets = Array.from(host.querySelectorAll('button, a, [role="button"]')).filter(
        (el) => !(el instanceof SVGElement) && isVisible(el)
      );
      const smallHtml = [];
      htmlTargets.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width < 43.5 || r.height < 43.5) {
          smallHtml.push({ id: el.id || el.className, w: Math.round(r.width), h: Math.round(r.height) });
        }
      });

      const svgTargets = Array.from(host.querySelectorAll('svg [role="button"], svg [tabindex="0"]')).filter((el) =>
        isVisible(el)
      );
      const smallSvg = [];
      svgTargets.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width < 43.5 || r.height < 43.5) {
          smallSvg.push({ cls: el.getAttribute('class'), w: Math.round(r.width), h: Math.round(r.height) });
        }
      });

      /* Pairwise overlap check on interactive stage siblings */
      const interactiveStage = Array.from(stage.querySelectorAll('button, [role="button"], .g1z-dial-readout')).filter(
        isVisible
      );
      let overlapCount = 0;
      for (let i = 0; i < interactiveStage.length; i += 1) {
        const a = interactiveStage[i].getBoundingClientRect();
        for (let j = i + 1; j < interactiveStage.length; j += 1) {
          if (interactiveStage[i].contains(interactiveStage[j]) || interactiveStage[j].contains(interactiveStage[i])) continue;
          const b = interactiveStage[j].getBoundingClientRect();
          const ix = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
          const iy = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
          if (ix > 4 && iy > 4) overlapCount += 1;
        }
      }

      /* Clipped check inside host & stage vertical bounds (anti-scroll/clipping across canvases and buttons) */
      const stageRect = stage ? stage.getBoundingClientRect() : null;
      const checkElements = Array.from(
        stage.querySelectorAll('button, [role="button"], .g1z-dial-readout, .g1n-tracer-board, canvas')
      ).filter(isVisible);
      let clippedCount = 0;
      const stageClipped = [];
      checkElements.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.left < -1 || r.right > vpWidth + 1 || r.top < -1 || r.bottom > vpHeight + 1) {
          clippedCount += 1;
        }
        if (stageRect && (r.top < stageRect.top - 1 || r.bottom > stageRect.bottom + 1)) {
          stageClipped.push({
            tag: el.tagName,
            cls: el.className,
            top: Math.round(r.top),
            bottom: Math.round(r.bottom),
            stageBottom: Math.round(stageRect.bottom)
          });
        }
      });

      const primaryBtn = document.getElementById('g1n4-primary-btn');
      const ctaRect = primaryBtn ? primaryBtn.getBoundingClientRect() : null;
      const ctaOk = Boolean(
        primaryBtn &&
          isVisible(primaryBtn) &&
          ctaRect.bottom <= vpHeight + 2 &&
          ctaRect.height >= 44 &&
          ctaRect.left >= 0 &&
          ctaRect.right <= vpWidth + 1
      );

      /* WCAG 2.5.3 label parity check on active G1NumberCards & labeled buttons */
      let wcag253Ok = true;
      host.querySelectorAll('.g1n-num-card').forEach((btn) => {
        const al = btn.getAttribute('aria-label') || '';
        const bdi = btn.querySelector('bdi')?.textContent?.trim() || '';
        if (bdi && !al.includes(bdi)) wcag253Ok = false;
      });

      return {
        slideIndex: idx,
        vpWidth,
        vpHeight,
        identityOk: document.body.dataset.view === 'g1_lesson4' && !host.hidden && badge === `${idx + 1} / 13`,
        rtlOk: rootDir === 'rtl' && document.documentElement.dir === 'rtl',
        overflowPx,
        smallHtmlCount: smallHtml.length,
        smallHtml,
        smallSvgCount: smallSvg.length,
        smallSvg,
        overlapCount,
        clippedCount,
        stageClippedCount: stageClipped.length,
        stageClipped,
        ctaOk,
        scrollRatio,
        stageScrollH,
        stageInnerScrollDiff,
        wcag253Ok
      };
    },
    { vpWidth: viewport.width, vpHeight: viewport.height, idx: slideIndex }
  );
}

async function main() {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.mkdirSync(SHOTS_DIR, { recursive: true });

  const { server, baseUrl, notFoundUrls } = await startStaticServer();
  const browser = await chromium.launch({ headless: true });
  const report = {
    timestamp: new Date().toISOString(),
    outputDir: OUTPUT_DIR,
    passed: [],
    matrixRows: [],
    screenshots: []
  };

  try {
    /* TEST 1: Catalog Availability, Registry, Digit '0' Resolve, Routes */
    {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);
      await page.goto(`${baseUrl}/index.html?view=g1_u0_sections`, { waitUntil: 'load' });

      const initChecks = await page.evaluate(() => {
        const l4Row = document.querySelector('.duo-lesson-row[data-curriculum-id="g1_u0_l4"]');
        const l5Row = document.querySelector('.duo-lesson-row[data-curriculum-id="g1_u0_l5"]');
        const l6Row = document.querySelector('.duo-lesson-row[data-curriculum-id="g1_u0_l6"]');
        const ov = window.getGrade1OverviewData();
        const def0 = window.G1DigitDefinitions.get('0');
        const tempHost = document.createElement('div');
        document.body.appendChild(tempHost);
        const tracerZero = window.G1DigitTracer.mount(tempHost, { value: '0', tier: 'guided' });
        const tracerLabel = tempHost.querySelector('.g1n-tracer-title')?.textContent || '';
        const tracerStartX = tracerZero && tempHost.querySelector('.g1n-firefly-core')?.getAttribute('cx');
        if (tracerZero) tracerZero.cleanup();
        tempHost.remove();

        return {
          registryKeys: window.G1LessonRegistry.list().map((e) => e.storeKey),
          hasDigit0: window.G1DigitDefinitions.has('0'),
          def0Word: def0 && def0.word,
          def0StartX: def0 && def0.start && def0.start.x,
          tracerLabel,
          tracerStartX: Number(tracerStartX),
          l4Available: Boolean(l4Row && l4Row.classList.contains('is-available') && !l4Row.classList.contains('is-upcoming')),
          l5Available: Boolean(l5Row && l5Row.classList.contains('is-available') && !l5Row.classList.contains('is-upcoming')),
          l6Upcoming: Boolean(l6Row && l6Row.classList.contains('is-upcoming')),
          ovTotal: ov.total
        };
      });

      assert.deepEqual(initChecks.registryKeys, ['u0Lesson1', 'u0Lesson2', 'u0Lesson3', 'u0Lesson4', 'u0Lesson5']);
      assert.equal(initChecks.hasDigit0, true);
      assert.equal(initChecks.def0Word, 'صِفْرٌ');
      assert.equal(initChecks.def0StartX, 144);
      assert.equal(initChecks.tracerStartX, 144, 'G1DigitTracer with value:"0" must NOT fall back to digit 1');
      assert.equal(initChecks.l4Available, true);
      assert.equal(initChecks.l5Available, true);
      assert.equal(initChecks.l6Upcoming, true);
      assert.equal(initChecks.ovTotal, 73);

      await page.locator('.duo-lesson-row[data-curriculum-id="g1_u0_l4"]').click();
      await page.locator('#g1-zero-view').waitFor({ state: 'visible' });
      assert.equal(await page.evaluate(() => document.body.dataset.view), 'g1_lesson4');
      assert.equal((await page.locator('#g1n4-slide-badge').textContent()).trim(), '1 / 13');
      assert.equal(errors.length, 0, `Test 1 errors: ${errors.join('; ')}`);

      report.passed.push('J.1: Registry, Digit "0" resolution, Catalog card unlocking, and ?view=g1_u0_sections -> L4');
      await ctx.close();
    }

    /* TEST 2: Full End-to-End Student Walkthrough (S1-S13) + Error 1/2 + F5 Resume + Rejected Strokes + noHints + Finish */
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);
      await installSpeechSpy(page);

      await page.goto(`${baseUrl}/index.html?view=g1_u0_l4`, { waitUntil: 'load' });
      await page.locator('#g1-zero-view').waitFor({ state: 'visible' });

      // Slide 1: Warm-up 2 apples -> drag apple 1, keyboard space-tap apple 2 + basket -> empty 0
      const a1Box = await page.locator('[data-item-id="a1"]').boundingBox();
      const bskBox = await page.locator('[data-drop-zone="basket"]').boundingBox();
      await page.mouse.move(a1Box.x + a1Box.width / 2, a1Box.y + a1Box.height / 2);
      await page.mouse.down();
      await page.mouse.move(bskBox.x + bskBox.width / 2, bskBox.y + bskBox.height / 2, { steps: 6 });
      await page.mouse.up();
      await page.waitForTimeout(80);

      await page.locator('[data-item-id="a2"]').focus();
      await page.keyboard.press('Enter');
      await page.waitForTimeout(60);
      await page.locator('[data-drop-zone="basket"]').focus();
      await page.keyboard.press('Space');
      await page.waitForTimeout(80);
      assert.equal((await page.locator('.g1z-status-pill').getAttribute('data-empty')), 'true');
      await page.locator('#g1n4-primary-btn').click(); // تأكيد: العدد 0
      await page.waitForTimeout(60);
      await page.locator('#g1n4-primary-btn').click(); // التالي -> Slide 2
      await page.waitForTimeout(100);

      // Slide 2: أستكشف p.14 - Attempt 1 clean -> Err 1 Visual Helper + F5 Resume -> Err 2 Guided Cards -> Solve
      assert.equal((await page.locator('#g1n4-slide-badge').textContent()).trim(), '2 / 13');
      assert.equal(await page.locator('[data-visual-helper="open"]').count(), 0);
      assert.equal(await page.locator('[data-guided-choices="open"]').count(), 0);

      await page.locator('#g1z-dial-plus-l4_explore_basket').click(); // 1 (wrong)
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(120);
      assert.equal(await page.locator('[data-visual-helper="open"]').count(), 1, 'Err 1 must open visual helper');
      assert.equal(await page.locator('[data-guided-choices="open"]').count(), 0, 'Err 1 must NOT open cards yet');
      const err1Rec = await page.evaluate(() => window.getGrade1LessonStore('u0Lesson4').slideRecords.l4_explore_basket);
      assert.equal(err1Rec.assisted, true, 'assisted must persist immediately at Err 1');

      // Reload (F5) mid-slide and verify visual helper & assisted persisted!
      await page.reload({ waitUntil: 'load' });
      await page.locator('#g1-zero-view').waitFor({ state: 'visible' });
      assert.equal((await page.locator('#g1n4-slide-badge').textContent()).trim(), '2 / 13');
      assert.equal(await page.locator('[data-visual-helper="open"]').count(), 1, 'Visual helper must stay open after F5');

      await page.locator('#g1z-dial-plus-l4_explore_basket').click(); // 2 (wrong)
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(120);
      assert.equal(await page.locator('[data-guided-choices="open"]').count(), 1, 'Err 2 must reveal 3-4 guided cards');
      assert.equal(await page.locator('#g1z-guided-cards-l4_explore_basket .g1n-num-card').count(), 4);
      await page.locator('#g1z-guided-cards-l4_explore_basket .g1n-num-card[data-num-choice="0"]').click();
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      assert.equal(await page.locator('#g1n4-feedback').getAttribute('data-tone'), 'correct');
      await page.locator('#g1n4-primary-btn').click(); // -> Slide 3
      await page.waitForTimeout(100);

      // Slide 3: أتعلم (Single Hero Birdcage 3 -> 2 -> 1 -> 0 with bird flight animation)
      assert.equal((await page.locator('#g1n4-slide-badge').textContent()).trim(), '3 / 13');
      assert.equal(await page.locator('#g1z-single-cage').count(), 1, 'S3 must show single grand cage');
      assert.equal(await page.locator('#g1z-cage-perch-birds [data-perch-bird]').count(), 3);
      assert.equal((await page.locator('#g1z-cage-count-num').textContent()).trim(), '3');
      await page.screenshot({ path: path.join(SHOTS_DIR, 's3-single-cage-3.png') });

      await page.locator('#g1n4-primary-btn').click(); // 3 -> 2
      await page.waitForTimeout(160); // capture while bird 1 is mid-flight out the open door
      assert.equal(await page.locator('#g1z-cage-perch-birds [data-perch-bird]').count(), 2);
      assert.equal((await page.locator('#g1z-cage-count-num').textContent()).trim(), '2');
      assert.equal(await page.locator('#g1z-birds-sky-layer [data-flying="true"]').count(), 1);
      await page.screenshot({ path: path.join(SHOTS_DIR, 's3-single-cage-midflight-2.png') });

      await page.locator('#g1n4-primary-btn').click(); // 2 -> 1
      await page.waitForTimeout(80);
      assert.equal(await page.locator('#g1z-cage-perch-birds [data-perch-bird]').count(), 1);
      assert.equal((await page.locator('#g1z-cage-count-num').textContent()).trim(), '1');

      await page.locator('#g1n4-primary-btn').click(); // 1 -> 0
      await page.waitForTimeout(1150); // allow last bird flight to complete & cage door/sway to settle
      assert.equal(await page.locator('#g1z-cage-perch-birds [data-perch-bird]').count(), 0);
      assert.equal((await page.locator('#g1z-cage-count-num').textContent()).trim(), '0');
      assert.equal(await page.locator('#g1z-birds-sky-layer [data-flying="true"]').count(), 0);
      assert.equal(await page.locator('#g1n4-feedback').getAttribute('data-tone'), 'correct');
      await page.screenshot({ path: path.join(SHOTS_DIR, 's3-single-cage-empty-0.png') });
      await page.locator('#g1n4-primary-btn').click(); // -> Slide 4
      await page.waitForTimeout(100);

      // Slide 4: Guided Writing '0' — verify rejected strokes (too_short, wrong_start, off_track, incomplete) + accepted
      assert.equal((await page.locator('#g1n4-slide-badge').textContent()).trim(), '4 / 13');
      await drawTracerPolyline(page, '#g1z-guided-zero-mount', [[144, 58], [134, 52], [124, 49], [116, 48]], 2);
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(60);
      assert.equal(await page.locator('#g1n4-feedback').getAttribute('data-tone'), 'error', 'Short dot must be rejected');

      await page.locator('#g1z-guided-zero-mount [data-tracer-act="clear"]').click();
      await drawTracerPolyline(page, '#g1z-guided-zero-mount', [[84, 178], [120, 194], [156, 178]], 4);
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(60);
      assert.equal(await page.locator('#g1n4-feedback').getAttribute('data-tone'), 'error', 'Bottom start must be rejected');

      await page.locator('#g1z-guided-zero-mount [data-tracer-act="clear"]').click();
      await drawTracerPolyline(page, '#g1z-guided-zero-mount', [[18, 224], [120, 18], [224, 220]], 4);
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(60);
      assert.equal(await page.locator('#g1n4-feedback').getAttribute('data-tone'), 'error', 'Wild off-track must be rejected');

      await page.locator('#g1z-guided-zero-mount [data-tracer-act="clear"]').click();
      await drawTracerPolyline(page, '#g1z-guided-zero-mount', [[144, 58], [120, 48], [84, 74], [72, 120], [84, 166]], 4);
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(60);
      assert.equal(await page.locator('#g1n4-feedback').getAttribute('data-tone'), 'error', 'Half oval must be rejected');

      await page.locator('#g1z-guided-zero-mount [data-tracer-act="clear"]').click();
      await drawTracerPolyline(page, '#g1z-guided-zero-mount', ZERO_GOOD_PATH, 4);
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      assert.equal(await page.locator('#g1n4-feedback').getAttribute('data-tone'), 'correct');
      await page.locator('#g1n4-primary-btn').click(); // -> Slide 5
      await page.waitForTimeout(100);

      // Slide 5: أتحدث p.14 - Stage 1 rule hidden until 2 balls removed -> Stage 2 confirm
      assert.equal((await page.locator('#g1n4-slide-badge').textContent()).trim(), '5 / 13');
      assert.equal(await page.locator('.g1z-rule-btn').count(), 0, 'Stage 2 rule choices must stay hidden until empty');
      await page.locator('[data-item-id="b1"]').tap();
      await page.locator('[data-drop-zone="tray"]').tap();
      await page.waitForTimeout(60);
      await page.locator('[data-item-id="b2"]').focus();
      await page.keyboard.press('Enter');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(80);
      assert.equal(await page.locator('.g1z-rule-btn').count(), 3);
      await page.locator('.g1z-rule-btn[data-rule-id="remove_all"]').click();
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      assert.equal(await page.locator('#g1n4-feedback').getAttribute('data-tone'), 'correct');
      await page.locator('#g1n4-primary-btn').click(); // -> Slide 6
      await page.waitForTimeout(100);

      // Slide 6: Contrast 0 vs non-empty
      assert.equal((await page.locator('#g1n4-slide-badge').textContent()).trim(), '6 / 13');
      await page.locator('.g1z-pic-card[data-pic-id="c0"]').click();
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(60);
      await page.locator('#g1n4-primary-btn').click(); // -> Slide 7
      await page.waitForTimeout(100);

      // Slide 7: Check 1 (0 oranges + Faded Write 0) - counter starts directly at 0
      assert.equal((await page.locator('#g1n4-slide-badge').textContent()).trim(), '7 / 13');
      assert.equal((await page.locator('#g1z-dial-readout-l4_check_ex1_oranges_zero').textContent()).trim(), '0');
      assert.equal(await page.locator('#g1z-dial-minus-l4_check_ex1_oranges_zero').isDisabled(), true);
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      await drawTracerPolyline(page, '#g1z-tracer-mount-l4_check_ex1_oranges_zero', ZERO_GOOD_PATH, 4);
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      assert.equal(await page.locator('#g1n4-feedback').getAttribute('data-tone'), 'correct');
      await page.locator('#g1n4-primary-btn').click(); // -> Slide 8
      await page.waitForTimeout(100);

      // Slide 8: Check 2 (4 oranges + Faded Write 4)
      assert.equal((await page.locator('#g1n4-slide-badge').textContent()).trim(), '8 / 13');
      for (let i = 0; i < 4; i += 1) await page.locator('#g1z-dial-plus-l4_check_ex2_oranges_four').click();
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      await drawTracerPolyline(page, '#g1z-tracer-mount-l4_check_ex2_oranges_four', FOUR_GOOD_PATH_1, 3);
      await drawTracerPolyline(page, '#g1z-tracer-mount-l4_check_ex2_oranges_four', FOUR_GOOD_PATH_2, 3);
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      assert.equal(await page.locator('#g1n4-feedback').getAttribute('data-tone'), 'correct');
      await page.locator('#g1n4-primary-btn').click(); // -> Slide 9
      await page.waitForTimeout(100);

      // Slide 9: Check 3 (1 fish + Faded Write 1)
      assert.equal((await page.locator('#g1n4-slide-badge').textContent()).trim(), '9 / 13');
      await page.locator('#g1z-dial-plus-l4_check_ex3_fish_one').click();
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      await drawTracerPolyline(page, '#g1z-tracer-mount-l4_check_ex3_fish_one', ONE_GOOD_PATH, 3);
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      assert.equal(await page.locator('#g1n4-feedback').getAttribute('data-tone'), 'correct');
      await page.locator('#g1n4-primary-btn').click(); // -> Slide 10
      await page.waitForTimeout(100);

      // Slide 10: Check 4 (0 fish + Faded Write 0) - counter starts directly at 0
      assert.equal((await page.locator('#g1n4-slide-badge').textContent()).trim(), '10 / 13');
      assert.equal((await page.locator('#g1z-dial-readout-l4_check_ex4_fish_zero').textContent()).trim(), '0');
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      await drawTracerPolyline(page, '#g1z-tracer-mount-l4_check_ex4_fish_zero', ZERO_GOOD_PATH, 4);
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      assert.equal(await page.locator('#g1n4-feedback').getAttribute('data-tone'), 'correct');
      await page.locator('#g1n4-primary-btn').click(); // -> Slide 11
      await page.waitForTimeout(100);

      // Slide 11: Problem 5 Peaches Branches (1, 0, 2, 5) - Count + Faded Write + F5 mid-branch Write Resume + Rejections
      assert.equal((await page.locator('#g1n4-slide-badge').textContent()).trim(), '11 / 13');

      // Br 0 = 1: count -> transition to 'write' -> test short stroke rejection -> F5 reload resume in 'write' -> draw '1'
      await page.locator('#g1z-br-plus').click();
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      await page.locator('#g1z-branch-tracer-mount').waitFor({ state: 'visible' });
      // Reject short stroke on '1'
      await drawTracerPolyline(page, '#g1z-branch-tracer-mount', [[120, 48], [120, 66]], 2);
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(60);
      assert.equal(await page.locator('#g1n4-feedback').getAttribute('data-tone'), 'error', 'Q5 Br0 short 1 must reject');
      // Reload F5 mid-branch and confirm subPhase='write' resumes cleanly
      await page.reload({ waitUntil: 'load' });
      await page.locator('#g1-zero-view').waitFor({ state: 'visible' });
      assert.equal((await page.locator('#g1n4-slide-badge').textContent()).trim(), '11 / 13');
      await page.locator('#g1z-branch-tracer-mount').waitFor({ state: 'visible' });
      await drawTracerPolyline(page, '#g1z-branch-tracer-mount', ONE_GOOD_PATH, 3);
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);

      // Br 1 = 0: trigger Err 1 helper -> pick 0 -> write '0' (reject bottom start first, then accept)
      await page.locator('#g1z-br-plus').click();
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      assert.equal(await page.locator('[data-visual-helper="open"]').count(), 1);
      await page.locator('#g1z-br-minus').click();
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      await page.locator('#g1z-branch-tracer-mount').waitFor({ state: 'visible' });
      await drawTracerPolyline(page, '#g1z-branch-tracer-mount', [[84, 178], [120, 194], [156, 178]], 3);
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(60);
      assert.equal(await page.locator('#g1n4-feedback').getAttribute('data-tone'), 'error', 'Q5 Br1 bottom-start 0 must reject');
      await page.locator('#g1z-branch-tracer-mount [data-tracer-act="clear"]').click();
      await drawTracerPolyline(page, '#g1z-branch-tracer-mount', ZERO_GOOD_PATH, 4);
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);

      // Br 2 = 2: count 2 -> write '2'
      await page.locator('#g1z-br-plus').click();
      await page.locator('#g1z-br-plus').click();
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      await page.locator('#g1z-branch-tracer-mount').waitFor({ state: 'visible' });
      await drawTracerPolyline(page, '#g1z-branch-tracer-mount', TWO_GOOD_PATH, 3);
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);

      // Br 3 = 5: count 5 -> write '5' (reject missing top bar first, then write full 2-stroke '5')
      for (let i = 0; i < 5; i += 1) await page.locator('#g1z-br-plus').click();
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      await page.locator('#g1z-branch-tracer-mount').waitFor({ state: 'visible' });
      await drawTracerPolyline(page, '#g1z-branch-tracer-mount', FIVE_STROKE_1, 3);
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(60);
      assert.equal(await page.locator('#g1n4-feedback').getAttribute('data-tone'), 'error', 'Q5 Br3 incomplete 5 must reject');
      await page.locator('#g1z-branch-tracer-mount [data-tracer-act="clear"]').click();
      await drawTracerPolyline(page, '#g1z-branch-tracer-mount', FIVE_STROKE_1, 3);
      await drawTracerPolyline(page, '#g1z-branch-tracer-mount', FIVE_STROKE_2, 3);
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      assert.equal(await page.locator('#g1n4-feedback').getAttribute('data-tone'), 'correct');
      const s11State = await page.evaluate(() => window.getGrade1LessonStore('u0Lesson4').slideRecords.l4_solve_peaches_branches);
      assert.deepEqual(s11State.data.branchResults, [1, 0, 2, 5]);
      assert.equal(s11State.assisted, true);
      await page.locator('#g1n4-primary-btn').click(); // -> Slide 12
      await page.waitForTimeout(100);

      // Slide 12: Independent Mastery Exit Ticket (noHints: true - Err 1 and Err 2 MUST show ZERO hints or choices)
      assert.equal((await page.locator('#g1n4-slide-badge').textContent()).trim(), '12 / 13');
      await page.locator('#g1z-dial-plus-l4_exit_mastery').click(); // 1 (Err 1)
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      assert.equal(await page.locator('[data-visual-helper="open"]').count(), 0, 'noHints must block visual helper on Err 1');
      assert.equal(await page.locator('[data-guided-choices="open"]').count(), 0, 'noHints must block cards on Err 1');
      await page.locator('#g1z-dial-plus-l4_exit_mastery').click(); // 2 (Err 2)
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      assert.equal(await page.locator('[data-visual-helper="open"]').count(), 0, 'noHints must block visual helper on Err 2');
      assert.equal(await page.locator('[data-guided-choices="open"]').count(), 0, 'noHints must block cards on Err 2');
      await page.locator('#g1z-dial-minus-l4_exit_mastery').click();
      await page.locator('#g1z-dial-minus-l4_exit_mastery').click(); // 0
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      assert.equal(await page.locator('#g1n4-feedback').getAttribute('data-tone'), 'correct');
      const s12Rec = await page.evaluate(() => window.getGrade1LessonStore('u0Lesson4').slideRecords.l4_exit_mastery);
      assert.equal(s12Rec.status, 'completed_independent');
      await page.locator('#g1n4-primary-btn').click(); // -> Slide 13
      await page.waitForTimeout(100);

      // Slide 13: Home Activity 2 Sequential Stages (Stage 0: Question -> Stage 1: Independent Write 0 -> Finish)
      assert.equal((await page.locator('#g1n4-slide-badge').textContent()).trim(), '13 / 13');
      assert.equal(await page.locator('#g1z-home-tracer-mount').count(), 0, 'S13 tracer must stay hidden in Stage 0');
      await page.locator('#g1z-home-q-btn').click();
      await page.locator('#g1n4-primary-btn').click(); // -> Stage 1 Write 0
      await page.waitForTimeout(80);
      await page.locator('#g1z-home-tracer-mount').waitFor({ state: 'visible' });
      await drawTracerPolyline(page, '#g1z-home-tracer-mount', ZERO_GOOD_PATH, 4);
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(120);

      const finalOv = await page.evaluate(() => {
        const ov = window.getGrade1OverviewData();
        return {
          bodyView: document.body.dataset.view,
          done4: ov.lessons.u0Lesson4.done,
          total4: ov.lessons.u0Lesson4.total,
          completedLen: window.getGrade1LessonStore('u0Lesson4').completedSlides.length
        };
      });
      assert.equal(finalOv.bodyView, 'map');
      assert.equal(finalOv.done4, 13);
      assert.equal(finalOv.total4, 13);
      assert.equal(finalOv.completedLen, 13);
      assert.equal(errors.length, 0, `End-to-end flow errors: ${errors.join('; ')}`);

      report.passed.push('J.2: Complete 13-slide walkthrough, Err1/Err2/F5 resume, digit 0 rejections/accepts, noHints & completion');
      await ctx.close();
    }

    /* TEST 3: Full 6-Viewport x 13-Slide Matrix (78 Rows) + axe-core + Keyboard/Focus/Zoom 125% + Audio Cancel + Cross-Grade Check + Screenshots */
    {
      const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);
      await installSpeechSpy(page);

      await page.goto(`${baseUrl}/index.html?view=g1_u0_l4`, { waitUntil: 'load' });
      await page.locator('#g1-zero-view').waitFor({ state: 'visible' });
      const axeSrc = fs.readFileSync(AXE_PATH, 'utf8');

      for (const vp of VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        for (let idx = 0; idx < 13; idx += 1) {
          await page.evaluate((sIdx) => {
            window.G1ZeroLesson.goTo(sIdx);
          }, idx);
          await page.waitForTimeout(60);

          const m = await measureViewportSlideLayout(page, vp, idx);

          // Run axe-core on compact-320 and desktop-1280 for all 13 slides (26 full audits)
          let axeViolations = 0;
          if (vp.name === 'compact-320' || vp.name === 'desktop-1280') {
            const hasAxe = await page.evaluate(() => Boolean(window.axe));
            if (!hasAxe) await page.addScriptTag({ content: axeSrc });
            const axeRes = await page.evaluate(async () => {
              const r = await window.axe.run(document.getElementById('g1-zero-view'), {
                runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']
              });
              return r.violations;
            });
            axeViolations = axeRes.length;
            assert.equal(
              axeViolations,
              0,
              `axe violation on ${vp.name} S${idx + 1}: ${JSON.stringify(axeRes.map((v) => v.id))}`
            );
          }

          m.viewport = vp.name;
          m.axeViolations = axeViolations;
          report.matrixRows.push(m);

          assert.equal(m.identityOk, true, `Identity fail on ${vp.name} S${idx + 1}`);
          assert.equal(m.rtlOk, true, `RTL fail on ${vp.name} S${idx + 1}`);
          assert.equal(m.overflowPx, 0, `Overflow ${m.overflowPx} on ${vp.name} S${idx + 1}`);
          assert.equal(m.smallHtmlCount, 0, `Small HTML targets on ${vp.name} S${idx + 1}: ${JSON.stringify(m.smallHtml)}`);
          assert.equal(m.smallSvgCount, 0, `Small SVG targets on ${vp.name} S${idx + 1}: ${JSON.stringify(m.smallSvg)}`);
          assert.equal(m.overlapCount, 0, `Overlap on ${vp.name} S${idx + 1}`);
          assert.equal(m.clippedCount, 0, `Clipped controls on ${vp.name} S${idx + 1}`);
          assert.equal(m.stageClippedCount, 0, `Stage clipped controls/canvases on ${vp.name} S${idx + 1}: ${JSON.stringify(m.stageClipped)}`);
          assert.equal(m.ctaOk, true, `CTA fail on ${vp.name} S${idx + 1}`);
          assert.equal(m.scrollRatio <= 1.35, true, `ScrollRatio ${m.scrollRatio} > 1.35 on ${vp.name} S${idx + 1}`);
          assert.equal(m.stageInnerScrollDiff <= 2, true, `Stage inner vertical overflow ${m.stageInnerScrollDiff}px on ${vp.name} S${idx + 1}`);
          assert.equal(m.wcag253Ok, true, `WCAG 2.5.3 label mismatch on ${vp.name} S${idx + 1}`);

          // Key screenshots for human visual verification
          if (
            (vp.name === 'compact-320' || vp.name === 'desktop-1280') &&
            [0, 1, 2, 3, 6, 10, 12].includes(idx)
          ) {
            const shotPath = path.join(SHOTS_DIR, `${vp.name}-s${String(idx + 1).padStart(2, '0')}.png`);
            await page.screenshot({ path: shotPath });
            report.screenshots.push(shotPath);
          }
        }
      }

      // Error 2 + Visual Helper stress check on 320x568 + screenshot + Zoom 125% (S2 Explore Basket)
      await page.setViewportSize({ width: 320, height: 568 });
      await page.evaluate(() => window.G1ZeroLesson.goTo(1));
      await page.waitForTimeout(80);
      await page.locator('#g1z-dial-plus-l4_explore_basket').click();
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      await page.locator('#g1z-dial-plus-l4_explore_basket').click();
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(100);
      const err2Stress = await measureViewportSlideLayout(page, { width: 320, height: 568 }, 1);
      assert.equal(err2Stress.overflowPx, 0);
      assert.equal(err2Stress.smallHtmlCount, 0);
      assert.equal(err2Stress.overlapCount, 0);
      assert.equal(err2Stress.clippedCount, 0);
      assert.equal(err2Stress.stageClippedCount, 0, `S2 Err2 clipped: ${JSON.stringify(err2Stress.stageClipped)}`);
      assert.equal(err2Stress.stageInnerScrollDiff <= 2, true, `S2 Err2 inner scroll ${err2Stress.stageInnerScrollDiff}`);
      assert.equal(err2Stress.wcag253Ok, true);
      assert.equal(err2Stress.scrollRatio <= 1.35, true, `Err2 stress scrollRatio ${err2Stress.scrollRatio} > 1.35`);
      const err2Shot = path.join(SHOTS_DIR, 'compact-320-s02-err2-scaffold.png');
      await page.screenshot({ path: err2Shot });
      report.screenshots.push(err2Shot);

      // S7 Write Stage & S11 Err 2 + S11 Write Stage & S13 Stage 1 on 320x568 -> ZERO vertical clipping of canvas or buttons!
      await page.evaluate(() => window.G1ZeroLesson.goTo(6)); // S7 Oranges 0 -> transition to Write stage
      await page.waitForTimeout(60);
      assert.equal((await page.locator('#g1z-dial-readout-l4_check_ex1_oranges_zero').textContent()).trim(), '0');
      await page.locator('#g1n4-primary-btn').click();
      await page.waitForTimeout(80);
      const s7WriteLayout = await measureViewportSlideLayout(page, { width: 320, height: 568 }, 6);
      assert.equal(s7WriteLayout.stageClippedCount, 0, `S7 Write clipped: ${JSON.stringify(s7WriteLayout.stageClipped)}`);
      assert.equal(s7WriteLayout.stageInnerScrollDiff <= 2, true, `S7 Write inner scroll ${s7WriteLayout.stageInnerScrollDiff}`);

      await page.evaluate(() => window.G1ZeroLesson.goTo(10)); // S11 Peaches Err 2 -> then Br 0 Write stage
      await page.waitForTimeout(60);
      await page.locator('#g1z-br-plus').click();
      await page.locator('#g1z-br-plus').click();
      await page.locator('#g1n4-primary-btn').click(); // Err 1 (count 2)
      await page.waitForTimeout(60);
      await page.locator('#g1z-br-plus').click();
      await page.locator('#g1n4-primary-btn').click(); // Err 2 (count 3)
      await page.waitForTimeout(80);
      const s11Err2Layout = await measureViewportSlideLayout(page, { width: 320, height: 568 }, 10);
      assert.equal(s11Err2Layout.clippedCount, 0);
      assert.equal(s11Err2Layout.stageClippedCount, 0, `S11 Err2 clipped: ${JSON.stringify(s11Err2Layout.stageClipped)}`);
      assert.equal(s11Err2Layout.stageInnerScrollDiff <= 2, true, `S11 Err2 inner scroll ${s11Err2Layout.stageInnerScrollDiff}`);
      const s11Err2Shot = path.join(SHOTS_DIR, 'compact-320-s11-err2.png');
      await page.screenshot({ path: s11Err2Shot });
      report.screenshots.push(s11Err2Shot);

      await page.locator('.g1n-num-card[data-num-choice="1"]').click();
      await page.locator('#g1n4-primary-btn').click(); // S11 Write stage for Br 0
      await page.waitForTimeout(80);
      const s11WriteLayout = await measureViewportSlideLayout(page, { width: 320, height: 568 }, 10);
      assert.equal(s11WriteLayout.stageClippedCount, 0, `S11 Write clipped: ${JSON.stringify(s11WriteLayout.stageClipped)}`);
      assert.equal(s11WriteLayout.stageInnerScrollDiff <= 2, true, `S11 Write inner scroll ${s11WriteLayout.stageInnerScrollDiff}`);
      const s11WriteShot = path.join(SHOTS_DIR, 'compact-320-s11-write.png');
      await page.screenshot({ path: s11WriteShot });
      report.screenshots.push(s11WriteShot);

      await page.evaluate(() => window.G1ZeroLesson.goTo(12)); // S13 Stage 0 -> Stage 1 Write 0
      await page.waitForTimeout(60);
      const s13Stage0Layout = await measureViewportSlideLayout(page, { width: 320, height: 568 }, 12);
      assert.equal(s13Stage0Layout.stageClippedCount, 0);
      assert.equal(s13Stage0Layout.stageInnerScrollDiff <= 2, true);
      await page.locator('#g1n4-primary-btn').click(); // Enter S13 Stage 1 Independent Write 0
      await page.waitForTimeout(80);
      const s13Stage1Layout = await measureViewportSlideLayout(page, { width: 320, height: 568 }, 12);
      assert.equal(s13Stage1Layout.clippedCount, 0);
      assert.equal(s13Stage1Layout.stageClippedCount, 0, `S13 Stage1 clipped: ${JSON.stringify(s13Stage1Layout.stageClipped)}`);
      assert.equal(s13Stage1Layout.stageInnerScrollDiff <= 2, true, `S13 Stage1 inner scroll ${s13Stage1Layout.stageInnerScrollDiff}`);
      const s13Stage1Shot = path.join(SHOTS_DIR, 'compact-320-s13-stage1.png');
      await page.screenshot({ path: s13Stage1Shot });
      report.screenshots.push(s13Stage1Shot);

      report.dynamicSubStateChecks = {
        s2Err2: { stageInnerScrollDiff: err2Stress.stageInnerScrollDiff, stageClippedCount: err2Stress.stageClippedCount },
        s7Write: { stageInnerScrollDiff: s7WriteLayout.stageInnerScrollDiff, stageClippedCount: s7WriteLayout.stageClippedCount },
        s11Err2: { stageInnerScrollDiff: s11Err2Layout.stageInnerScrollDiff, stageClippedCount: s11Err2Layout.stageClippedCount },
        s11Write: { stageInnerScrollDiff: s11WriteLayout.stageInnerScrollDiff, stageClippedCount: s11WriteLayout.stageClippedCount },
        s13Stage0: { stageInnerScrollDiff: s13Stage0Layout.stageInnerScrollDiff, stageClippedCount: s13Stage0Layout.stageClippedCount },
        s13Stage1: { stageInnerScrollDiff: s13Stage1Layout.stageInnerScrollDiff, stageClippedCount: s13Stage1Layout.stageClippedCount }
      };

      // Zoom 125% test on 320x568 (1.25 scale via CSS zoom as Chrome/WCAG check)
      const zoom125 = await page.evaluate(() => {
        document.documentElement.style.zoom = '1.25';
        const overflow = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
        document.documentElement.style.zoom = '';
        return { overflow };
      });
      assert.equal(zoom125.overflow, 0, 'Zoom 125% caused horizontal overflow');

      // Keyboard :focus-visible ring check on SVG .g1n-svg-hit (Slide 1 apple)
      await page.evaluate(() => window.G1ZeroLesson.goTo(0));
      await page.waitForTimeout(80);
      let focusedSvgHit = false;
      for (let t = 0; t < 10; t += 1) {
        await page.keyboard.press('Tab');
        focusedSvgHit = await page.evaluate(() => {
          const ae = document.activeElement;
          return Boolean(ae && ae.classList && ae.classList.contains('g1n-svg-hit'));
        });
        if (focusedSvgHit) break;
      }
      assert.equal(focusedSvgHit, true, 'Keyboard Tab must reach SVG .g1n-svg-hit on Slide 1');
      const focusRingVisible = await page.evaluate(() => {
        const ring = document.activeElement?.querySelector('.g1n-hit-ring');
        return Boolean(ring && Number(getComputedStyle(ring).opacity) > 0);
      });
      assert.equal(focusRingVisible, true, 'SVG .g1n-hit-ring must become visible on keyboard focus');

      // Audio cancel on slide change + Mute toggle + Arrow keys + Escape exit -> open L1 & Grade 5 cleanly
      const cancelBeforeNav = await page.evaluate(() => {
        window.G1ZeroLesson.goTo(2);
        return window.__jCancelCount;
      });
      await page.waitForTimeout(80);
      await page.keyboard.press('ArrowLeft'); // Next in RTL
      await page.waitForTimeout(80);
      const cancelAfterNav = await page.evaluate(() => window.__jCancelCount);
      assert.equal(cancelAfterNav > cancelBeforeNav, true, 'speechSynthesis.cancel must run on slide transition');

      await page.locator('#g1n4-mute-btn').click();
      assert.equal(await page.evaluate(() => window.G1Audio.isMuted()), true);
      await page.locator('#g1n4-mute-btn').click();
      assert.equal(await page.evaluate(() => window.G1Audio.isMuted()), false);

      await page.keyboard.press('Escape');
      await page.waitForTimeout(100);
      assert.equal(await page.evaluate(() => window.G1ZeroLesson.isOpen()), false);
      assert.equal(await page.evaluate(() => document.body.dataset.view), 'map');

      // Verify Grade 1 L1 & Grade 5 L1 open cleanly alongside L4
      await page.evaluate(() => {
        window.openGrade1PositionLesson({ fromUserGesture: true });
        if (!window.G1PositionLesson.isOpen()) throw new Error('L1 failed to open');
        window.showDuolingoMap(false);
      });
      await page.locator('#duo-grade-btn-grade5').click();
      await page.locator('#duo-unit-btn-g5_u1').click();
      await page.locator('.duo-lesson-row[data-curriculum-id="lesson1"]').click();
      await page.locator('#duo-lesson-wrap').waitFor({ state: 'visible' });
      assert.equal(errors.length, 0, `Matrix/a11y/focus/isolation errors: ${errors.join('; ')}`);

      report.passed.push('J.3: 78-row (6x13) responsive/RTL/44px/WCAG2.5.3 matrix, 26 axe runs (0 violations), Zoom 125%, Focus Rings, Audio & Isolation');
      await ctx.close();
    }

    assert.equal(notFoundUrls.length, 0, `Static 404s encountered: ${notFoundUrls.join(', ')}`);
    assert.equal(report.matrixRows.length, 78);
    const reportPath = path.join(OUTPUT_DIR, 'stage-j-verification.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');
    console.log('STAGE_J_ALL_PASSED=1');
    console.log('MATRIX_ROWS=' + report.matrixRows.length);
    console.log('SCREENSHOTS=' + report.screenshots.length);
    console.log('REPORT_PATH=' + reportPath);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error('STAGE_J_FAILED:', err);
  process.exit(1);
});
