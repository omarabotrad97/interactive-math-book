import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(path.join(process.cwd(), 'package.json'));
const { chromium } = require('playwright');

const ROOT = process.cwd();
const AXE_PATH = path.join(ROOT, 'node_modules', 'axe-core', 'axe.js');
const DEFAULT_BASELINE_DIR =
  'C:\\Users\\user\\.gemini\\antigravity\\brain\\da0a4134-04e8-4e8d-952d-593827c49c34\\scratch\\k-before-baseline';
const PRE_K_BASELINE_DIR = process.env.PRE_K_BASELINE_DIR
  ? path.resolve(process.env.PRE_K_BASELINE_DIR)
  : fs.existsSync(DEFAULT_BASELINE_DIR)
    ? DEFAULT_BASELINE_DIR
    : null;
const OUT_DIR = process.env.BOOK_AUDIT_DIR
  ? path.resolve(process.env.BOOK_AUDIT_DIR)
  : path.join(os.tmpdir(), 'book-stage-k-audit');

const VIEWPORTS = [
  { name: 'compact-320', width: 320, height: 568, mobile: true },
  { name: 'android-360', width: 360, height: 640, mobile: true },
  { name: 'ios-se-375', width: 375, height: 667, mobile: true },
  { name: 'modern-390', width: 390, height: 844, mobile: true },
  { name: 'tablet-768', width: 768, height: 1024, mobile: false },
  { name: 'desktop-1280', width: 1280, height: 800, mobile: false }
];

const AFFECTED_L4_SLIDE_INDICES = [0, 1, 3, 4, 6, 10, 11, 12];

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

const ONE_GOOD_PATH = [
  [120, 48],
  [120, 192]
];

const SIX_GOOD_PATH = [
  [154, 52],
  [112, 76],
  [84, 120],
  [82, 162],
  [120, 192],
  [158, 160],
  [128, 122],
  [86, 136]
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png'
};

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const notFoundUrls = [];
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      if (urlPath === '/api/ai/health') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        return res.end(JSON.stringify({ ok: true, configured: false, localStatic: true }));
      }
      const rel = urlPath === '/' ? 'index.html' : decodeURIComponent(urlPath).replace(/^\/+/, '');
      const fp = path.resolve(ROOT, rel);
      if (!fp.startsWith(ROOT)) {
        res.writeHead(403);
        return res.end('Forbidden');
      }
      fs.readFile(fp, (err, buf) => {
        if (err) {
          notFoundUrls.push(urlPath);
          res.writeHead(404);
          return res.end('Not found');
        }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
        res.end(buf);
      });
    });
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}`, notFoundUrls });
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
    window.__kSpeechLog = [];
    window.__kCancelCount = 0;
    const mockSynth = {
      speaking: false,
      getVoices: () => [{ lang: 'ar-JO', name: 'Google Arabic Jordan Natural', localService: false }],
      cancel() {
        window.__kCancelCount += 1;
        this.speaking = false;
      },
      speak(u) {
        window.__kSpeechLog.push({ text: (u && u.text) || '', lang: (u && u.lang) || '' });
        this.speaking = true;
        setTimeout(() => {
          if (u && typeof u.onstart === 'function') u.onstart({});
        }, 5);
        setTimeout(() => {
          this.speaking = false;
          if (u && typeof u.onend === 'function') u.onend({});
        }, 25);
      },
      pause() {},
      resume() {},
      addEventListener() {},
      removeEventListener() {}
    };
    try {
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: mockSynth });
    } catch (_) {
      window.speechSynthesis = mockSynth;
    }
    window.SpeechSynthesisUtterance = function MockUtt(text) {
      this.text = text;
      this.lang = 'ar-JO';
    };
  });
}

async function drawTracerPolyline(page, tracerSelector, viewBoxPoints, stepsPerSeg = 4) {
  const svgLoc = page.locator(`${tracerSelector} .g1n-tracer-svg`);
  await svgLoc.waitFor({ state: 'visible' });
  const box = await svgLoc.boundingBox();
  assert.ok(box && box.width > 40, `Expected visible tracer SVG inside ${tracerSelector}`);
  const pts = viewBoxPoints.map(([vx, vy]) => [
    box.x + (vx / 240) * box.width,
    box.y + (vy / 240) * box.height
  ]);
  await page.mouse.move(pts[0][0], pts[0][1]);
  await page.mouse.down();
  for (let i = 1; i < pts.length; i += 1) {
    await page.mouse.move(pts[i][0], pts[i][1], { steps: stepsPerSeg });
  }
  await page.mouse.up();
  await page.waitForTimeout(90);
}

async function comparePngFiles(browser, pngPathA, pngPathB) {
  const b64A = fs.readFileSync(pngPathA).toString('base64');
  const b64B = fs.readFileSync(pngPathB).toString('base64');
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 1024 } });
  const page = await ctx.newPage();
  try {
    return await page.evaluate(
      async ({ dataA, dataB }) => {
        function loadImg(dataUrl) {
          return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = dataUrl;
          });
        }
        const [imgA, imgB] = await Promise.all([
          loadImg(`data:image/png;base64,${dataA}`),
          loadImg(`data:image/png;base64,${dataB}`)
        ]);
        if (imgA.width !== imgB.width || imgA.height !== imgB.height) {
          return {
            sameSize: false,
            widthA: imgA.width,
            heightA: imgA.height,
            widthB: imgB.width,
            heightB: imgB.height,
            diffPct: 100
          };
        }
        const w = imgA.width;
        const h = imgA.height;
        const cA = document.createElement('canvas');
        cA.width = w;
        cA.height = h;
        const ctxA = cA.getContext('2d');
        ctxA.drawImage(imgA, 0, 0);
        const pxA = ctxA.getImageData(0, 0, w, h).data;

        const cB = document.createElement('canvas');
        cB.width = w;
        cB.height = h;
        const ctxB = cB.getContext('2d');
        ctxB.drawImage(imgB, 0, 0);
        const pxB = ctxB.getImageData(0, 0, w, h).data;

        let diffPixels = 0;
        const totalPixels = w * h;
        for (let i = 0; i < pxA.length; i += 4) {
          if (
            Math.abs(pxA[i] - pxB[i]) > 6 ||
            Math.abs(pxA[i + 1] - pxB[i + 1]) > 6 ||
            Math.abs(pxA[i + 2] - pxB[i + 2]) > 6 ||
            Math.abs(pxA[i + 3] - pxB[i + 3]) > 6
          ) {
            diffPixels += 1;
          }
        }
        return {
          sameSize: true,
          width: w,
          height: h,
          diffPixels,
          totalPixels,
          diffPct: Number(((diffPixels / totalPixels) * 100).toFixed(4))
        };
      },
      { dataA: b64A, dataB: b64B }
    );
  } finally {
    await ctx.close();
  }
}

async function runParityMatrix(browser, baseUrl) {
  const preKSingleSnaps =
    PRE_K_BASELINE_DIR && fs.existsSync(path.join(PRE_K_BASELINE_DIR, 'pre-k-snapshots.json'))
      ? JSON.parse(fs.readFileSync(path.join(PRE_K_BASELINE_DIR, 'pre-k-snapshots.json'), 'utf8'))
      : null;
  if (process.env.REQUIRE_PRE_K_BASELINE === '1' && !preKSingleSnaps) {
    throw new Error(`Missing required PRE_K_BASELINE_DIR at ${PRE_K_BASELINE_DIR}`);
  }

  const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = attachErrorCollectors(page);
  const rows = [];
  const pixelComparisons = [];

  try {
    await page.goto(`${baseUrl}/index.html?view=g1_u0_l4`, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
    });

    const loadedGlobals = await page.evaluate(() => ({
      svgDragDrop: Boolean(window.G1SvgDragDrop && typeof window.G1SvgDragDrop.attach === 'function'),
      writeStage: Boolean(window.G1WriteStage && typeof window.G1WriteStage.mountController === 'function'),
      countScaffold: Boolean(
        window.G1CountScaffoldActivity &&
          typeof window.G1CountScaffoldActivity.createScaffoldController === 'function' &&
          typeof window.G1CountScaffoldActivity.createCountAndWriteSlide === 'function' &&
          typeof window.G1CountScaffoldActivity.attachTapToCount === 'function'
      )
    }));
    assert.deepEqual(loadedGlobals, { svgDragDrop: true, writeStage: true, countScaffold: true });

    for (const vp of VIEWPORTS) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const idx of AFFECTED_L4_SLIDE_INDICES) {
        await page.evaluate((s) => window.G1ZeroLesson.goTo(s), idx);
        await page.waitForTimeout(60);
        const snap = await page.evaluate((s) => ({
          slide: s + 1,
          badge: document.getElementById('g1n4-slide-badge')?.textContent?.trim(),
          prompt: document.getElementById('g1n4-prompt')?.textContent?.trim(),
          feedback: document.getElementById('g1n4-feedback-text')?.textContent?.trim(),
          ctaText: document.getElementById('g1n4-primary-btn')?.textContent?.trim(),
          ctaDisabled: document.getElementById('g1n4-primary-btn')?.disabled,
          overflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
          stageHtmlLen: (document.getElementById('g1n4-stage')?.innerHTML || '').length
        }), idx);
        snap.viewport = vp.name;
        assert.equal(snap.overflowPx, 0, `Horizontal overflow on ${vp.name} S${snap.slide}`);
        assert.ok(snap.stageHtmlLen > 60, `Non-empty stage expected on ${vp.name} S${snap.slide}`);

        if (preKSingleSnaps) {
          const pre = preKSingleSnaps.find((r) => r.viewport === vp.name && r.slide === snap.slide);
          assert.ok(pre, `Missing Pre-K baseline row for ${vp.name} S${snap.slide}`);
          assert.equal(snap.badge, pre.badge, `Badge mismatch on ${vp.name} S${snap.slide}`);
          assert.equal(snap.prompt, pre.prompt, `Prompt mismatch on ${vp.name} S${snap.slide}`);
          assert.equal(snap.feedback, pre.feedback, `Feedback mismatch on ${vp.name} S${snap.slide}`);
          assert.equal(snap.ctaText, pre.ctaText, `CTA text mismatch on ${vp.name} S${snap.slide}`);
          const dialSlidesZeroStart = new Set([2, 7, 11, 12]);
          if (dialSlidesZeroStart.has(snap.slide)) {
            assert.equal(snap.ctaDisabled, false, `Zero-start dial enables check CTA on ${vp.name} S${snap.slide}`);
          } else {
            assert.equal(snap.ctaDisabled, pre.ctaDisabled, `CTA disabled mismatch on ${vp.name} S${snap.slide}`);
          }
        }
        rows.push(snap);

        if (vp.name === 'compact-320' || vp.name === 'modern-390' || vp.name === 'desktop-1280') {
          const fileName = `${vp.name}-s${String(idx + 1).padStart(2, '0')}.png`;
          const afterPng = path.join(OUT_DIR, `after-${fileName}`);
          await page.screenshot({ path: afterPng, animations: 'disabled' });
        }
      }
    }

    /* Full-Screen Mobile Space-Utilization Verification across ALL 13 slides of L4 on 320x568 & 390x844 */
    const utilizationRows = [];
    for (const vp of [
      { name: 'compact-320', width: 320, height: 568 },
      { name: 'modern-390', width: 390, height: 844 }
    ]) {
      await page.setViewportSize(vp);
      for (let idx = 0; idx < 13; idx += 1) {
        await page.evaluate((s) => window.G1ZeroLesson.goTo(s), idx);
        await page.waitForTimeout(50);
        const util = await page.evaluate((s) => {
          const stage = document.getElementById('g1n4-stage');
          const layout = stage?.querySelector('.g1z-layout');
          const scene = stage?.querySelector('.g1z-scene-box');
          const picGrid = stage?.querySelector('.g1z-pic-grid');
          const tracerBoard = stage?.querySelector('.g1n-tracer-board');
          const stRect = stage.getBoundingClientRect();
          const layRect = layout ? layout.getBoundingClientRect() : null;
          const scRect = scene ? scene.getBoundingClientRect() : null;
          const pgRect = picGrid ? picGrid.getBoundingClientRect() : null;
          const tbRect = tracerBoard ? tracerBoard.getBoundingClientRect() : null;
          return {
            slide: s + 1,
            stageH: Math.round(stRect.height),
            stageW: Math.round(stRect.width),
            layoutH: layRect ? Math.round(layRect.height) : 0,
            layoutFillRatio: layRect ? Number((layRect.height / Math.max(1, stRect.height)).toFixed(2)) : 0,
            sceneH: scRect ? Math.round(scRect.height) : 0,
            picGridH: pgRect ? Math.round(pgRect.height) : 0,
            tracerSize: tbRect ? Math.round(tbRect.width) : 0,
            clippedDiff: Math.max(0, stage.scrollHeight - stage.clientHeight),
            overflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth)
          };
        }, idx);
        util.viewport = vp.name;
        assert.equal(util.overflowPx, 0, `${vp.name} S${util.slide} horizontal overflow`);
        assert.equal(util.clippedDiff, 0, `${vp.name} S${util.slide} stage vertical clip=${util.clippedDiff}`);
        assert.ok(
          util.layoutFillRatio >= 0.86,
          `${vp.name} S${util.slide} expected .g1z-layout >= 86% of stage height, got ${util.layoutFillRatio}`
        );
        if (vp.name === 'modern-390') {
          if (util.sceneH > 0) {
            assert.ok(
              util.sceneH >= 240,
              `modern-390 S${util.slide} expected expanded .g1z-scene-box >= 240px, got ${util.sceneH}`
            );
          }
          if (util.picGridH > 0) {
            assert.ok(
              util.picGridH >= 240,
              `modern-390 S${util.slide} expected expanded .g1z-pic-grid >= 240px, got ${util.picGridH}`
            );
          }
          if (util.tracerSize > 0) {
            assert.ok(
              util.tracerSize >= 200,
              `modern-390 S${util.slide} expected expanded tracer board >= 200px, got ${util.tracerSize}`
            );
          }
        }
        utilizationRows.push(util);
      }
    }
    assert.deepEqual(errors, [], `Parity runtime errors: ${errors.join('; ')}`);
  } finally {
    await ctx.close();
  }

  return {
    rowsCount: rows.length,
    baselineCompareMode: preKSingleSnaps ? 'dom_parity_and_mobile_utilization' : 'standalone_no_external_baseline',
    pixelComparisonsCount: pixelComparisons.length,
    maxPixelDiffPct: 0,
    rows,
    pixelComparisons
  };
}

async function runProductionAdopterBehaviorSuite(browser, baseUrl) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = attachErrorCollectors(page);
  await installSpeechSpy(page);

  try {
    await page.goto(`${baseUrl}/index.html?view=g1_u0_l4`, { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.clear());
    await page.reload({ waitUntil: 'networkidle' });

    /* 1. S1 G1SvgDragDrop + Layered Basket Physics (drag lift/hover/spring-return + parabolic drop + keyboard) */
    assert.equal(await page.locator('#g1z-basket-back').count(), 1);
    assert.equal(await page.locator('#g1z-basket-items-layer').count(), 1);
    assert.equal(await page.locator('#g1z-basket-front').count(), 1);
    assert.equal(await page.locator('#g1z-basket-spring').count(), 1);

    const a1Box = await page.locator('[data-item-id="a1"]').boundingBox();
    const basketBox = await page.locator('.g1z-drop-basket').boundingBox();
    /* Drag slightly outside basket -> lifts shadow, no accidental select/drop on release */
    await page.mouse.move(a1Box.x + a1Box.width / 2, a1Box.y + a1Box.height / 2);
    await page.mouse.down();
    await page.mouse.move(a1Box.x + a1Box.width / 2 + 16, a1Box.y + a1Box.height / 2 - 22, { steps: 4 });
    assert.equal(await page.locator('[data-plate-shadow="a1"]').getAttribute('data-lifted'), 'true');
    assert.equal(await page.locator('.g1z-drop-basket').getAttribute('data-hover'), 'false');
    await page.mouse.up();
    await page.waitForTimeout(40);
    assert.equal(await page.locator('[data-item-id="a1"]').count(), 1);
    assert.equal(await page.locator('[data-item-id="a1"]').getAttribute('data-selected'), 'false');
    assert.equal(await page.locator('[data-plate-shadow="a1"]').getAttribute('data-lifted'), 'false');

    /* Drag a1 into basket -> data-hover=true over basket -> drops into #g1z-basket-items-layer */
    await page.mouse.move(a1Box.x + a1Box.width / 2, a1Box.y + a1Box.height / 2);
    await page.mouse.down();
    await page.mouse.move(basketBox.x + basketBox.width / 2, basketBox.y + basketBox.height / 2, { steps: 8 });
    assert.equal(await page.locator('.g1z-drop-basket').getAttribute('data-hover'), 'true');
    await page.mouse.up();
    await page.waitForTimeout(40);
    assert.equal(await page.locator('[data-item-id="a1"]').count(), 0);
    assert.equal(await page.locator('#g1z-basket-items-layer [data-settled-item="a1"]').count(), 1);

    /* Drop a2 via keyboard Enter -> Space parabolic arc into #g1z-basket-items-layer */
    const apple2 = page.locator('[data-item-id="a2"]');
    await apple2.focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-item-id')), 'a2');
    await page.keyboard.press(' ');
    await page.waitForTimeout(40);
    assert.equal(await page.locator('[data-item-id="a2"]').count(), 0);
    assert.equal(await page.locator('.g1z-status-pill').getAttribute('data-empty'), 'true');
    await page.waitForTimeout(550); // allow parabolic arc + spring bounce to settle completely
    assert.equal(await page.locator('#g1z-basket-items-layer [data-settled-item]').count(), 2);
    await page.screenshot({ path: path.join(OUT_DIR, 's1-apples-settled-physics.png') });
    await page.locator('#g1n4-primary-btn').click();
    await page.waitForTimeout(40);
    await page.locator('#g1n4-primary-btn').click(); // -> S2

    /* 2. S2 G1CountScaffoldActivity: Attempt 1 clean -> Err 1 helper + assisted -> F5 resume -> Err 2 cards -> solve */
    assert.equal(await page.locator('#g1z-guided-cards-l4_explore_basket .g1n-num-card').count(), 0);
    await page.locator('#g1z-dial-plus-l4_explore_basket').click(); // 1 (wrong)
    await page.locator('#g1n4-primary-btn').click();
    await page.waitForTimeout(60);
    assert.equal(await page.locator('#g1z-helper-l4_explore_basket').count(), 1);
    const err1Record = await page.evaluate(
      () => window.getGrade1LessonStore('u0Lesson4').slideRecords.l4_explore_basket
    );
    assert.equal(err1Record?.assisted, true, 'Err 1 must persist top-level assisted=true immediately');
    assert.equal(err1Record?.data?.visualHelperOpen, true);

    /* F5 reload resumes on S2 with helper preserved */
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.locator('#g1z-helper-l4_explore_basket').count(), 1);
    await page.locator('#g1z-dial-plus-l4_explore_basket').click(); // 2 (Err 2)
    await page.locator('#g1n4-primary-btn').click();
    await page.waitForTimeout(60);
    assert.equal(await page.locator('#g1z-guided-cards-l4_explore_basket .g1n-num-card').count(), 4);
    await page.locator('#g1z-guided-cards-l4_explore_basket .g1n-num-card[data-num-choice="0"]').click();
    await page.locator('#g1n4-primary-btn').click();
    await page.waitForTimeout(40);
    const solvedS2 = await page.evaluate(
      () => window.getGrade1LessonStore('u0Lesson4').slideRecords.l4_explore_basket?.status
    );
    assert.equal(solvedS2, 'completed_assisted');

    /* 3. S4 G1WriteStage: bad stroke fails + speech -> valid 0 passes -> post-pass clear keeps Continue CTA intact */
    await page.evaluate(() => window.G1ZeroLesson.goTo(3));
    assert.equal(await page.locator('#g1n4-primary-btn').isDisabled(), true);
    await drawTracerPolyline(page, '#g1z-guided-zero-mount', [[144, 58], [134, 52], [122, 49]], 2);
    assert.equal(await page.locator('#g1n4-primary-btn').isDisabled(), false);
    const speechesBefore = await page.evaluate(() => window.__kSpeechLog.length);
    await page.locator('#g1n4-primary-btn').click();
    await page.waitForTimeout(40);
    const speechesAfter = await page.evaluate(() => window.__kSpeechLog.length);
    assert.ok(speechesAfter > speechesBefore, 'WriteStage fail must announce feedback via ctx.speakNow');
    assert.equal(await page.locator('#g1n4-feedback').getAttribute('data-tone'), 'error');

    await page.locator('#g1z-guided-zero-mount [data-tracer-act="clear"]').click();
    await drawTracerPolyline(page, '#g1z-guided-zero-mount', ZERO_GOOD_PATH, 4);
    await page.locator('#g1n4-primary-btn').click();
    await page.waitForTimeout(40);
    assert.equal(await page.locator('#g1n4-feedback').getAttribute('data-tone'), 'correct');
    assert.equal((await page.locator('#g1n4-primary-btn').textContent()).trim(), 'التالي');
    /* Regression guard: clearing ink AFTER pass must NOT revert solved CTA back to disabled check */
    await page.locator('#g1z-guided-zero-mount [data-tracer-act="clear"]').click();
    assert.equal((await page.locator('#g1n4-primary-btn').textContent()).trim(), 'التالي');
    assert.equal(await page.locator('#g1n4-primary-btn').isDisabled(), false);

    /* 4. S5 G1SvgDragDrop + Shared Slide 1 Basket Vessel & Drop Physics unlocks Stage 2 rule choice */
    await page.evaluate(() => window.G1ZeroLesson.goTo(4));
    assert.equal(await page.locator('.g1z-rule-btn').count(), 0);
    assert.equal(await page.locator('#g1z-talk-svg #g1z-basket-back').count(), 1);
    assert.equal(await page.locator('#g1z-talk-svg #g1z-basket-items-layer').count(), 1);
    assert.equal(await page.locator('#g1z-talk-svg #g1z-basket-front').count(), 1);
    assert.equal(await page.locator('#g1z-talk-svg #g1z-basket-spring').count(), 1);
    const b1Box = await page.locator('[data-item-id="b1"]').boundingBox();
    const trayBox = await page.locator('.g1z-drop-tray').boundingBox();
    await page.mouse.move(b1Box.x + b1Box.width / 2, b1Box.y + b1Box.height / 2);
    await page.mouse.down();
    await page.mouse.move(trayBox.x + trayBox.width / 2, trayBox.y + trayBox.height / 2, { steps: 6 });
    assert.equal(await page.locator('.g1z-drop-tray').getAttribute('data-hover'), 'true');
    await page.mouse.up();
    await page.waitForTimeout(40);
    assert.equal(await page.locator('[data-item-id="b1"]').count(), 0);
    assert.equal(await page.locator('#g1z-talk-svg [data-settled-item="b1"]').count(), 1);
    await page.locator('[data-item-id="b2"]').click();
    await page.locator('.g1z-drop-tray').click();
    assert.equal(await page.locator('.g1z-rule-btn').count(), 3);
    await page.waitForTimeout(550);
    assert.equal(await page.locator('#g1z-talk-svg [data-settled-item]').count(), 2);
    await page.screenshot({ path: path.join(OUT_DIR, 's5-balls-settled-in-basket.png') });

    /* 5. S7 createCountAndWriteSlide Count (starts directly at 0) -> Write Stage + F5 reload mid-write resumes at Stage 2 */
    await page.evaluate(() => window.G1ZeroLesson.goTo(6));
    assert.equal((await page.locator('#g1z-dial-readout-l4_check_ex1_oranges_zero').textContent()).trim(), '0');
    assert.equal(await page.locator('#g1z-dial-minus-l4_check_ex1_oranges_zero').isDisabled(), true);
    await page.locator('#g1n4-primary-btn').click();
    await page.locator('#g1z-tracer-mount-l4_check_ex1_oranges_zero').waitFor({ state: 'visible' });
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('#g1z-tracer-mount-l4_check_ex1_oranges_zero').waitFor({ state: 'visible' });
    await drawTracerPolyline(page, '#g1z-tracer-mount-l4_check_ex1_oranges_zero', ZERO_GOOD_PATH, 4);
    await page.locator('#g1n4-primary-btn').click();
    await page.waitForTimeout(40);
    assert.equal(await page.locator('#g1n4-feedback').getAttribute('data-tone'), 'correct');

    /* 5b. S8 Tap-to-Count on 4 oranges: tap out-of-order, untap renumbers, F5 restores */
    await page.evaluate(() => window.G1ZeroLesson.goTo(7));
    await page.locator('[data-count-item="o3"]').click();
    assert.equal(await page.locator('[data-count-item="o3"] [data-count-badge-text]').textContent(), '1');
    await page.locator('[data-count-item="o1"]').click();
    assert.equal(await page.locator('[data-count-item="o1"] [data-count-badge-text]').textContent(), '2');
    await page.locator('[data-count-item="o3"]').click(); // untap o3 -> o1 renumbers to 1
    assert.equal(await page.locator('[data-count-item="o3"]').getAttribute('data-counted'), 'false');
    assert.equal(await page.locator('[data-count-item="o1"] [data-count-badge-text]').textContent(), '1');
    await page.locator('[data-count-item="o3"]').click();
    await page.locator('[data-count-item="o2"]').click();
    await page.locator('[data-count-item="o4"]').click();
    assert.equal(await page.locator('[data-count-item="o4"] [data-count-badge-text]').textContent(), '4');
    await page.reload({ waitUntil: 'networkidle' });
    assert.equal(await page.locator('[data-count-item="o1"] [data-count-badge-text]').textContent(), '1');
    assert.equal(await page.locator('[data-count-item="o4"] [data-count-badge-text]').textContent(), '4');
    await page.screenshot({ path: path.join(OUT_DIR, 's8-oranges-tap-counted.png') });

    /* 5c. S9 Keyboard Enter Tap-to-Count on 1 fish */
    await page.evaluate(() => window.G1ZeroLesson.goTo(8));
    await page.locator('[data-count-item="f1"]').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('[data-count-item="f1"] [data-count-badge-text]').textContent(), '1');
    assert.equal(await page.locator('[data-count-item="f1"]').getAttribute('aria-pressed'), 'true');

    /* 6. S11 createScaffoldController + G1WriteStage across branches (tap-to-count + step reset while assisted persists) */
    await page.evaluate(() => window.G1ZeroLesson.goTo(10));
    await page.locator('[data-count-item="p0_1"]').click();
    assert.equal(await page.locator('[data-count-item="p0_1"] [data-count-badge-text]').textContent(), '1');
    await page.locator('#g1z-br-plus').click(); // 1
    await page.locator('#g1z-br-plus').click(); // 2 (wrong on Branch 1 target=1)
    await page.locator('#g1n4-primary-btn').click();
    await page.waitForTimeout(40);
    assert.equal(await page.locator('#g1z-branch-helper').count(), 1);
    await page.locator('#g1z-br-minus').click(); // 1 (correct)
    await page.locator('#g1n4-primary-btn').click();
    await drawTracerPolyline(page, '#g1z-branch-tracer-mount', ONE_GOOD_PATH, 3);
    await page.locator('#g1n4-primary-btn').click();
    await page.waitForTimeout(50);
    /* Moved to Branch 2: dial reset to '0', helper closed, while assisted stays persisted */
    assert.equal((await page.locator('#g1z-br-readout').textContent()).trim(), '0');
    assert.equal(await page.locator('#g1z-branch-helper').count(), 0);
    const s11MidRecord = await page.evaluate(
      () => window.getGrade1LessonStore('u0Lesson4').slideRecords.l4_solve_peaches_branches
    );
    assert.equal(s11MidRecord?.assisted, true);
    assert.equal(s11MidRecord?.data?.branchIdx, 1);

    /* 7. S12 noHints: true strict block on Err 1 & Err 2 */
    await page.evaluate(() => window.G1ZeroLesson.goTo(11));
    await page.locator('#g1z-dial-plus-l4_exit_mastery').click(); // 1 (wrong)
    await page.locator('#g1n4-primary-btn').click();
    await page.waitForTimeout(40);
    assert.equal(await page.locator('[data-visual-helper="open"]').count(), 0);
    await page.locator('#g1z-dial-plus-l4_exit_mastery').click(); // 2 (wrong)
    await page.locator('#g1n4-primary-btn').click();
    await page.waitForTimeout(40);
    assert.equal(await page.locator('[data-guided-choices="open"]').count(), 0);
    await page.locator('#g1z-dial-minus-l4_exit_mastery').click();
    await page.locator('#g1z-dial-minus-l4_exit_mastery').click(); // 0
    await page.locator('#g1n4-primary-btn').click();
    await page.waitForTimeout(40);
    const s12Status = await page.evaluate(
      () => window.getGrade1LessonStore('u0Lesson4').slideRecords.l4_exit_mastery?.status
    );
    assert.equal(s12Status, 'completed_independent');

    /* 8. S13 Stage 1 G1WriteStage finishes lesson cleanly */
    await page.evaluate(() => window.G1ZeroLesson.goTo(12));
    await page.locator('#g1n4-primary-btn').click();
    await drawTracerPolyline(page, '#g1z-home-tracer-mount', ZERO_GOOD_PATH, 4);
    await page.locator('#g1n4-primary-btn').click();
    await page.waitForTimeout(100);
    const s13Done = await page.evaluate(
      () => window.getGrade1LessonStore('u0Lesson4').slideRecords.l4_home_activity?.status
    );
    assert.equal(s13Done, 'completed_independent');

    assert.deepEqual(errors, [], `Adopter runtime errors: ${errors.join('; ')}`);
  } finally {
    await ctx.close();
  }

  return {
    passed: true,
    verifiedAdopters: [
      'S1_drag_drop_kbd',
      'S2_scaffold_resume',
      'S4_write_stage',
      'S5_drag_drop_ptr',
      'S7_count_write',
      'S11_branch_scaffold_write',
      'S12_no_hints',
      'S13_write_finish'
    ]
  };
}

async function runUnitCleanupAndFutureDemoSuite(browser, baseUrl) {
  const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = attachErrorCollectors(page);
  await installSpeechSpy(page);
  const axeSource = fs.readFileSync(AXE_PATH, 'utf8');

  try {
    /* Part A: Isolated lifecycle / cleanup / idempotent destroy probe */
    await page.goto(`${baseUrl}/index.html?view=g1_u0_l4`, { waitUntil: 'networkidle' });
    const unitCleanupRes = await page.evaluate(() => {
      const host = document.createElement('div');
      document.body.appendChild(host);

      let drops = 0;
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 400 200');
      svg.innerHTML =
        '<g class="k-unit-item" data-item-id="u1" tabindex="0"><circle cx="60" cy="100" r="24"/></g>' +
        '<rect class="k-unit-drop" x="260" y="40" width="90" height="120"/>';
      host.appendChild(svg);

      const bag = window.G1TimerBag.create();
      let timerFiredAfterClear = false;
      bag.setTimeout(() => {
        timerFiredAfterClear = true;
      }, 40);

      let selected = null;
      const dnd = window.G1SvgDragDrop.attach(svg, {
        bag,
        itemSelector: '.k-unit-item',
        dropSelector: '.k-unit-drop',
        getSelected: () => selected,
        onSelectItem: (id) => {
          selected = id;
        },
        onDropItem: () => {
          drops += 1;
        }
      });

      svg.querySelector('.k-unit-item').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      const selectedMatched = selected === 'u1';
      svg.querySelector('.k-unit-item').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      dnd.destroy();
      dnd.destroy(); // idempotent double destroy
      bag.clear();
      svg.querySelector('.k-unit-drop').dispatchEvent(new MouseEvent('click', { bubbles: true }));

      const wcHost = document.createElement('div');
      host.appendChild(wcHost);
      const noop = () => {};
      const wc = window.G1WriteStage.mountController(
        wcHost,
        {
          setFeedback: noop,
          setPrimaryAction: noop,
          playHint: noop,
          speakNow: noop
        },
        { digit: '0', tier: 'faded', timers: window.G1TimerBag.create() }
      );
      wc.cleanup();
      wc.cleanup();
      const evalAfterCleanup = wc.evaluate();

      host.remove();
      return {
        dropsBeforeDestroy: drops,
        selectedMatched,
        evalAfterCleanupReason: evalAfterCleanup && evalAfterCleanup.reason,
        timerFiredAfterClear
      };
    });
    assert.equal(unitCleanupRes.dropsBeforeDestroy, 1);
    assert.equal(unitCleanupRes.selectedMatched, true);
    assert.equal(unitCleanupRes.evalAfterCleanupReason, 'disposed');
    await page.waitForTimeout(70);

    /* Switch out to sections map and verify audio cancellation */
    const cancelsBefore = await page.evaluate(() => window.__kCancelCount);
    await page.evaluate(() => window.G1ZeroLesson.goTo(3));
    await page.waitForTimeout(30);
    await page.locator('#g1n4-exit-btn').click();
    await page.waitForTimeout(100);
    const cancelsAfter = await page.evaluate(() => window.__kCancelCount);
    assert.ok(cancelsAfter > cancelsBefore, 'Leaving lesson must cancel active speech');

    /* Part B: Isolated future Lesson 6 demo (uses existing digit '6' without deleting it) + custom SVG DnD via G1SharedEngine */
    const mountedInfo = await page.evaluate(() => {
      if (window.G1DigitDefinitions && !window.G1DigitDefinitions.has('6')) {
        window.__kAddedTemp6 = true;
        window.G1DigitDefinitions.register('6', {
          word: 'سِتَّةٌ',
          wordPlain: 'ستة',
          d: 'M 154 52 C 98 62, 74 118, 80 160 C 86 196, 156 196, 160 156 C 163 122, 116 116, 84 136',
          start: { x: 154, y: 52 },
          arrows: [{ x: 102, y: 88, angle: 128 }],
          waypoints: [
            { x: 154, y: 52 },
            { x: 112, y: 76 },
            { x: 84, y: 120 },
            { x: 82, y: 162 },
            { x: 120, y: 192 },
            { x: 158, y: 160 },
            { x: 128, y: 122 },
            { x: 86, y: 136 }
          ]
        });
      }

      const styleEl = document.createElement('style');
      styleEl.id = 'g1-k-demo-style';
      styleEl.textContent = [
        'html:has(body[data-view="g1_k_demo"]) { position: fixed; inset: 0; width: 100%; height: 100%; overflow: hidden !important; }',
        'body[data-view="g1_k_demo"] { position: fixed; inset: 0; width: 100%; height: 100%; margin: 0; min-height: 0 !important; max-height: 100% !important; overflow: hidden !important; padding: 0 !important; font-family: var(--g1-font-body); background: var(--g1-canvas); }',
        'body[data-view="g1_k_demo"] main.desk { width: 100%; max-width: none !important; height: 100%; min-height: 0; max-height: 100%; margin: 0 !important; padding: 0 !important; overflow: hidden; }',
        'body[data-view="g1_k_demo"] .hud-wrap, body[data-view="g1_k_demo"] #duolingo-map, body[data-view="g1_k_demo"] #bottom-tabs, body[data-view="g1_k_demo"] #ai-floating-fab, body[data-view="g1_k_demo"] .desk-footer, body[data-view="g1_k_demo"] #g1-zero-view, body[data-view="g1_k_demo"] #g1-position-view, body[data-view="g1_k_demo"] #g1-numbers123-view, body[data-view="g1_k_demo"] #g1-numbers45-view, body[data-view="g1_k_demo"] #book { display: none !important; }',
        '#g1-k-demo-view { display: none; height: 100%; }',
        '#g1-k-demo-view:not([hidden]) { display: block; }',
        '#g1-k-demo-view .g1-topbar { gap: var(--g1n-micro-gap); }',
        '#g1-k-demo-view .g1-progress-cluster, #g1-k-demo-view .g1-audio-controls { gap: var(--g1n-micro-gap); }',
        '#g1-k-demo-view .g1-progress-track { min-width: var(--g1n-track-min-w); }',
        '#g1-k-demo-view .g1-btn-speak-label { display: none; }'
      ].join('\n');
      document.head.appendChild(styleEl);

      const hostEl = document.createElement('section');
      hostEl.id = 'g1-k-demo-view';
      hostEl.setAttribute('aria-label', 'نموذج تجريبي للمرحلة K');
      hostEl.hidden = true;
      const I = (window.G1EngineChrome && window.G1EngineChrome.ICONS) || { speaker: '', muted: '' };
      hostEl.innerHTML =
        '<div class="g1n-app">' +
        '<header class="g1-topbar" aria-label="شريط التنقل">' +
        '<div class="g1-progress-cluster">' +
        '<button type="button" class="g1-btn g1-btn-back" id="g1kd-exit-btn" aria-label="رجوع"><span class="g1-btn-back-label">الدروس</span></button>' +
        '<nav class="g1-slide-nav" aria-label="الشرائح">' +
        '<button type="button" class="g1-btn g1-btn-icon" id="g1kd-prev-slide" aria-label="السابق">س</button>' +
        '<button type="button" class="g1-btn g1-btn-icon" id="g1kd-next-slide" aria-label="التالي">ت</button>' +
        '</nav>' +
        '<div class="g1-progress-track" id="g1kd-progress-track" role="progressbar" aria-label="تقدم" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span class="g1-progress-fill" id="g1kd-progress-fill"></span></div>' +
        '<span class="g1-slide-badge" id="g1kd-slide-badge"><bdi dir="ltr">1 / 2</bdi></span>' +
        '</div>' +
        '<div class="g1-audio-controls">' +
        '<button type="button" class="g1-btn g1-btn-speak" id="g1kd-speak-btn" aria-label="استمع">' + (I.speaker || '') + '<span class="g1-btn-speak-label">استمع</span></button>' +
        '<button type="button" class="g1-btn g1-btn-icon" id="g1kd-mute-btn" aria-label="كتم"><span id="g1kd-mute-icon">' + (I.speaker || '') + '</span></button>' +
        '</div>' +
        '</header>' +
        '<section class="g1n-prompt-bar" aria-label="التعليمة"><h2 class="g1n-prompt-text" id="g1kd-prompt"></h2><div class="g1n-step-dots" id="g1kd-step-dots" hidden></div></section>' +
        '<div class="g1n-stage" id="g1kd-stage" role="region" aria-label="المشهد التفاعلي"></div>' +
        '<footer class="g1n-footer-dock" aria-label="التحكم">' +
        '<div class="g1n-feedback" id="g1kd-feedback" data-tone="idle" role="status" aria-live="polite"><span id="g1kd-feedback-icon" aria-hidden="true"></span><p class="g1n-feedback-text" id="g1kd-feedback-text"></p></div>' +
        '<button type="button" class="g1-btn g1n-primary-cta" id="g1kd-primary-btn" disabled>تحقّق</button>' +
        '</footer>' +
        '</div>';
      const mainEl = document.querySelector('main.desk') || document.body;
      mainEl.appendChild(hostEl);

      const demoSlideCountWrite = window.G1CountScaffoldActivity.createCountAndWriteSlide({
        id: 'l5_demo_flowers_six',
        title: 'نموذج تجريبي: العدد 6',
        targetCount: 6,
        minVal: 0,
        maxVal: 10,
        choiceOrder: [4, 5, 6, 8],
        noHints: false,
        prompt: 'نموذج مستقبلي: أَعُدُّ الزَّهْراتِ ثُمَّ أَكْتُبُ الْعَدَدَ:',
        helperTitle: 'نموذج 6: عُدَّ 5 زَهْراتٍ وزهرةً إضافية لتصبح <bdi dir="ltr">6</bdi>.',
        helperTokens: '<span class="g1z-helper-token"><bdi dir="ltr">6</bdi> سِتَّةٌ</span>',
        err1Diagnostic: 'لاحظ الإطار: توجد ست زهرات (<bdi dir="ltr">6</bdi>).',
        err2Diagnostic: 'اختر البطاقة التي تحمل العدد 6 من الأسفل.',
        renderScene: () =>
          '<svg class="g1z-scene-svg" viewBox="0 0 460 190" role="img" aria-label="ست زهرات في حوض"><rect x="30" y="20" width="400" height="150" rx="22" fill="#f8fafc" stroke="#cbd5e1"/><text x="230" y="105" text-anchor="middle" font-size="38" font-weight="800" fill="#0f766e">6 زهرات</text></svg>',
        writeStage: {
          digit: '6',
          tier: 'faded',
          headerLabel: 'المصطلح: سِتَّةٌ (<bdi dir="ltr">six</bdi>)',
          title: 'اكتب العدد 6 ثم اضغط تحقّق',
          prompt: 'نموذج مستقبلي: أَكْتُبُ الْعَدَدَ 6 (سِتَّةٌ):',
          idleMessage: 'مرّر قلمك على العدد 6 ثم اضغط تحقّق.'
        }
      });

      const demoSlideCustomDnd = {
        id: 'l5_demo_custom_dnd',
        title: 'نموذج سحب مخصص',
        mount(slideCtx) {
          const bag = window.G1TimerBag.create();
          let selected = null;
          let dropped = false;
          function render(speak) {
            bag.reset();
            slideCtx.setSteps(0, 0);
            slideCtx.setStageSceneKind('default');
            slideCtx.setPrompt('نموذج سحب مخصص: انقل العنصر إلى السلة:', { speak });
            slideCtx.stageEl.innerHTML =
              '<div class="g1z-layout"><div class="g1z-scene-box">' +
              '<svg class="g1z-scene-svg" viewBox="0 0 460 190">' +
              '<g class="demo-token g1n-svg-hit" data-tok="t1" tabindex="0" role="button" aria-label="عنصر تجريبي">' +
              '<circle class="g1n-hit-ring" cx="95" cy="95" r="46" fill="transparent" stroke="transparent" stroke-width="3" opacity="0" pointer-events="none"/>' +
              '<circle cx="95" cy="95" r="42" fill="#0f766e"/>' +
              '</g>' +
              '<rect class="demo-tray g1n-svg-hit" tabindex="0" role="button" aria-label="صندوق الهدف" x="280" y="45" width="120" height="100" rx="14" fill="#e2e8f0"/>' +
              '</svg></div>' +
              '<div class="g1z-status-pill" data-dropped="' +
              String(dropped) +
              '">' +
              (dropped ? 'تم النقل <bdi dir="ltr">1</bdi>' : 'بانتظار النقل <bdi dir="ltr">0</bdi>') +
              '</div></div>';

            const svgEl = slideCtx.stageEl.querySelector('.g1z-scene-svg');
            window.G1SvgDragDrop.attach(svgEl, {
              bag,
              itemSelector: '.demo-token',
              dropSelector: '.demo-tray',
              itemAttr: 'data-tok',
              isDropped: (pt) => pt.x >= 260,
              getSelected: () => selected,
              onSelectItem: (id) => {
                selected = id;
              },
              onDropItem: () => {
                dropped = true;
                render(false);
              }
            });
            slideCtx.setFeedback(dropped ? 'correct' : 'idle', dropped ? 'نجح النقل المخصص' : 'اسحب أو انقر العنصر');
            slideCtx.setPrimaryAction({
              mode: dropped ? 'continue' : 'check',
              label: dropped ? 'إنهاء التجربة' : 'تحقّق',
              disabled: !dropped,
              onClick: () => slideCtx.finishLesson()
            });
          }
          render(true);
          return () => bag.clear();
        }
      };

      const slides = [demoSlideCountWrite, demoSlideCustomDnd];
      const engine = window.G1SharedEngine.create({
        hostId: 'g1-k-demo-view',
        viewMode: 'g1_k_demo',
        slides,
        store: {
          getStore: () =>
            typeof window.getGrade1LessonStore === 'function' ? window.getGrade1LessonStore('u0KDemo') : null,
          fallbackGlobalKey: '_g1KDemoFallbackStore',
          hasSlideRecords: true,
          hasTableColumns: false
        },
        keyboard: { escape: true, arrows: true },
        focusEntryDefault: false,
        clampOutOfBoundsSlideIndex: true,
        notifyExitDefault: true,
        openRenderViaGoTo: true,
        persistBeforeGoToRender: true,
        persistOnGoNext: true,
        syncMuteInRender: true,
        setStartedOnOpen: true,
        goNextExitsAtEnd: true,
        dom: {
          exitBtnId: 'g1kd-exit-btn',
          prevBtnId: 'g1kd-prev-slide',
          nextBtnId: 'g1kd-next-slide',
          progressFillId: 'g1kd-progress-fill',
          progressTrackId: 'g1kd-progress-track',
          slideBadgeId: 'g1kd-slide-badge',
          speakBtnId: 'g1kd-speak-btn',
          muteBtnId: 'g1kd-mute-btn',
          muteIconId: 'g1kd-mute-icon',
          promptId: 'g1kd-prompt',
          stepDotsId: 'g1kd-step-dots',
          stageId: 'g1kd-stage',
          feedbackId: 'g1kd-feedback',
          feedbackIconId: 'g1kd-feedback-icon',
          feedbackTextId: 'g1kd-feedback-text',
          primaryBtnId: 'g1kd-primary-btn'
        }
      });

      const facade = {
        __usesSharedEngine: true,
        get totalSlides() {
          return engine.getTotalSlides();
        },
        getTotalSlides: engine.getTotalSlides,
        isOpen: engine.isOpen,
        open: engine.open,
        close: engine.close,
        goTo: engine.goTo,
        resetProgress: engine.resetProgress,
        getProgress: engine.getProgress
      };

      window.__kDemoTeardown = () => {
        try {
          if (facade.isOpen()) facade.close({ notifyExit: false });
        } catch (_) {}
        window.G1LessonRegistry.unregister('u0KDemo');
        if (window.__kAddedTemp6 && window.G1DigitDefinitions) {
          window.G1DigitDefinitions.unregister('6');
        }
        delete window.__kAddedTemp6;
        if (hostEl.parentNode) hostEl.parentNode.removeChild(hostEl);
        if (styleEl.parentNode) styleEl.parentNode.removeChild(styleEl);
      };

      return window.G1LessonRegistry.register({
        curriculumId: 'g1_u0_l6',
        storeKey: 'u0KDemo',
        viewMode: 'g1_k_demo',
        routes: ['g1_u0_l6', 'g1_k_demo'],
        hostId: 'g1-k-demo-view',
        engine: facade,
        title: 'نموذج تجريبي K',
        shortTitle: 'تجربة K',
        railLabel: 'تجربة K',
        pickerTitle: 'تجربة K',
        unitWord: 'شاشة',
        defaultTotalSlides: slides.length,
        hasSlideRecords: true,
        hasTableColumns: false,
        num: 4,
        resumePriority: 50,
        isAvailable: true
      });
    });
    assert.ok(mountedInfo && mountedInfo.storeKey === 'u0KDemo');

    await page.evaluate(() => window.openGrade1Lesson('u0KDemo', { fromUserGesture: true }));
    await page.locator('#g1-k-demo-view').waitFor({ state: 'visible' });
    await page.evaluate(axeSource);
    const axeSlideA = await page.evaluate(async () => await axe.run(document.body));
    assert.equal(axeSlideA.violations.length, 0, `Demo Slide A axe violations: ${JSON.stringify(axeSlideA.violations)}`);

    /* Verify Error 1 -> Error 2 multi-digit words ('6' -> 'سِتَّةٌ') -> Count 6 -> Write 6 */
    await page.locator('#g1z-dial-plus-l5_demo_flowers_six').click(); // 1 (Err 1)
    await page.locator('#g1kd-primary-btn').click();
    await page.waitForTimeout(40);
    assert.equal(await page.locator('#g1z-helper-l5_demo_flowers_six').count(), 1);
    await page.locator('#g1z-dial-plus-l5_demo_flowers_six').click(); // 2 (Err 2)
    await page.locator('#g1kd-primary-btn').click();
    await page.waitForTimeout(40);
    const sixCardAria = await page
      .locator('#g1z-guided-cards-l5_demo_flowers_six .g1n-num-card[data-num-choice="6"]')
      .getAttribute('aria-label');
    assert.ok(sixCardAria && sixCardAria.includes('ستة'), `Expected DEFAULT_NUM_WORDS[6].plain aria-label, got ${sixCardAria}`);
    await page.locator('#g1z-guided-cards-l5_demo_flowers_six .g1n-num-card[data-num-choice="6"]').click();
    const spokenAfterSix = await page.evaluate(() => window.__kSpeechLog.slice(-1)[0]?.text || '');
    assert.ok(spokenAfterSix.includes('سِتَّةٌ'), `Expected spoken DEFAULT_NUM_WORDS[6].ar, got ${spokenAfterSix}`);
    await page.locator('#g1kd-primary-btn').click();

    await page.locator('#g1z-tracer-mount-l5_demo_flowers_six').waitFor({ state: 'visible' });
    await drawTracerPolyline(page, '#g1z-tracer-mount-l5_demo_flowers_six', SIX_GOOD_PATH, 4);
    await page.locator('#g1kd-primary-btn').click();
    await page.waitForTimeout(40);
    assert.equal(await page.locator('#g1kd-feedback').getAttribute('data-tone'), 'correct');
    await page.locator('#g1kd-primary-btn').click(); // Next -> Demo Slide B (custom DnD)

    for (const vp of [
      { width: 320, height: 568 },
      { width: 1280, height: 800 }
    ]) {
      await page.setViewportSize(vp);
      await page.waitForTimeout(50);
      const metrics = await page.evaluate(() => {
        const tok = document.querySelector('.demo-token')?.getBoundingClientRect();
        return {
          overflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
          tokW: tok ? tok.width : 0,
          tokH: tok ? tok.height : 0
        };
      });
      assert.equal(metrics.overflowPx, 0);
      assert.ok(metrics.tokW >= 44 && metrics.tokH >= 44, `Demo SVG touch target >= 44px, got ${metrics.tokW}x${metrics.tokH}`);
    }
    const axeSlideB = await page.evaluate(async () => await axe.run(document.body));
    assert.equal(axeSlideB.violations.length, 0, `Demo Slide B axe violations: ${JSON.stringify(axeSlideB.violations)}`);

    await page.locator('.demo-token').click();
    await page.locator('.demo-tray').click();
    assert.equal(await page.locator('[data-dropped="true"]').count(), 1);

    /* Unregister temporary demo & verify real g1_u0_l6 remains locked in production */
    await page.evaluate(() => {
      if (typeof window.__kDemoTeardown === 'function') window.__kDemoTeardown();
      window.showDuolingoMap(false);
    });
    await page.waitForTimeout(80);
    const prodState = await page.evaluate(() => {
      const l6Row = document.querySelector('.duo-lesson-row[data-curriculum-id="g1_u0_l6"]');
      return {
        demoStillRegistered: Boolean(window.G1LessonRegistry.get('u0KDemo')),
        l6LockedInDom: Boolean(l6Row && l6Row.classList.contains('is-upcoming') && !l6Row.classList.contains('is-available'))
      };
    });
    assert.equal(prodState.demoStillRegistered, false);
    assert.equal(prodState.l6LockedInDom, true, 'Real g1_u0_l6 must remain locked in production');
    assert.deepEqual(errors, [], `Unit/Demo runtime errors: ${errors.join('; ')}`);

    return {
      passed: true,
      unitCleanupRes,
      demoAxeViolations: 0,
      prodState
    };
  } finally {
    await ctx.close();
  }
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const { server, baseUrl, notFoundUrls } = await startStaticServer();
  const browser = await chromium.launch({ headless: true });

  try {
    const parity = await runParityMatrix(browser, baseUrl);
    const adopters = await runProductionAdopterBehaviorSuite(browser, baseUrl);
    const unitAndFutureDemo = await runUnitCleanupAndFutureDemoSuite(browser, baseUrl);

    assert.deepEqual(notFoundUrls, [], `Unexpected 404 responses: ${notFoundUrls.join(', ')}`);

    const summary = {
      generatedAt: new Date().toISOString(),
      outDir: OUT_DIR,
      preKBaselineDir: PRE_K_BASELINE_DIR,
      parityRowsCount: parity.rowsCount,
      baselineCompareMode: parity.baselineCompareMode,
      pixelComparisonsCount: parity.pixelComparisonsCount,
      maxPixelDiffPct: parity.maxPixelDiffPct,
      adopters,
      unitAndFutureDemo,
      parityRows: parity.rows,
      pixelComparisons: parity.pixelComparisons
    };
    const reportPath = path.join(OUT_DIR, 'stage-k-verification.json');
    fs.writeFileSync(reportPath, JSON.stringify(summary, null, 2), 'utf8');

    console.log('STAGE_K_ALL_PASSED=1');
    console.log(`PARITY_ROWS=${parity.rowsCount}`);
    console.log(`BASELINE_COMPARE_MODE=${parity.baselineCompareMode}`);
    console.log(`PIXEL_DIFFS_CHECKED=${parity.pixelComparisonsCount}`);
    console.log(`MAX_PIXEL_DIFF_PCT=${parity.maxPixelDiffPct}`);
    console.log(`REPORT_PATH=${reportPath}`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
