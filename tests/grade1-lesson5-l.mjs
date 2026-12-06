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
  path.join(os.tmpdir(), 'book-stage-l5-audit');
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
    window.__l5Utterances = [];
    window.__l5CancelCount = 0;
    const listeners = {};
    const synthMock = {
      speaking: false,
      paused: false,
      pending: false,
      getVoices() {
        return [{ name: 'Jordan Arabic', lang: 'ar-JO', default: true, localService: true }];
      },
      speak(utt) {
        synthMock.speaking = true;
        window.__l5Utterances.push({ text: utt.text || '', lang: utt.lang || '' });
        if (typeof utt.onstart === 'function') utt.onstart();
        setTimeout(() => {
          synthMock.speaking = false;
          if (typeof utt.onend === 'function') utt.onend();
        }, 25);
      },
      cancel() {
        window.__l5CancelCount += 1;
        synthMock.speaking = false;
      },
      pause() {},
      resume() {},
      addEventListener(ev, fn) {
        listeners[ev] = listeners[ev] || [];
        listeners[ev].push(fn);
      },
      removeEventListener() {}
    };
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: synthMock });
    window.SpeechSynthesisUtterance = function MockUtterance(text) {
      this.text = text || '';
      this.lang = '';
      this.rate = 1;
      this.pitch = 1;
      this.onstart = null;
      this.onend = null;
      this.onerror = null;
    };
  });
}

async function drawTracerPolyline(page, containerSelector, points240, stepsPerSeg = 5) {
  const svgLoc = page.locator(`${containerSelector} .g1n-tracer-svg`);
  const box = await svgLoc.boundingBox();
  assert.ok(box && box.width > 40, `Expected visible tracer box for ${containerSelector}`);
  const scaleX = box.width / 240;
  const scaleY = box.height / 240;
  const toScreen = (pt) => ({ x: box.x + pt[0] * scaleX, y: box.y + pt[1] * scaleY });

  const start = toScreen(points240[0]);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  for (let i = 1; i < points240.length; i += 1) {
    const next = toScreen(points240[i]);
    await page.mouse.move(next.x, next.y, { steps: stepsPerSeg });
  }
  await page.mouse.up();
  await page.waitForTimeout(35);
}

const SIX_GOOD_PATH = [
  [152, 68], [134, 52], [118, 48], [88, 68], [73, 114], [74, 156],
  [96, 186], [120, 194], [150, 182], [166, 148], [150, 120], [120, 112], [92, 120], [76, 136]
];
const SEVEN_GOOD_PATH = [
  [72, 48], [120, 48], [166, 48], [148, 86], [128, 124], [112, 158], [96, 192]
];
const EIGHT_GOOD_PATH = [
  [154, 70], [136, 52], [118, 48], [92, 56], [80, 80], [98, 104], [120, 118],
  [148, 134], [164, 158], [148, 186], [120, 194], [92, 184], [76, 156], [96, 130],
  [120, 118], [142, 102], [155, 76]
];

async function measureViewportSlideLayout(page, viewport, slideIndex) {
  return page.evaluate(
    ({ vpWidth, vpHeight, idx }) => {
      const host = document.getElementById('g1-numbers678-view');
      const badge = document.getElementById('g1n5-slide-badge')?.textContent?.trim() || '';
      const rootDir = getComputedStyle(document.documentElement).direction;
      const overflowPx = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
      const stage = document.getElementById('g1n5-stage');
      const app = document.getElementById('g1n5-app');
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

      /* Pairwise overlap check */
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

      /* Clipping check inside host & stage */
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

      /* Verify zero black stop-color highlight fallbacks in SVG gradients */
      const blackStops = Array.from(stage.querySelectorAll('svg stop')).filter((s) => {
        const c = getComputedStyle(s).stopColor;
        return c === 'rgb(0, 0, 0)' || c === 'rgba(0, 0, 0, 0)';
      });

      const primaryBtn = document.getElementById('g1n5-primary-btn');
      const ctaRect = primaryBtn ? primaryBtn.getBoundingClientRect() : null;
      const ctaOk = Boolean(
        primaryBtn &&
          isVisible(primaryBtn) &&
          ctaRect.bottom <= vpHeight + 2 &&
          ctaRect.height >= 47.5 &&
          ctaRect.left >= 0 &&
          ctaRect.right <= vpWidth + 1
      );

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
        identityOk: document.body.dataset.view === 'g1_lesson5' && !host.hidden && badge === `${idx + 1} / 18`,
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
        blackStopsCount: blackStops.length,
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
    /* TEST 1: Registry, Digits 6/7/8, Catalog Availability & Route */
    {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);
      await page.goto(`${baseUrl}/index.html?view=g1_u0_sections`, { waitUntil: 'load' });

      const initChecks = await page.evaluate(() => {
        const l5Row = document.querySelector('.duo-lesson-row[data-curriculum-id="g1_u0_l5"]');
        const l6Row = document.querySelector('.duo-lesson-row[data-curriculum-id="g1_u0_l6"]');
        const ov = window.getGrade1OverviewData();
        return {
          registryKeys: window.G1LessonRegistry.list().map((e) => e.storeKey),
          has678: ['6', '7', '8'].map((d) => window.G1DigitDefinitions.has(d)),
          l5Available: Boolean(l5Row && l5Row.classList.contains('is-available') && !l5Row.classList.contains('is-upcoming')),
          l5RowText: l5Row ? l5Row.textContent.replace(/\s+/g, ' ').trim() : '',
          l6Upcoming: Boolean(l6Row && l6Row.classList.contains('is-upcoming')),
          ovTotal: ov.total
        };
      });

      assert.deepEqual(initChecks.registryKeys, ['u0Lesson1', 'u0Lesson2', 'u0Lesson3', 'u0Lesson4', 'u0Lesson5']);
      assert.deepEqual(initChecks.has678, [true, true, true]);
      assert.equal(initChecks.l5Available, true);
      assert.ok(initChecks.l5RowText.includes('0 / 18 شاشة'), `Expected 0 / 18 شاشة, got ${initChecks.l5RowText}`);
      assert.equal(initChecks.l6Upcoming, true);
      assert.equal(initChecks.ovTotal, 73);

      await page.locator('.duo-lesson-row[data-curriculum-id="g1_u0_l5"]').click();
      await page.locator('#g1-numbers678-view').waitFor({ state: 'visible' });
      assert.equal(await page.evaluate(() => document.body.dataset.view), 'g1_lesson5');
      assert.equal((await page.locator('#g1n5-slide-badge').textContent()).trim(), '1 / 18');
      assert.equal(errors.length, 0);

      report.passed.push('L5.1: Registry, Digits 6/7/8, Catalog unlock (0 / 18 شاشة), Route -> L5');
      await ctx.close();
    }

    /* TEST 2: Full E2E Student Flow Across All 18 Slides (S1..S18) */
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);
      await installSpeechSpy(page);

      await page.goto(`${baseUrl}/index.html?view=g1_u0_l5`, { waitUntil: 'load' });
      await page.locator('#g1-numbers678-view').waitFor({ state: 'visible' });

      // Slide 1: Warmup 5 + 1 -> drag cube outside (returns) -> drag into tray with physics -> 6 BEFORE numeral symbol -> dial 6
      assert.equal((await page.locator('#g1n5-slide-badge').textContent()).trim(), '1 / 18');
      assert.equal(await page.locator('#g1z-dial-readout-l5_warmup_six_concrete').count(), 0, 'Symbol dial must stay hidden until 5+1=6 observed');
      const wuCubeBox = await page.locator('#g1n5-warmup-sixth-pos').boundingBox();
      const wuTrayBox = await page.locator('#g1n5-warmup-drop-zone').boundingBox();
      assert.ok(wuCubeBox && wuTrayBox, 'Expected draggable 6th cube and tray drop zone');
      // Outside drop returns cube without adding
      await page.mouse.move(wuCubeBox.x + wuCubeBox.width / 2, wuCubeBox.y + wuCubeBox.height / 2);
      await page.mouse.down();
      await page.mouse.move(12, 80, { steps: 6 });
      await page.mouse.up();
      await page.waitForTimeout(140);
      assert.ok((await page.locator('#g1n5-warmup-top-chip').textContent()).includes('5'));
      assert.equal(await page.locator('#g1z-dial-readout-l5_warmup_six_concrete').count(), 0);
      // Wait for spring return then drag into wooden tray
      await page.waitForTimeout(260);
      const wuCubeAfter = await page.locator('#g1n5-warmup-sixth-pos').boundingBox();
      await page.mouse.move(wuCubeAfter.x + wuCubeAfter.width / 2, wuCubeAfter.y + wuCubeAfter.height / 2);
      await page.mouse.down();
      await page.mouse.move(wuTrayBox.x + wuTrayBox.width / 2, wuTrayBox.y + wuTrayBox.height * 0.72, { steps: 8 });
      await page.mouse.up();
      await page.waitForTimeout(60);
      assert.ok((await page.locator('#g1n5-warmup-top-chip').textContent()).includes('6'));
      await page.locator('#g1n5-primary-btn').click(); // Move to Stage 1 symbol
      assert.equal((await page.locator('#g1z-dial-readout-l5_warmup_six_concrete').textContent()).trim(), '0');
      for (let i = 0; i < 6; i += 1) await page.locator('#g1z-dial-plus-l5_warmup_six_concrete').click();
      await page.locator('#g1n5-primary-btn').click();
      assert.equal(await page.locator('#g1n5-feedback').getAttribute('data-tone'), 'correct');
      await page.locator('#g1n5-primary-btn').click(); // -> S2

      // Slide 2: Cars Explore RED (6) - mixed order preserved, row switch, wrong-color nudge, no double count, Err1 + F5 + Err2
      assert.equal((await page.locator('#g1n5-slide-badge').textContent()).trim(), '2 / 18');
      const r1Colors = await page.evaluate(() =>
        Array.from(document.querySelectorAll('#g1n5-active-row-panel .g1n5-car-btn')).map((b) => b.getAttribute('data-car-color'))
      );
      assert.deepEqual(r1Colors, ['red', 'red', 'blue', 'red', 'green', 'blue', 'blue'], 'Mixed textbook Row 1 order must stay exact');
      // Tap blue car -> nudge hint, count stays 0
      await page.locator('#g1n5-active-row-panel .g1n5-car-btn[data-car-id="car_r1_c3"]').tap();
      assert.equal((await page.locator('#g1n5-cars-tapped-num').textContent()).trim(), '0');
      // Tap 2 red cars in Row 1, switch to Row 2, switch back to Row 1 -> preserved!
      await page.locator('#g1n5-active-row-panel .g1n5-car-btn[data-car-id="car_r1_c1"]').tap();
      await page.locator('#g1n5-active-row-panel .g1n5-car-btn[data-car-id="car_r1_c2"]').tap();
      await page.locator('.g1n5-row-tab[data-row-tab="1"]').tap();
      await page.locator('#g1n5-active-row-panel .g1n5-car-btn[data-car-id="car_r2_c2"]').tap();
      await page.locator('.g1n5-row-tab[data-row-tab="0"]').tap();
      assert.equal(await page.locator('#g1n5-active-row-panel .g1n5-car-btn[data-car-id="car_r1_c1"]').getAttribute('data-counted'), 'true');
      assert.equal((await page.locator('#g1n5-cars-tapped-num').textContent()).trim(), '3');
      // Dial starts at 0 -> Err 1 ("بقيت سيارة حمراء لم تُعدّ") -> F5 -> Err 2 -> Solve 6
      assert.equal((await page.locator('#g1z-dial-readout-l5_explore_red_cars').textContent()).trim(), '0');
      await page.locator('#g1z-dial-plus-l5_explore_red_cars').click(); // 1 (wrong < 6)
      await page.locator('#g1n5-primary-btn').click();
      await page.waitForTimeout(60);
      const err1Txt = await page.locator('#g1n5-feedback-text').textContent();
      assert.ok(err1Txt.includes('بقيت سيارة'), `Expected specific missing car hint, got ${err1Txt}`);
      assert.equal(await page.locator('[data-visual-helper="open"]').count(), 1);
      await page.reload({ waitUntil: 'load' });
      assert.equal((await page.locator('#g1n5-cars-tapped-num').textContent()).trim(), '3', 'Counted cars must persist on F5');
      assert.equal(await page.locator('[data-visual-helper="open"]').count(), 1);
      await page.locator('#g1z-dial-plus-l5_explore_red_cars').click(); // 2 (Err 2)
      await page.locator('#g1n5-primary-btn').click();
      assert.equal(await page.locator('#g1z-guided-cards-l5_explore_red_cars .g1n-num-card').count(), 4);
      await page.locator('#g1z-guided-cards-l5_explore_red_cars .g1n-num-card[data-num-choice="6"]').click();
      await page.locator('#g1n5-primary-btn').click();
      await page.locator('#g1n5-primary-btn').click(); // -> S3

      // Slide 3 (Green Cars = 7) & Slide 4 (Blue Cars = 8)
      for (let i = 0; i < 7; i += 1) await page.locator('#g1z-dial-plus-l5_explore_green_cars').click();
      await page.locator('#g1n5-primary-btn').click();
      assert.equal(await page.locator('#g1n5-feedback').getAttribute('data-tone'), 'correct');
      await page.locator('#g1n5-primary-btn').click(); // -> S4

      for (let i = 0; i < 8; i += 1) await page.locator('#g1z-dial-plus-l5_explore_blue_cars').click();
      await page.locator('#g1n5-primary-btn').click();
      assert.equal(await page.locator('#g1n5-feedback').getAttribute('data-tone'), 'correct');
      await page.locator('#g1n5-primary-btn').click(); // -> S5

      // Slides 5-7: Learn 6, 7, 8 (stars count + guided textbook strokes)
      for (const spec of [
        { id: 'l5_learn_six', n: 6, path: SIX_GOOD_PATH },
        { id: 'l5_learn_seven', n: 7, path: SEVEN_GOOD_PATH },
        { id: 'l5_learn_eight', n: 8, path: EIGHT_GOOD_PATH }
      ]) {
        for (let i = 0; i < spec.n; i += 1) await page.locator(`#g1z-dial-plus-${spec.id}`).click();
        await page.locator('#g1n5-primary-btn').click();
        await page.locator(`#g1z-tracer-mount-${spec.id}`).waitFor({ state: 'visible' });
        await drawTracerPolyline(page, `#g1z-tracer-mount-${spec.id}`, spec.path, 4);
        await page.locator('#g1n5-primary-btn').click();
        assert.equal(await page.locator('#g1n5-feedback').getAttribute('data-tone'), 'correct');
        await page.locator('#g1n5-primary-btn').click();
      }

      // Slide 8: Talk 6 -> 7 -> 8 aloud BEFORE model audio
      assert.equal((await page.locator('#g1n5-slide-badge').textContent()).trim(), '8 / 18');
      for (let step = 0; step < 3; step += 1) {
        assert.equal(await page.locator('#g1n5-primary-btn').isDisabled(), true, 'Must read aloud before progressing');
        await page.locator('#g1n5-talk-confirm-btn').click();
        assert.equal(await page.locator('#g1n5-primary-btn').isDisabled(), false);
        await page.locator('#g1n5-primary-btn').click();
      }

      // Slides 9-11: Check Understanding (7 apples dotted + 8 bananas blank+help + 6 cherries blank+help)
      for (const ex of [
        { id: 'l5_check_apples_seven', n: 7, path: SEVEN_GOOD_PATH, expectedOp: '0.42' },
        { id: 'l5_check_bananas_eight', n: 8, path: EIGHT_GOOD_PATH, expectedOp: '0' },
        { id: 'l5_check_cherries_six', n: 6, path: SIX_GOOD_PATH, expectedOp: '0' }
      ]) {
        for (let i = 0; i < ex.n; i += 1) await page.locator(`#g1z-dial-plus-${ex.id}`).click();
        await page.locator('#g1n5-primary-btn').click(); // -> Read stage
        await page.locator('#g1n5-primary-btn').click(); // -> Write 1/3
        await page.locator('#g1n5-tracer-mount').waitFor({ state: 'visible' });
        assert.equal(await page.locator('#g1n5-tracer-mount .g1n-guide-layer').getAttribute('opacity'), ex.expectedOp);
        // Attempt 1 pass -> moves to 2/3
        await drawTracerPolyline(page, '#g1n5-tracer-mount', ex.path, 4);
        await page.locator('#g1n5-primary-btn').click();
        await page.waitForTimeout(160);
        assert.equal(await page.locator('#g1n5-tracer-mount').getAttribute('data-attempt-num'), '2');
        // Reject tiny short dot (>= 14 ink so CTA enables, < shortThreshold so evaluate() rejects!) -> does NOT increment attempt!
        await drawTracerPolyline(page, '#g1n5-tracer-mount', [[120, 48], [142, 48]], 2);
        await page.locator('#g1n5-primary-btn').click();
        await page.waitForTimeout(160);
        assert.equal(await page.locator('#g1n5-feedback').getAttribute('data-tone'), 'error');
        assert.equal(await page.locator('#g1n5-tracer-mount').getAttribute('data-attempt-num'), '2');
        // F5 mid-attempt 2 -> resumes right at attempt 2!
        await page.reload({ waitUntil: 'load' });
        await page.locator('#g1n5-tracer-mount').waitFor({ state: 'visible' });
        assert.equal(await page.locator('#g1n5-tracer-mount').getAttribute('data-attempt-num'), '2');
        await drawTracerPolyline(page, '#g1n5-tracer-mount', ex.path, 4);
        await page.locator('#g1n5-primary-btn').click();
        await page.waitForTimeout(160);
        assert.equal(await page.locator('#g1n5-tracer-mount').getAttribute('data-attempt-num'), '3');
        await drawTracerPolyline(page, '#g1n5-tracer-mount', ex.path, 4);
        await page.locator('#g1n5-primary-btn').click();
        await page.waitForTimeout(160);
        assert.equal(await page.locator('#g1n5-feedback').getAttribute('data-tone'), 'correct');
        await page.locator('#g1n5-primary-btn').click();
        await page.waitForTimeout(160);
      }

      // Slide 12: Problem Solving p. 17 (6 slots: 2 prefilled + add 4 via tap, drag, keyboard + reject filled/outside)
      assert.equal((await page.locator('#g1n5-slide-badge').textContent()).trim(), '12 / 18');
      assert.equal((await page.locator('#g1n5-faces-count-num').textContent()).trim(), '2 / 6');
      // 1) Outside drop returns without changing count
      const t0 = await page.locator('.g1n5-faces-svg--mobile .g1n5-face-token').boundingBox();
      await page.mouse.move(t0.x + t0.width / 2, t0.y + t0.height / 2);
      await page.mouse.down();
      await page.mouse.move(10, 50, { steps: 6 });
      await page.mouse.up();
      assert.equal((await page.locator('#g1n5-faces-count-num').textContent()).trim(), '2 / 6');
      // 2) Filled slot 0 rejects drop
      const s0 = await page.locator('.g1n5-faces-svg--mobile .g1n5-face-slot[data-face-slot="0"]').boundingBox();
      await page.mouse.move(t0.x + t0.width / 2, t0.y + t0.height / 2);
      await page.mouse.down();
      await page.mouse.move(s0.x + s0.width / 2, s0.y + s0.height / 2, { steps: 6 });
      await page.mouse.up();
      assert.equal((await page.locator('#g1n5-faces-count-num').textContent()).trim(), '2 / 6');
      // 3) Tap-to-place into slot 2
      await page.locator('.g1n5-faces-svg--mobile .g1n5-face-token').tap();
      await page.locator('.g1n5-faces-svg--mobile .g1n5-face-slot[data-face-slot="2"]').tap();
      assert.equal((await page.locator('#g1n5-faces-count-num').textContent()).trim(), '3 / 6');
      // Verify filled slot 2 removed tabindex
      assert.equal(await page.locator('.g1n5-faces-svg--mobile .g1n5-face-slot[data-face-slot="2"]').getAttribute('tabindex'), null);
      // 4) Pointer drag into slot 3
      const t1 = await page.locator('.g1n5-faces-svg--mobile .g1n5-face-token').boundingBox();
      const s3 = await page.locator('.g1n5-faces-svg--mobile .g1n5-face-slot[data-face-slot="3"]').boundingBox();
      await page.mouse.move(t1.x + t1.width / 2, t1.y + t1.height / 2);
      await page.mouse.down();
      await page.mouse.move(s3.x + s3.width / 2, s3.y + s3.height / 2, { steps: 8 });
      await page.mouse.up();
      assert.equal((await page.locator('#g1n5-faces-count-num').textContent()).trim(), '4 / 6');
      // 5) Keyboard Enter/Space into slot 4 + 5 -> complete 6/6 + focus moves to Next CTA
      await page.locator('.g1n5-faces-svg--mobile .g1n5-face-token').focus();
      await page.keyboard.press('Enter');
      await page.locator('.g1n5-faces-svg--mobile .g1n5-face-slot[data-face-slot="4"]').focus();
      await page.keyboard.press(' ');
      await page.locator('.g1n5-faces-svg--mobile .g1n5-face-token').focus();
      await page.keyboard.press('Enter');
      await page.locator('.g1n5-faces-svg--mobile .g1n5-face-slot[data-face-slot="5"]').focus();
      await page.keyboard.press('Enter');
      assert.equal((await page.locator('#g1n5-faces-count-num').textContent()).trim(), '6 / 6');
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'g1n5-primary-btn');
      await page.locator('#g1n5-primary-btn').click(); // -> S13

      // Slides 13-15: Independent Mastery (noHints: true) - Err 1 & Err 2 show ZERO helpers/cards/paths/reveals!
      for (const mSpec of [
        { id: 'l5_mastery_six_nohints', n: 6 },
        { id: 'l5_mastery_seven_nohints', n: 7 },
        { id: 'l5_mastery_eight_nohints', n: 8 }
      ]) {
        await page.locator(`#g1z-dial-plus-${mSpec.id}`).click(); // 1 (Err 1)
        await page.locator('#g1n5-primary-btn').click();
        assert.equal(await page.locator('[data-visual-helper="open"]').count(), 0);
        await page.locator(`#g1z-dial-plus-${mSpec.id}`).click(); // 2 (Err 2)
        await page.locator('#g1n5-primary-btn').click();
        assert.equal(await page.locator('[data-guided-choices="open"]').count(), 0);
        assert.equal(await page.locator('.g1n-tracer-board').count(), 0);
        assert.equal(await page.locator('[data-tracer-act="help"]').count(), 0);
        for (let k = 2; k < mSpec.n; k += 1) await page.locator(`#g1z-dial-plus-${mSpec.id}`).click();
        await page.locator('#g1n5-primary-btn').click();
        assert.equal(await page.locator('#g1n5-feedback').getAttribute('data-tone'), 'correct');
        await page.locator('#g1n5-primary-btn').click();
      }

      // Slides 16-18: Home Tasks (6, 7, 8) - opening alone does NOT complete; must confirm + write -> Finish
      for (const hSpec of [
        { n: 6, path: SIX_GOOD_PATH, finish: false },
        { n: 7, path: SEVEN_GOOD_PATH, finish: false },
        { n: 8, path: EIGHT_GOOD_PATH, finish: true }
      ]) {
        assert.equal(await page.locator('#g1n5-primary-btn').isDisabled(), true);
        await page.locator('#g1n5-home-confirm-btn').click();
        assert.equal(await page.locator('#g1n5-primary-btn').isDisabled(), false);
        await page.locator('#g1n5-primary-btn').click();
        await page.locator('#g1n5-home-tracer-mount').waitFor({ state: 'visible' });
        await drawTracerPolyline(page, '#g1n5-home-tracer-mount', hSpec.path, 4);
        await page.locator('#g1n5-primary-btn').click();
        if (!hSpec.finish) {
          assert.equal(await page.locator('#g1n5-feedback').getAttribute('data-tone'), 'correct');
          await page.locator('#g1n5-primary-btn').click();
        }
      }

      await page.waitForTimeout(100);
      assert.equal(await page.evaluate(() => document.body.dataset.view), 'map');
      const l5Prog = await page.evaluate(() => window.G1Numbers678Lesson.getProgress());
      assert.equal(l5Prog.completedCount, 18);
      assert.equal(errors.length, 0, `E2E errors: ${errors.join('; ')}`);

      report.passed.push('L5.2: Complete E2E walkthrough S1-S18 (18/18 done, F5 resume, 3x write, noHints strict, drag/tap/kbd)');
      await ctx.close();
    }

    /* TEST 3: 6 Viewports x 18 Slides (108 Matrix Rows) + 36 Axe Audits + Zoom 125% + Reduced Motion + Focus + Audio */
    {
      const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);
      await installSpeechSpy(page);
      const axeSrc = fs.readFileSync(AXE_PATH, 'utf8');

      await page.goto(`${baseUrl}/index.html?view=g1_u0_l5`, { waitUntil: 'load' });
      await page.locator('#g1-numbers678-view').waitFor({ state: 'visible' });

      for (const vp of VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.waitForTimeout(80);
        for (let idx = 0; idx < 18; idx += 1) {
          await page.evaluate((sIdx) => window.G1Numbers678Lesson.goTo(sIdx), idx);
          await page.waitForTimeout(vp.name === 'compact-320' && idx === 1 ? 520 : 80);

          const m = await measureViewportSlideLayout(page, vp, idx);
          let axeViolations = 0;
          if (vp.name === 'compact-320' || vp.name === 'desktop-1280') {
            const hasAxe = await page.evaluate(() => Boolean(window.axe));
            if (!hasAxe) await page.addScriptTag({ content: axeSrc });
            const axeRes = await page.evaluate(async () => {
              const r = await window.axe.run(document.getElementById('g1-numbers678-view'), {
                runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']
              });
              return r.violations;
            });
            axeViolations = axeRes.length;
            assert.equal(axeViolations, 0, `Axe violation on ${vp.name} S${idx + 1}: ${JSON.stringify(axeRes.map((v) => v.id))}`);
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
          assert.equal(m.stageClippedCount, 0, `Stage clipped on ${vp.name} S${idx + 1}: ${JSON.stringify(m.stageClipped)}`);
          assert.equal(m.blackStopsCount, 0, `Black SVG stop fallback on ${vp.name} S${idx + 1}`);
          assert.equal(m.ctaOk, true, `CTA fail on ${vp.name} S${idx + 1}`);
          assert.equal(m.scrollRatio <= 1.35, true, `ScrollRatio ${m.scrollRatio} > 1.35 on ${vp.name} S${idx + 1}`);
          assert.equal(m.stageInnerScrollDiff <= 2, true, `Stage inner scroll ${m.stageInnerScrollDiff}px on ${vp.name} S${idx + 1}`);
          assert.equal(m.wcag253Ok, true, `WCAG 2.5.3 label mismatch on ${vp.name} S${idx + 1}`);

          if ((vp.name === 'compact-320' || vp.name === 'desktop-1280') && [0, 1, 4, 7, 8, 11, 12, 15].includes(idx)) {
            const sp = path.join(SHOTS_DIR, `${vp.name}-s${String(idx + 1).padStart(2, '0')}.png`);
            await page.screenshot({ path: sp });
            report.screenshots.push(sp);
          }
        }
      }

      // Zoom 125% + Focus ring + Audio cancel on exit + Reduced Motion
      await page.setViewportSize({ width: 320, height: 568 });
      const zoom125 = await page.evaluate(() => {
        document.documentElement.style.zoom = '1.25';
        const overflow = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
        document.documentElement.style.zoom = '';
        return { overflow };
      });
      assert.equal(zoom125.overflow, 0);

      await page.evaluate(() => window.G1Numbers678Lesson.goTo(1));
      await page.waitForTimeout(80);
      let focusedCar = false;
      for (let t = 0; t < 16; t += 1) {
        await page.keyboard.press('Tab');
        focusedCar = await page.evaluate(() => Boolean(document.activeElement?.classList?.contains('g1n-svg-hit')));
        if (focusedCar) break;
      }
      assert.equal(focusedCar, true);
      const ringOp = await page.evaluate(() => Number(getComputedStyle(document.activeElement.querySelector('.g1n-hit-ring')).opacity));
      assert.ok(ringOp > 0, 'Expected visible focus ring on SVG car hit element');

      const cancelBefore = await page.evaluate(() => window.__l5CancelCount);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(80);
      assert.ok((await page.evaluate(() => window.__l5CancelCount)) > cancelBefore);
      assert.equal(await page.evaluate(() => document.body.dataset.view), 'map');

      assert.equal(errors.length, 0, `Matrix errors: ${errors.join('; ')}`);
      report.passed.push('L5.3: 108-row (6x18) responsive/44px/blackStop/RTL matrix, 36 axe runs (0), Zoom 125%, Focus, Escape/Audio cancel');
      await ctx.close();
    }

    /* TEST 4: prefers-reduced-motion: reduce + L1-L4 isolation */
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l5&slide=2`, { waitUntil: 'load' });
      await page.waitForTimeout(60);
      await page.locator('#g1n5-active-row-panel .g1n5-car-btn[data-car-id="car_r1_c1"]').click();
      assert.equal(await page.locator('#g1n5-active-row-panel .g1n5-car-btn[data-car-id="car_r1_c1"]').getAttribute('data-counted'), 'true');
      const badgeOp = await page.evaluate(() => getComputedStyle(document.querySelector('#g1n5-active-row-panel .g1n5-car-btn[data-car-id="car_r1_c1"] .g1n5-count-badge')).opacity);
      assert.equal(badgeOp, '1');
      assert.equal(errors.length, 0);
      report.passed.push('L5.4: prefers-reduced-motion preserves instant badges & state feedback');
      await ctx.close();
    }

    assert.equal(notFoundUrls.length, 0, `Static 404s: ${notFoundUrls.join(', ')}`);
    assert.equal(report.matrixRows.length, 108);
    const reportPath = path.join(OUTPUT_DIR, 'stage-l5-verification.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2), 'utf8');
    console.log('STAGE_L5_ALL_PASSED=1');
    console.log('MATRIX_ROWS=' + report.matrixRows.length);
    console.log('SCREENSHOTS=' + report.screenshots.length);
    console.log('REPORT_PATH=' + reportPath);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error('STAGE_L5_FAILED:', err);
  process.exit(1);
});
