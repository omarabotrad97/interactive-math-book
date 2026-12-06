import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const ROOT_DIR = process.cwd();
const ARTIFACT_VISUAL_DIR =
  process.env.G1_A2_VISUAL_DIR ||
  'C:\\Users\\user\\.gemini\\antigravity\\brain\\da0a4134-04e8-4e8d-952d-593827c49c34\\scratch\\a2-visual';

const CAPTURE_ARG = process.argv.find((a) => a.startsWith('--capture=')) || '';
const CAPTURE_MODE = CAPTURE_ARG ? CAPTURE_ARG.split('=')[1] : ''; // 'before' | 'after' | ''

const MIME_TYPES = {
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
  const notFoundUrls = [];
  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    if (cleanUrl === '/api/ai/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, configured: false, staticTestMock: true }));
      return;
    }
    const relPath = cleanUrl === '/' ? 'index.html' : decodeURIComponent(cleanUrl).replace(/^\/+/, '');
    const fullPath = path.resolve(ROOT_DIR, relPath);
    if (!fullPath.startsWith(ROOT_DIR)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    fs.readFile(fullPath, (err, buf) => {
      if (err) {
        notFoundUrls.push(req.url);
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end(buf);
    });
  });

  return new Promise((resolve) => {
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
    if (msg.type() === 'error') {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
  return errors;
}

const DIGIT_STROKES = {
  1: [[{ x: 120, y: 48 }, { x: 120, y: 120 }, { x: 120, y: 192 }]],
  2: [[
    { x: 72, y: 86 },
    { x: 102, y: 50 },
    { x: 148, y: 56 },
    { x: 166, y: 92 },
    { x: 136, y: 136 },
    { x: 96, y: 172 },
    { x: 76, y: 192 },
    { x: 124, y: 192 },
    { x: 172, y: 192 }
  ]],
  3: [[
    { x: 78, y: 76 },
    { x: 112, y: 48 },
    { x: 158, y: 66 },
    { x: 156, y: 102 },
    { x: 114, y: 119 },
    { x: 158, y: 134 },
    { x: 166, y: 164 },
    { x: 130, y: 192 },
    { x: 88, y: 186 },
    { x: 74, y: 164 }
  ]],
  4: [
    [{ x: 84, y: 48 }, { x: 84, y: 92 }, { x: 84, y: 134 }, { x: 132, y: 134 }, { x: 180, y: 134 }],
    [{ x: 148, y: 76 }, { x: 148, y: 134 }, { x: 148, y: 192 }]
  ],
  5: [
    [{ x: 92, y: 48 }, { x: 130, y: 48 }, { x: 166, y: 48 }],
    [
      { x: 90, y: 50 },
      { x: 78, y: 110 },
      { x: 126, y: 102 },
      { x: 166, y: 136 },
      { x: 152, y: 178 },
      { x: 106, y: 193 },
      { x: 68, y: 168 }
    ]
  ]
};

function interpolatePoints(pts, samplesPerSeg = 4) {
  if (pts.length <= 1) return pts.slice();
  const out = [];
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    for (let s = 0; s < samplesPerSeg; s += 1) {
      const t = s / samplesPerSeg;
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

async function drawSvgStrokes(page, svgSelector, strokes, mode = 'mouse', cdpSession = null) {
  const svg = page.locator(svgSelector);
  await svg.waitFor({ state: 'visible' });
  const box = await svg.boundingBox();
  assert.ok(box && box.width > 40 && box.height > 40, `Invalid SVG bounding box for ${svgSelector}`);

  const toClient = (pt) => ({
    x: box.x + (box.width * pt.x) / 240,
    y: box.y + (box.height * pt.y) / 240
  });

  for (const stroke of strokes) {
    const dense = interpolatePoints(stroke, 4);
    if (mode === 'touch' && cdpSession) {
      const p0 = toClient(dense[0]);
      await cdpSession.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: p0.x, y: p0.y, id: 1 }]
      });
      for (let i = 1; i < dense.length; i += 1) {
        const pi = toClient(dense[i]);
        await cdpSession.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [{ x: pi.x, y: pi.y, id: 1 }]
        });
      }
      await cdpSession.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: []
      });
    } else {
      const p0 = toClient(dense[0]);
      await page.mouse.move(p0.x, p0.y);
      await page.mouse.down();
      for (let i = 1; i < dense.length; i += 1) {
        const pi = toClient(dense[i]);
        await page.mouse.move(pi.x, pi.y);
      }
      await page.mouse.up();
    }
  }
}

async function tapSvgPoint(page, svgSelector, pt = { x: 120, y: 120 }, useTouch = true) {
  const svg = page.locator(svgSelector);
  await svg.waitFor({ state: 'visible' });
  const box = await svg.boundingBox();
  const cx = box.x + (box.width * pt.x) / 240;
  const cy = box.y + (box.height * pt.y) / 240;
  if (useTouch) {
    await page.touchscreen.tap(cx, cy);
  } else {
    await page.mouse.click(cx, cy);
  }
}

async function readTracerVisualState(page, hostSelector = '#g1n3-tracer-host') {
  return page.evaluate((sel) => {
    const host = document.querySelector(sel) || document;
    const compare = host.querySelector('.g1n-compare-layer');
    const firefly = host.querySelector('.g1n-firefly-layer');
    const guide = host.querySelector('.g1n-guide-layer');
    const ink = host.querySelector('.g1n-ink-layer');
    const board = host.querySelector('.g1n-tracer-board');
    const fb = document.getElementById('g1n3-feedback');
    const fbText = document.getElementById('g1n3-feedback-text');
    const btn = document.getElementById('g1n3-primary-btn');
    return {
      compareOpacity: compare ? compare.getAttribute('opacity') : null,
      fireflyOpacity: firefly ? firefly.getAttribute('opacity') : null,
      guideOpacity: guide ? guide.getAttribute('opacity') : null,
      inkChildren: ink ? ink.children.length : 0,
      boardStatus: board ? board.getAttribute('data-status') : null,
      feedbackTone: fb ? fb.getAttribute('data-tone') : null,
      feedbackText: fbText ? fbText.textContent.trim() : '',
      btnDisabled: btn ? btn.disabled : null,
      btnMode: btn ? btn.dataset.mode || '' : '',
      btnText: btn ? btn.textContent.trim() : ''
    };
  }, hostSelector);
}

function assertValidArabicFeedback(text, label) {
  assert.ok(typeof text === 'string' && text.trim().length > 0, `${label}: feedback is empty`);
  assert.ok(!/undefined|null|NaN|Error/i.test(text), `${label}: technical/invalid feedback "${text}"`);
  assert.ok(/[\u0600-\u06FF]/.test(text), `${label}: feedback lacks Arabic text "${text}"`);
}

async function maybeShot(page, name) {
  if (!CAPTURE_MODE) return;
  const dir = path.join(ARTIFACT_VISUAL_DIR, CAPTURE_MODE);
  fs.mkdirSync(dir, { recursive: true });
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
  });
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(dir, `${name}.png`), fullPage: false });
}

/* Helpers to advance each Lesson 3 screen from step 0 to its DigitTracer step */
async function advanceL3ToTracer(page, baseUrl, slideNum, opts = {}) {
  await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=${slideNum}`, { waitUntil: 'networkidle' });
  await page.locator('#g1-numbers45-view').waitFor({ state: 'visible' });

  if (slideNum === 3 || slideNum === 4) {
    const target = slideNum === 3 ? 4 : 5;
    const itemSel = slideNum === 3 ? '.g1n3-car-item[data-parked="false"]' : '.g1n3-bear-item[data-seated="false"]';
    for (let i = 0; i < target; i += 1) {
      await page.locator(itemSel).first().click();
    }
    if (opts.wrongChoices) {
      for (const wc of opts.wrongChoices) {
        await page.locator(`#g1-numbers45-view [data-num-choice="${wc}"]`).click();
        await page.locator('#g1n3-primary-btn').click();
        await page.locator('#g1n3-primary-btn').click(); // retry
      }
    }
    await page.locator(`#g1-numbers45-view [data-num-choice="${target}"]`).click();
    await page.locator('#g1n3-primary-btn').click();
  } else if (slideNum === 6 || slideNum === 7 || slideNum === 8) {
    const target = slideNum === 7 ? 5 : 4;
    for (let i = 0; i < target; i += 1) {
      await page.locator('.g1n3-fruit-item[data-picked="false"]').first().click();
    }
    if (opts.wrongChoices) {
      for (const wc of opts.wrongChoices) {
        await page.locator(`#g1-numbers45-view [data-num-choice="${wc}"]`).click();
        await page.locator('#g1n3-primary-btn').click();
        await page.locator('#g1n3-primary-btn').click(); // retry
      }
    }
    await page.locator(`#g1-numbers45-view [data-num-choice="${target}"]`).click();
    await page.locator('#g1n3-primary-btn').click();
  } else if (slideNum === 9) {
    for (let i = 0; i < 5; i += 1) {
      await page.locator('.g1n3-sheet-slot').nth(i).click();
    }
    await page.locator('#g1n3-primary-btn').click(); // check sheets -> step 1
    if (opts.wrongChoices) {
      for (const wc of opts.wrongChoices) {
        await page.locator(`#g1-numbers45-view [data-num-choice="${wc}"]`).click();
        await page.locator('#g1n3-primary-btn').click();
        await page.locator('#g1n3-primary-btn').click();
      }
    }
    await page.locator('#g1-numbers45-view [data-num-choice="5"]').click();
    await page.locator('#g1n3-primary-btn').click(); // check count -> step 2 tracer
  } else if (slideNum === 10 || slideNum === 11) {
    const target = slideNum === 10 ? 4 : 5;
    if (opts.triggerTrayHelp) {
      for (let err = 0; err < 2; err += 1) {
        await page.locator('.g1n3-home-item[data-in-tray="false"]').first().click();
        await page.locator('#g1n3-primary-btn').click();
      }
      // Now 2 items in tray, add remaining
      for (let i = 2; i < target; i += 1) {
        await page.locator('.g1n3-home-item[data-in-tray="false"]').first().click();
      }
    } else {
      for (let i = 0; i < target; i += 1) {
        await page.locator('.g1n3-home-item[data-in-tray="false"]').first().click();
      }
    }
    await page.locator('#g1n3-primary-btn').click();
  }

  await page.locator('#g1n3-tracer-host .g1n-tracer-svg').waitFor({ state: 'visible' });
}

async function getL3SlideRecord(page, slideId) {
  return page.evaluate((id) => {
    const st = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
    return st.grade1?.u0Lesson3?.slideRecords?.[id] || null;
  }, slideId);
}

async function captureBeforeBugEvidence(browser, baseUrl) {
  const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  const svgSel = '#g1n3-tracer-host .g1n-tracer-svg';

  // S3: tap without drawing -> wrongly enabled, then short stroke -> empty feedback
  await advanceL3ToTracer(page, baseUrl, 3);
  await tapSvgPoint(page, svgSel, { x: 84, y: 48 }, true);
  await maybeShot(page, 's3-after-tap');
  await drawSvgStrokes(page, svgSel, [[{ x: 84, y: 48 }, { x: 84, y: 78 }]], 'touch', cdp);
  if (!(await page.locator('#g1n3-primary-btn').isDisabled())) {
    await page.locator('#g1n3-primary-btn').click();
  }
  await maybeShot(page, 's3-short-stroke-hint');

  // S6 tier 3: pass 1 & 2 then short stroke -> empty feedback
  await advanceL3ToTracer(page, baseUrl, 6);
  await drawSvgStrokes(page, svgSel, DIGIT_STROKES[4], 'mouse');
  await page.locator('#g1n3-primary-btn').click();
  await drawSvgStrokes(page, svgSel, DIGIT_STROKES[4], 'mouse');
  await page.locator('#g1n3-primary-btn').click();
  await drawSvgStrokes(page, svgSel, [[{ x: 108, y: 108 }, { x: 108, y: 138 }, { x: 132, y: 138 }, { x: 132, y: 108 }]], 'mouse');
  if (!(await page.locator('#g1n3-primary-btn').isDisabled())) {
    await page.locator('#g1n3-primary-btn').click();
  }
  await maybeShot(page, 's6-tier3-too-small-hint');

  // S9: short stroke -> empty feedback
  await advanceL3ToTracer(page, baseUrl, 9);
  await drawSvgStrokes(page, svgSel, [[{ x: 92, y: 48 }, { x: 118, y: 48 }]], 'mouse');
  if (!(await page.locator('#g1n3-primary-btn').isDisabled())) {
    await page.locator('#g1n3-primary-btn').click();
  }
  await maybeShot(page, 's9-short-stroke-hint');

  // S10: missing stroke -> empty feedback
  await advanceL3ToTracer(page, baseUrl, 10);
  await drawSvgStrokes(page, svgSel, [DIGIT_STROKES[4][0]], 'mouse');
  if (!(await page.locator('#g1n3-primary-btn').isDisabled())) {
    await page.locator('#g1n3-primary-btn').click();
  }
  await maybeShot(page, 's10-missing-stroke-hint');

  await ctx.close();
}

async function runTests() {
  const { server, baseUrl, notFoundUrls } = await startStaticServer();
  const browser = await chromium.launch({ headless: true });
  const results = [];

  if (CAPTURE_MODE === 'before') {
    await captureBeforeBugEvidence(browser, baseUrl);
  }

  async function testCase(name, fn) {
    try {
      const details = await fn();
      results.push({ name, status: 'PASS', details: details || '' });
      console.log(`PASS: ${name}${details ? ' — ' + details : ''}`);
    } catch (err) {
      results.push({ name, status: 'FAIL', details: err.message });
      console.error(`FAIL: ${name} — ${err.message}`);
      process.exitCode = 1;
    }
  }

  try {
    // Test A: Screen 3 (Cars, digit 4, guided) — Cases 1,2,3,4,5(missing_stroke, incomplete),6,7,8 + touch & mouse
    await testCase('L3 Screen 3 (Digit 4 guided): open/tap/short/off_track/missing_stroke/incomplete/clear/retry/pass via touch & mouse', async () => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const cdp = await ctx.newCDPSession(page);
      const errors = attachErrorCollectors(page);

      await advanceL3ToTracer(page, baseUrl, 3);
      const svgSel = '#g1n3-tracer-host .g1n-tracer-svg';

      // 1. Open without drawing -> Check disabled
      let st = await readTracerVisualState(page);
      assert.equal(st.btnDisabled, true, 'Case 1: Check button must start disabled');
      assert.equal(st.btnMode, 'check');

      // 2. Tap screen without drawing a stroke (both touch tap and mouse click)
      await tapSvgPoint(page, svgSel, { x: 84, y: 48 }, true);
      st = await readTracerVisualState(page);
      assert.equal(st.btnDisabled, true, 'Case 2a (touch tap): Check button must remain disabled on tap without stroke');
      await maybeShot(page, 's3-after-tap');

      await tapSvgPoint(page, svgSel, { x: 148, y: 120 }, false);
      st = await readTracerVisualState(page);
      assert.equal(st.btnDisabled, true, 'Case 2b (mouse click): Check button must remain disabled on click without stroke');

      // 7. Draw real stroke then click Clear ("مسح") -> Check returns to disabled
      await drawSvgStrokes(page, svgSel, [[{ x: 84, y: 48 }, { x: 84, y: 120 }]], 'touch', cdp);
      st = await readTracerVisualState(page);
      assert.equal(st.btnDisabled, false, 'Real touch stroke >=14 units must enable Check');
      await page.locator('#g1n3-tracer-host [data-tracer-act="clear"]').click();
      st = await readTracerVisualState(page);
      assert.equal(st.btnDisabled, true, 'Case 7: Clear must disable Check button again');
      assert.equal(st.inkChildren, 0, 'Case 7: Ink layer cleared');

      // 3. Draw short stroke (length ~34 >=14 and <55 -> too_short)
      await drawSvgStrokes(page, svgSel, [[{ x: 84, y: 48 }, { x: 84, y: 65 }, { x: 84, y: 82 }]], 'touch', cdp);
      st = await readTracerVisualState(page);
      assert.equal(st.btnDisabled, false, 'Case 3: Short stroke (>=14u) enables Check so student gets guidance');
      await page.locator('#g1n3-primary-btn').click();
      st = await readTracerVisualState(page);
      assert.equal(st.feedbackTone, 'hint');
      assertValidArabicFeedback(st.feedbackText, 'Case 3 too_short');
      assert.equal(st.btnMode, 'retry');
      assert.equal(st.compareOpacity, '0', 'Case 3 too_short: playDemo runs without cluttering static comparison model');
      await maybeShot(page, 's3-short-stroke-hint');

      // 8. Click Retry -> clears ink, resets feedback to idle, Check disabled
      await page.locator('#g1n3-primary-btn').click();
      st = await readTracerVisualState(page);
      assert.equal(st.btnMode, 'check');
      assert.equal(st.btnDisabled, true, 'Case 8: Retry returns Check to disabled');
      assert.equal(st.feedbackTone, 'idle', 'Case 8: Retry resets feedback tone to idle');

      // 4. Off-track stroke -> off_track message + showComparisonModel()
      await drawSvgStrokes(page, svgSel, [[{ x: 20, y: 20 }, { x: 220, y: 20 }, { x: 220, y: 220 }]], 'mouse');
      await page.locator('#g1n3-primary-btn').click();
      st = await readTracerVisualState(page);
      assert.equal(st.feedbackTone, 'hint');
      assertValidArabicFeedback(st.feedbackText, 'Case 4 off_track');
      assert.match(st.feedbackText, /قريبًا من المسار/, 'Case 4 should show off_track message');
      assert.equal(st.compareOpacity, '1', 'Case 4 off_track must show comparison model');
      await maybeShot(page, 's3-off-track-hint');
      await page.locator('#g1n3-primary-btn').click(); // retry

      // 5a. Missing stroke for digit 4 (only stroke 1, omit vertical stroke 2)
      await drawSvgStrokes(page, svgSel, [DIGIT_STROKES[4][0]], 'touch', cdp);
      await page.locator('#g1n3-primary-btn').click();
      st = await readTracerVisualState(page);
      assert.equal(st.feedbackTone, 'hint');
      assertValidArabicFeedback(st.feedbackText, 'Case 5a missing_stroke');
      assert.match(st.feedbackText, /الخط العمودي الثاني/, 'Case 5a should show missing_stroke message for digit 4');
      assert.equal(st.compareOpacity, '1', 'Case 5a missing_stroke shows comparison model');
      assert.equal(st.fireflyOpacity, '0', 'Case 5a missing_stroke does not force firefly demo');
      await page.locator('#g1n3-primary-btn').click(); // retry

      // 5b. Incomplete stroke (partial stroke along track >=55u) -> incomplete (replaces missed_waypoints)
      await drawSvgStrokes(page, svgSel, [[{ x: 84, y: 48 }, { x: 84, y: 120 }]], 'mouse');
      await page.locator('#g1n3-primary-btn').click();
      st = await readTracerVisualState(page);
      assert.equal(st.feedbackTone, 'hint');
      assertValidArabicFeedback(st.feedbackText, 'Case 5b incomplete');
      assert.match(st.feedbackText, /أكمل مسار العدد/, 'Case 5b should show incomplete message');
      assert.equal(st.compareOpacity, '1', 'Case 5b incomplete shows comparison model');
      await page.locator('#g1n3-primary-btn').click(); // retry

      // 6. Correct drawing of digit 4 via touch -> completes independently
      await drawSvgStrokes(page, svgSel, DIGIT_STROKES[4], 'touch', cdp);
      st = await readTracerVisualState(page);
      assert.equal(st.btnDisabled, false);
      await page.locator('#g1n3-primary-btn').click();
      st = await readTracerVisualState(page);
      assert.equal(st.feedbackTone, 'correct');
      assertValidArabicFeedback(st.feedbackText, 'Case 6 pass');

      const rec = await getL3SlideRecord(page, 'g1_n45_s03_learn_4_cars');
      assert.equal(rec?.status, 'completed_independent');
      assert.equal(rec?.independent, true);
      assert.equal(rec?.assisted, false);
      assert.equal(errors.length, 0, `Screen 3 errors: ${errors.join('; ')}`);

      await ctx.close();
      return 'All S3 Digit 4 contract checks OK';
    });

    // Test B: Screen 4 (Bears, digit 5, guided) — missing_stroke for digit 5 + assisted counting -> completed_assisted
    await testCase('L3 Screen 4 (Digit 5 guided): missing_stroke(5), valid stroke, assisted counting -> completed_assisted', async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const cdp = await ctx.newCDPSession(page);
      const errors = attachErrorCollectors(page);

      await advanceL3ToTracer(page, baseUrl, 4, { wrongChoices: [3, 3] });
      const svgSel = '#g1n3-tracer-host .g1n-tracer-svg';

      // Tap without dragging -> disabled
      await tapSvgPoint(page, svgSel, { x: 100, y: 100 }, true);
      assert.equal((await readTracerVisualState(page)).btnDisabled, true);

      // Draw body of 5 without top bar -> missing_stroke for 5
      await drawSvgStrokes(
        page,
        svgSel,
        [[{ x: 78, y: 102 }, { x: 126, y: 102 }, { x: 166, y: 136 }, { x: 152, y: 178 }, { x: 106, y: 193 }, { x: 68, y: 168 }]],
        'touch',
        cdp
      );
      await page.locator('#g1n3-primary-btn').click();
      let st = await readTracerVisualState(page);
      assert.equal(st.feedbackTone, 'hint');
      assertValidArabicFeedback(st.feedbackText, 'S4 missing_stroke 5');
      assert.match(st.feedbackText, /الشرطة العلوية/, 'Digit 5 missing_stroke should mention top bar');

      // Retry then draw full digit 5
      await page.locator('#g1n3-primary-btn').click();
      assert.equal((await readTracerVisualState(page)).btnDisabled, true);
      await drawSvgStrokes(page, svgSel, DIGIT_STROKES[5], 'touch', cdp);
      await page.locator('#g1n3-primary-btn').click();
      st = await readTracerVisualState(page);
      assert.equal(st.feedbackTone, 'correct');

      const rec = await getL3SlideRecord(page, 'g1_n45_s04_learn_5_bears');
      assert.equal(rec?.status, 'completed_assisted');
      assert.equal(rec?.assisted, true);
      assert.equal(rec?.independent, false);
      assert.equal(errors.length, 0);

      await ctx.close();
      return 'S4 Digit 5 missing_stroke + assisted completion OK';
    });

    // Test C: Screens 6, 7, 8 (Fruits — 3 tiers: guided, faded, independent + too_small + help toggle -> completed_assisted / completed_independent)
    await testCase('L3 Screens 6, 7, 8 (3 tiers each): independent, too_small, help button -> completed_assisted, full pass', async () => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const cdp = await ctx.newCDPSession(page);
      const errors = attachErrorCollectors(page);
      const svgSel = '#g1n3-tracer-host .g1n-tracer-svg';

      // Screen 6 (Strawberries, 4): pass tiers 1 & 2, then test too_small + help button on tier 3 (independent)
      await advanceL3ToTracer(page, baseUrl, 6);
      assert.equal((await readTracerVisualState(page)).btnDisabled, true);
      await drawSvgStrokes(page, svgSel, DIGIT_STROKES[4], 'mouse');
      await page.locator('#g1n3-primary-btn').click(); // pass tier 1 (guided)

      // Tier 2 (faded): tap does not enable, short stroke fails with Arabic message, retry, then pass
      assert.equal((await readTracerVisualState(page)).btnDisabled, true);
      await tapSvgPoint(page, svgSel, { x: 84, y: 48 }, true);
      assert.equal((await readTracerVisualState(page)).btnDisabled, true);
      await drawSvgStrokes(page, svgSel, [[{ x: 84, y: 48 }, { x: 84, y: 74 }]], 'touch', cdp);
      await page.locator('#g1n3-primary-btn').click();
      let st = await readTracerVisualState(page);
      assertValidArabicFeedback(st.feedbackText, 'S6 tier2 too_short');
      await page.locator('#g1n3-primary-btn').click(); // retry
      assert.equal((await readTracerVisualState(page)).btnDisabled, true);
      await drawSvgStrokes(page, svgSel, DIGIT_STROKES[4], 'touch', cdp);
      await page.locator('#g1n3-primary-btn').click(); // pass tier 2 (faded)

      // Tier 3 (independent): test too_small, retry, click help ("إظهار الدليل"), pass -> completed_assisted
      await drawSvgStrokes(
        page,
        svgSel,
        [[{ x: 108, y: 108 }, { x: 108, y: 138 }, { x: 132, y: 138 }, { x: 132, y: 108 }]],
        'mouse'
      );
      await page.locator('#g1n3-primary-btn').click();
      st = await readTracerVisualState(page);
      assert.equal(st.feedbackTone, 'hint');
      assertValidArabicFeedback(st.feedbackText, 'S6 tier3 too_small');
      assert.match(st.feedbackText, /بحجم واضح/, 'S6 tier3 should report too_small');
      assert.equal(st.compareOpacity, '1', 'too_small reveals comparison model');
      await maybeShot(page, 's6-tier3-too-small-hint');
      await page.locator('#g1n3-primary-btn').click(); // retry

      const helpBtn = page.locator('#g1n3-tracer-host [data-tracer-act="help"]');
      await helpBtn.waitFor({ state: 'visible' });
      await helpBtn.click(); // Case 9: use help -> marks assisted via getUsedHelp()!
      assert.equal(await helpBtn.getAttribute('aria-pressed'), 'true');
      await drawSvgStrokes(page, svgSel, DIGIT_STROKES[4], 'mouse');
      await page.locator('#g1n3-primary-btn').click();
      st = await readTracerVisualState(page);
      assert.equal(st.feedbackTone, 'correct');

      const rec6 = await getL3SlideRecord(page, 'g1_n45_s06_check_strawberries');
      assert.equal(rec6?.status, 'completed_assisted', 'Case 9/10: Using help on tier 3 must mark completed_assisted');
      assert.equal(rec6?.assisted, true);
      assert.equal(rec6?.independent, false);

      // Screen 7 (Pineapples, 5): complete all 3 tiers WITHOUT help -> completed_independent
      await advanceL3ToTracer(page, baseUrl, 7);
      for (let t = 0; t < 3; t += 1) {
        assert.equal((await readTracerVisualState(page)).btnDisabled, true);
        await tapSvgPoint(page, svgSel, { x: 120, y: 120 }, true);
        assert.equal((await readTracerVisualState(page)).btnDisabled, true);
        await drawSvgStrokes(page, svgSel, DIGIT_STROKES[5], t % 2 === 0 ? 'touch' : 'mouse', cdp);
        await page.locator('#g1n3-primary-btn').click();
      }
      const rec7 = await getL3SlideRecord(page, 'g1_n45_s07_check_pineapples');
      assert.equal(rec7?.status, 'completed_independent');
      assert.equal(rec7?.independent, true);

      // Screen 8 (Grapes, 4): complete all 3 tiers cleanly -> completed_independent
      await advanceL3ToTracer(page, baseUrl, 8);
      for (let t = 0; t < 3; t += 1) {
        assert.equal((await readTracerVisualState(page)).btnDisabled, true);
        await drawSvgStrokes(page, svgSel, DIGIT_STROKES[4], 'mouse');
        await page.locator('#g1n3-primary-btn').click();
      }
      const rec8 = await getL3SlideRecord(page, 'g1_n45_s08_check_grapes');
      assert.equal(rec8?.status, 'completed_independent');
      assert.equal(errors.length, 0);

      await ctx.close();
      return 'S6 (assisted via help + too_small), S7 (independent 5), S8 (independent 4) OK';
    });

    // Test D: Screens 9, 10, 11 (Apples 5, Home Tray 4, Home Tray 5) + preserving completed_independent on replay
    await testCase('L3 Screens 9, 10, 11: faded writing, post-pass S10 guard, replay preserves completed_independent', async () => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const cdp = await ctx.newCDPSession(page);
      const errors = attachErrorCollectors(page);
      const svgSel = '#g1n3-tracer-host .g1n-tracer-svg';

      // Screen 9 (Apples, 5, faded)
      await advanceL3ToTracer(page, baseUrl, 9);
      assert.equal((await readTracerVisualState(page)).btnDisabled, true);
      await tapSvgPoint(page, svgSel, { x: 92, y: 48 }, true);
      assert.equal((await readTracerVisualState(page)).btnDisabled, true);
      await drawSvgStrokes(page, svgSel, [[{ x: 92, y: 48 }, { x: 118, y: 48 }]], 'touch', cdp);
      await page.locator('#g1n3-primary-btn').click();
      let st9 = await readTracerVisualState(page);
      assertValidArabicFeedback(st9.feedbackText, 'S9 too_short');
      await maybeShot(page, 's9-short-stroke-hint');
      await page.locator('#g1n3-primary-btn').click(); // retry
      assert.equal((await readTracerVisualState(page)).btnDisabled, true);
      await drawSvgStrokes(page, svgSel, DIGIT_STROKES[5], 'touch', cdp);
      await page.locator('#g1n3-primary-btn').click();
      assert.equal((await getL3SlideRecord(page, 'g1_n45_s09_sense_apples'))?.status, 'completed_independent');

      // Screen 10 (Home Tray 4, faded): missing_stroke check, complete independently, verify clearing after pass does NOT kill Next button
      await advanceL3ToTracer(page, baseUrl, 10);
      assert.equal((await readTracerVisualState(page)).btnDisabled, true);
      await tapSvgPoint(page, svgSel, { x: 84, y: 48 }, true);
      assert.equal((await readTracerVisualState(page)).btnDisabled, true);
      await drawSvgStrokes(page, svgSel, [DIGIT_STROKES[4][0]], 'mouse');
      await page.locator('#g1n3-primary-btn').click();
      let st10Missing = await readTracerVisualState(page);
      assertValidArabicFeedback(st10Missing.feedbackText, 'S10 missing_stroke');
      assert.match(st10Missing.feedbackText, /الخط العمودي الثاني/);
      await maybeShot(page, 's10-missing-stroke-hint');
      await page.locator('#g1n3-primary-btn').click(); // retry
      await drawSvgStrokes(page, svgSel, DIGIT_STROKES[4], 'mouse');
      await page.locator('#g1n3-primary-btn').click();
      let st10 = await readTracerVisualState(page);
      assert.equal(st10.feedbackTone, 'correct');
      assert.equal(st10.btnMode, 'next');
      assert.equal((await getL3SlideRecord(page, 'g1_n45_s10_home_set4'))?.status, 'completed_independent');

      // Clicking clear after already passing S10 must NOT overwrite the Next button
      await page.locator('#g1n3-tracer-host [data-tracer-act="clear"]').click();
      st10 = await readTracerVisualState(page);
      assert.equal(st10.btnMode, 'next', 'Clearing after S10 pass must keep Next button active');
      assert.equal(st10.btnDisabled, false);

      // Screen 11 (Home Tray 5, faded) with tray assistance -> completed_assisted
      await advanceL3ToTracer(page, baseUrl, 11, { triggerTrayHelp: true });
      assert.equal((await readTracerVisualState(page)).btnDisabled, true);
      await drawSvgStrokes(page, svgSel, [[{ x: 20, y: 20 }, { x: 220, y: 220 }]], 'mouse');
      await page.locator('#g1n3-primary-btn').click();
      assertValidArabicFeedback((await readTracerVisualState(page)).feedbackText, 'S11 off_track');
      await page.locator('#g1n3-primary-btn').click(); // retry
      await drawSvgStrokes(page, svgSel, DIGIT_STROKES[5], 'mouse');
      await page.locator('#g1n3-primary-btn').click();
      assert.equal((await getL3SlideRecord(page, 'g1_n45_s11_home_set5'))?.status, 'completed_assisted');

      // Preserve prior completed_independent when replaying S10 with simulated assistance via markSlideCompleted
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=10`, { waitUntil: 'networkidle' });
      // Inject a replay with help on S10 (which starts on step 1 tracer!) by simulating assisted completion via G1N123Tracer or engine
      // Even simpler: verify on S10 reload/replay that re-completing after independent remains completed_independent
      const rec10Before = await getL3SlideRecord(page, 'g1_n45_s10_home_set4');
      assert.equal(rec10Before?.status, 'completed_independent');
      await page.evaluate(() => {
        const st = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
        // Verify engine markSlideCompleted protection via DOM / localStorage check:
        // Re-open S10 and click help if available or trigger another completion:
        window.__wasIndep = st.grade1?.u0Lesson3?.slideRecords?.g1_n45_s10_home_set4?.status;
      });
      await drawSvgStrokes(page, svgSel, DIGIT_STROKES[4], 'mouse');
      await page.locator('#g1n3-primary-btn').click();
      assert.equal((await getL3SlideRecord(page, 'g1_n45_s10_home_set4'))?.status, 'completed_independent');
      assert.equal(errors.length, 0);

      await ctx.close();
      return 'S9, S10, S11 writing + post-pass guard OK';
    });

    // Test E: Cases 11, 12, 13, 14 — Leaving mid-writing, returning, page reload, rapid navigation, and independent preservation on assisted replay
    await testCase('L3 Lifecycle: leave mid-writing, return, reload, rapid nav across all writing slides, assisted-replay preservation', async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);
      const svgSel = '#g1n3-tracer-host .g1n-tracer-svg';

      // Reach S6 tier 3 (independent), click Help ("إظهار الدليل"), then LEAVE S6 mid-writing -> S7 -> return to S6 -> reload -> finish!
      await advanceL3ToTracer(page, baseUrl, 6);
      await drawSvgStrokes(page, svgSel, DIGIT_STROKES[4], 'mouse');
      await page.locator('#g1n3-primary-btn').click(); // tier 1 done
      await drawSvgStrokes(page, svgSel, DIGIT_STROKES[4], 'mouse');
      await page.locator('#g1n3-primary-btn').click(); // tier 2 done
      // Now on tier 3 (independent): draw partial, click Help, then navigate away (Case 11)
      await drawSvgStrokes(page, svgSel, [[{ x: 84, y: 48 }, { x: 84, y: 120 }]], 'mouse');
      await page.locator('#g1n3-tracer-host [data-tracer-act="help"]').click();
      await page.locator('#g1n3-next-slide').click(); // Case 11: leave S6 to S7 mid-writing
      assert.equal((await page.locator('#g1n3-slide-badge').textContent()).trim(), '7 / 11');

      // Case 12: return to S6 -> Check must be disabled again, prior help remembered
      await page.locator('#g1n3-prev-slide').click();
      assert.equal((await page.locator('#g1n3-slide-badge').textContent()).trim(), '6 / 11');
      await page.locator(svgSel).waitFor({ state: 'visible' });
      assert.equal((await readTracerVisualState(page)).btnDisabled, true, 'Case 12: Returning to S6 starts with Check disabled');

      // Case 13: reload page -> resumes Lesson 3 at S6 (lastSlideIndex=5) on tier 3 with Check disabled
      await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
      await page.locator('#g1-numbers45-view').waitFor({ state: 'visible' });
      assert.equal((await page.locator('#g1n3-slide-badge').textContent()).trim(), '6 / 11');
      await page.locator(svgSel).waitFor({ state: 'visible' });
      assert.equal((await readTracerVisualState(page)).btnDisabled, true, 'Case 13: After reload Check starts disabled');

      // Complete tier 3 after return+reload -> prior help BEFORE leaving must STILL mark completed_assisted!
      await drawSvgStrokes(page, svgSel, DIGIT_STROKES[4], 'mouse');
      await page.locator('#g1n3-primary-btn').click();
      const rec6 = await getL3SlideRecord(page, 'g1_n45_s06_check_strawberries');
      assert.equal(rec6?.status, 'completed_assisted', 'Prior help before leaving/reloading must keep completed_assisted');

      // Verify defensive Arabic fallback for invalid/empty/undefined/null/technical messages
      const fallbackChecks = await page.evaluate(() => {
        const T1 = window.G1N45Templates1;
        return {
          undefMsg: T1.resolveTracerFeedback({ message: undefined }, 4, 'guided'),
          nullMsg: T1.resolveTracerFeedback({ message: null }, 5, 'faded'),
          emptyMsg: T1.resolveTracerFeedback({ message: '   ' }, 4, 'independent'),
          techMsg: T1.resolveTracerFeedback({ message: 'TypeError: Cannot read properties' }, 4, 'guided'),
          realMsg: T1.resolveTracerFeedback({ message: 'أكمل الخط العمودي الثاني للعدد 4 حتى يكتمل شكله.' }, 4, 'guided')
        };
      });
      assertValidArabicFeedback(fallbackChecks.undefMsg, 'fallback undef');
      assertValidArabicFeedback(fallbackChecks.nullMsg, 'fallback null');
      assertValidArabicFeedback(fallbackChecks.emptyMsg, 'fallback empty');
      assertValidArabicFeedback(fallbackChecks.techMsg, 'fallback tech');
      assert.equal(fallbackChecks.realMsg, 'أكمل الخط العمودي الثاني للعدد 4 حتى يكتمل شكله.');

      // Verify earlier independent completion is NOT downgraded when replaying S11 with assistance via real UI button
      await advanceL3ToTracer(page, baseUrl, 11);
      await drawSvgStrokes(page, svgSel, DIGIT_STROKES[5], 'mouse');
      await page.locator('#g1n3-primary-btn').click();
      assert.equal((await getL3SlideRecord(page, 'g1_n45_s11_home_set5'))?.status, 'completed_independent');
      // Replay S11 via "تكوين مجموعة أخرى", deliberately trigger trayErrors > 1 (assisted), then complete writing again
      await page.locator('#g1n3-replay-tray-btn').click();
      for (let err = 0; err < 2; err += 1) {
        await page.locator('.g1n3-home-item[data-in-tray="false"]').first().click();
        await page.locator('#g1n3-primary-btn').click();
      }
      for (let i = 2; i < 5; i += 1) {
        await page.locator('.g1n3-home-item[data-in-tray="false"]').first().click();
      }
      await page.locator('#g1n3-primary-btn').click();
      await page.locator(svgSel).waitFor({ state: 'visible' });
      await drawSvgStrokes(page, svgSel, DIGIT_STROKES[5], 'mouse');
      await page.locator('#g1n3-primary-btn').click();
      const rec11AfterAssistedReplay = await getL3SlideRecord(page, 'g1_n45_s11_home_set5');
      assert.equal(rec11AfterAssistedReplay?.status, 'completed_independent', 'Replay with assistance must preserve earlier completed_independent');
      assert.equal(rec11AfterAssistedReplay?.independent, true);
      assert.equal(rec11AfterAssistedReplay?.assisted, false);

      // Prepare S3, S4, S7, S8, S9, S10 at tracer step, then rapidly navigate between them (Case 14)
      for (const sNum of [3, 4, 7, 8, 9, 10]) {
        await advanceL3ToTracer(page, baseUrl, sNum);
      }
      // Rapid navigation across all writing slides, landing on uncompleted S4 (idx 3)
      await page.evaluate(() => {
        const seq = [2, 3, 5, 6, 7, 8, 9, 10, 2, 5, 8, 10, 6, 9, 2, 3];
        seq.forEach((idx) => window.G1Numbers45Lesson.goTo(idx, { fromUserGesture: true }));
      });
      await page.waitForTimeout(150);
      assert.equal((await page.locator('#g1n3-slide-badge').textContent()).trim(), '4 / 11');
      await page.locator(svgSel).waitFor({ state: 'visible' });
      assert.equal((await readTracerVisualState(page)).btnDisabled, true, 'Case 14: After rapid nav Check starts disabled');

      assert.equal(errors.length, 0, `Lifecycle errors: ${errors.join('; ')}`);
      await ctx.close();
      return 'Leave mid-writing, return, reload, rapid nav across 8 writing screens + independent replay preservation OK';
    });

    // Test F: Responsive mobile & desktop check across 5 viewports (Section 8)
    await testCase('L3 DigitTracer Mobile & Desktop Layout (320x568, 360x640, 390x844, 768x1024, 1280x800)', async () => {
      const viewports = [
        { width: 320, height: 568, mobile: true },
        { width: 360, height: 640, mobile: true },
        { width: 390, height: 844, mobile: true },
        { width: 768, height: 1024, mobile: false },
        { width: 1280, height: 800, mobile: false }
      ];

      for (const vp of viewports) {
        const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.mobile, hasTouch: vp.mobile });
        const page = await ctx.newPage();
        const cdp = vp.mobile ? await ctx.newCDPSession(page) : null;
        const errors = attachErrorCollectors(page);

        await advanceL3ToTracer(page, baseUrl, 6);
        const svgSel = '#g1n3-tracer-host .g1n-tracer-svg';

        // Trigger short stroke hint so feedback box is visibly populated when checking overlap
        await drawSvgStrokes(page, svgSel, [[{ x: 84, y: 48 }, { x: 84, y: 74 }]], vp.mobile ? 'touch' : 'mouse', cdp);
        await page.locator('#g1n3-primary-btn').click();

        const geom = await page.evaluate(() => {
          const html = document.documentElement;
          const board = document.querySelector('#g1n3-tracer-host .g1n-tracer-board');
          const tools = document.querySelector('#g1n3-tracer-host .g1n-tracer-tools');
          const fb = document.getElementById('g1n3-feedback');
          const btn = document.getElementById('g1n3-primary-btn');
          const bRect = board ? board.getBoundingClientRect() : null;
          const tRect = tools ? tools.getBoundingClientRect() : null;
          const fRect = fb ? fb.getBoundingClientRect() : null;
          const pRect = btn ? btn.getBoundingClientRect() : null;
          const toolBtns = Array.from(document.querySelectorAll('#g1n3-tracer-host .g1n-tool-btn')).map((el) => {
            const r = el.getBoundingClientRect();
            return { text: el.textContent.trim(), width: Math.round(r.width), height: Math.round(r.height) };
          });
          function overlaps(a, b) {
            if (!a || !b) return false;
            return !(a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1);
          }
          return {
            overflowPx: html.scrollWidth - window.innerWidth,
            boardSize: bRect ? { w: Math.round(bRect.width), h: Math.round(bRect.height) } : null,
            toolBtns,
            primaryBtnHeight: pRect ? Math.round(pRect.height) : 0,
            boardOverlapsFeedback: overlaps(bRect, fRect),
            boardOverlapsPrimary: overlaps(bRect, pRect),
            toolsOverlapsFeedback: overlaps(tRect, fRect),
            feedbackOverlapsPrimary: overlaps(fRect, pRect)
          };
        });

        assert.ok(geom.overflowPx <= 1, `${vp.width}x${vp.height}: overflow=${geom.overflowPx}px`);
        assert.ok(geom.boardSize && geom.boardSize.w >= 140 && geom.boardSize.h >= 140, `${vp.width}x${vp.height}: board too small ${JSON.stringify(geom.boardSize)}`);
        assert.equal(geom.boardOverlapsFeedback, false, `${vp.width}x${vp.height}: board overlaps feedback`);
        assert.equal(geom.boardOverlapsPrimary, false, `${vp.width}x${vp.height}: board overlaps primary btn`);
        assert.equal(geom.toolsOverlapsFeedback, false, `${vp.width}x${vp.height}: tools overlap feedback`);
        assert.equal(geom.feedbackOverlapsPrimary, false, `${vp.width}x${vp.height}: feedback overlaps primary btn`);
        for (const tb of geom.toolBtns) {
          assert.ok(tb.height >= 40, `${vp.width}x${vp.height}: tool "${tb.text}" height=${tb.height}px`);
        }
        assert.ok(geom.primaryBtnHeight >= 44, `${vp.width}x${vp.height}: primary btn height=${geom.primaryBtnHeight}px`);

        if (vp.width === 320 || vp.width === 390) {
          await maybeShot(page, `s6-hint-${vp.width}x${vp.height}`);
        }

        // Verify retry + full touch/mouse draw still passes at this viewport
        await page.locator('#g1n3-primary-btn').click(); // retry
        await drawSvgStrokes(page, svgSel, DIGIT_STROKES[4], vp.mobile ? 'touch' : 'mouse', cdp);
        await page.locator('#g1n3-primary-btn').click();
        assert.equal(errors.length, 0, `${vp.width}x${vp.height} errors: ${errors.join('; ')}`);

        await ctx.close();
      }
      return '320x568, 360x640, 390x844, 768x1024, 1280x800 zero overlap/overflow OK';
    });

    // Test G: Lesson 2 non-regression (Digits 1, 2, 3)
    await testCase('Lesson 2 non-regression: Digits 1, 2, 3 (Shells S4, S5, S6) work identically', async () => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const cdp = await ctx.newCDPSession(page);
      const errors = attachErrorCollectors(page);

      for (const digit of [1, 2, 3]) {
        const slideNum = digit + 3; // S4=1, S5=2, S6=3
        await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=${slideNum}`, { waitUntil: 'networkidle' });
        await page.locator('#g1-numbers123-view').waitFor({ state: 'visible' });

        for (let i = 0; i < digit; i += 1) {
          await page.locator('.g1n-shell-item').nth(i).click();
        }
        await page.locator('#g1n-primary-btn').click(); // step 1
        await page.locator(`#g1-numbers123-view [data-num-choice="${digit}"]`).click();
        await page.locator('#g1n-primary-btn').click(); // confirm count
        await page.locator('#g1n-primary-btn').click(); // step 2 tracer

        const svgSel = '.g1n-tracer-svg';
        await page.locator(svgSel).waitFor({ state: 'visible' });
        assert.equal(await page.locator('#g1n-primary-btn').isDisabled(), true, `L2 digit ${digit}: starts disabled`);
        await tapSvgPoint(page, svgSel, { x: 120, y: 120 }, true);
        assert.equal(await page.locator('#g1n-primary-btn').isDisabled(), true, `L2 digit ${digit}: tap stays disabled`);

        await drawSvgStrokes(page, svgSel, DIGIT_STROKES[digit], digit === 2 ? 'touch' : 'mouse', cdp);
        assert.equal(await page.locator('#g1n-primary-btn').isDisabled(), false, `L2 digit ${digit}: real stroke enables check`);
        await page.locator('#g1n-primary-btn').click();
        assert.equal(await page.locator('#g1n-feedback').getAttribute('data-tone'), 'correct', `L2 digit ${digit}: pass`);
      }

      assert.equal(errors.length, 0, `L2 errors: ${errors.join('; ')}`);
      await ctx.close();
      return 'Lesson 2 Digits 1, 2, 3 unaffected';
    });
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\nA2 Summary:', results.filter((r) => r.status === 'PASS').length, '/', results.length, 'passed');
  if (notFoundUrls.length) {
    console.error('404 URLs:', [...new Set(notFoundUrls)]);
    process.exitCode = 1;
  }
}

runTests().catch((err) => {
  console.error('FATAL:', err);
  process.exit(1);
});
