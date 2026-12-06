import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const ROOT_DIR = process.cwd();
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
    let relPath = cleanUrl === '/' ? 'index.html' : decodeURIComponent(cleanUrl).replace(/^\/+/, '');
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

async function attachErrorCollectors(page) {
  const errors = [];
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
  return errors;
}

async function checkLayoutMetrics(page) {
  return page.evaluate(() => {
    const html = document.documentElement;
    return {
      dir: html.getAttribute('dir') || getComputedStyle(html).direction,
      lang: html.getAttribute('lang') || '',
      scrollWidth: html.scrollWidth,
      innerWidth: window.innerWidth,
      overflowPx: html.scrollWidth - window.innerWidth,
      dataView: document.body.dataset.view || ''
    };
  });
}

async function runTests() {
  const { server, baseUrl, notFoundUrls } = await startStaticServer();
  const browser = await chromium.launch({ headless: true });
  const results = [];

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
    // 1. Catalog & Grade 1 entry + Responsive RTL check
    await testCase('Catalog: Grade 1 & Grade 5 visible, RTL, zero overflow across mobile/desktop', async () => {
      const viewports = [
        { width: 320, height: 568, mobile: true },
        { width: 360, height: 640, mobile: true },
        { width: 1280, height: 800, mobile: false }
      ];
      for (const vp of viewports) {
        const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.mobile, hasTouch: vp.mobile });
        const page = await ctx.newPage();
        const errors = await attachErrorCollectors(page);
        await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
        const g1Btn = page.locator('#duo-grade-btn-grade1');
        const g5Btn = page.locator('#duo-grade-btn-grade5');
        await g1Btn.waitFor({ state: 'visible' });
        await g5Btn.waitFor({ state: 'visible' });
        const m = await checkLayoutMetrics(page);
        assert.equal(m.dir, 'rtl');
        assert.equal(m.lang, 'ar');
        assert.ok(m.overflowPx <= 1, `Viewport ${vp.width}x${vp.height} overflow=${m.overflowPx}px`);
        assert.equal(errors.length, 0, `Errors on ${vp.width}: ${errors.join('; ')}`);
        await ctx.close();
      }
      return '320x568, 360x640, 1280x800 OK';
    });

    // 2. Lesson 1 (الموقع والاتجاه) baseline behavior
    await testCase('Lesson 1: Mount, interaction, feedback, progress persistence, nav, mute, exit', async () => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = await attachErrorCollectors(page);

      await page.goto(`${baseUrl}/index.html?view=g1_u0_l1`, { waitUntil: 'networkidle' });
      await page.locator('#g1-position-view').waitFor({ state: 'visible' });

      const m = await checkLayoutMetrics(page);
      assert.equal(m.dataView, 'g1_lesson');
      assert.ok(m.overflowPx <= 1, `L1 overflow=${m.overflowPx}px`);
      assert.equal((await page.locator('#g1-slide-badge').textContent()).trim(), '1 / 16');
      assert.equal(await page.locator('#g1-prev-slide').isDisabled(), true);
      assert.equal(await page.locator('#g1-next-slide').isDisabled(), false);

      // Wrong tap -> calm hint, retry hidden
      await page.locator('#g1-monkey-ground').click();
      assert.equal(await page.locator('#g1-feedback').getAttribute('data-tone'), 'hint');
      assert.equal(await page.locator('#g1-action-row').isHidden(), true);

      // Correct tap -> success, retry & next visible, completedSlides persisted
      await page.locator('#g1-monkey-branch').click();
      assert.equal(await page.locator('#g1-feedback').getAttribute('data-tone'), 'correct');
      assert.equal(await page.locator('#g1-action-row').isHidden(), false);
      assert.equal(await page.locator('#g1-next-action-btn').isHidden(), false);

      // Mute toggle & speak unmute
      await page.locator('#g1-mute-btn').click();
      assert.equal(await page.locator('#g1-mute-btn').getAttribute('aria-pressed'), 'true');
      assert.equal(await page.evaluate(() => localStorage.getItem('g1_position_muted_v1')), 'true');
      await page.locator('#g1-speak-btn').click();
      assert.equal(await page.locator('#g1-mute-btn').getAttribute('aria-pressed'), 'false');

      // Retry resets slide
      await page.locator('#g1-retry-btn').click();
      assert.equal(await page.locator('#g1-feedback').getAttribute('data-tone'), 'idle');
      assert.equal(await page.locator('#g1-action-row').isHidden(), true);

      // Navigation to slide 2 and back
      await page.locator('#g1-next-slide').click();
      assert.equal((await page.locator('#g1-slide-badge').textContent()).trim(), '2 / 16');
      assert.equal(await page.locator('#g1-prev-slide').isDisabled(), false);

      // Check persistence in localStorage
      const savedL1 = await page.evaluate(() => JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}').grade1?.u0Lesson1);
      assert.ok(savedL1?.started === true);
      assert.ok(Array.isArray(savedL1?.completedSlides) && savedL1.completedSlides.includes('slide-01-above'));
      assert.equal(savedL1?.lastSlideIndex, 1);

      // Reload without query string resumes Lesson 1 on slide 2
      await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
      await page.locator('#g1-position-view').waitFor({ state: 'visible' });
      assert.equal((await page.locator('#g1-slide-badge').textContent()).trim(), '2 / 16');

      // Exit via Escape
      await page.keyboard.press('Escape');
      await page.locator('#duolingo-map').waitFor({ state: 'visible' });
      assert.equal(await page.evaluate(() => document.body.dataset.view), 'map');
      assert.equal(await page.locator('#g1-position-view').isHidden(), true);
      assert.equal(errors.length, 0, `L1 errors: ${errors.join('; ')}`);

      await ctx.close();
      return '16 slides, hint/success/retry, mute/speak, resume, Escape exit OK';
    });

    // 3. Lesson 1 special interactive slides (11 Path, 15 Talk, 16 Home)
    await testCase('Lesson 1: Slides 11, 15, 16 mount & interact with zero overflow/errors', async () => {
      const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = await attachErrorCollectors(page);
      for (const sNum of [5, 11, 15, 16]) {
        await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=${sNum}`, { waitUntil: 'networkidle' });
        await page.locator('#g1-position-view').waitFor({ state: 'visible' });
        const m = await checkLayoutMetrics(page);
        assert.ok(m.overflowPx <= 1, `L1 slide ${sNum} at 320px overflow=${m.overflowPx}px`);
      }
      assert.equal(errors.length, 0, `L1 special slides errors: ${errors.join('; ')}`);
      await ctx.close();
      return 'Slides 5, 11, 15, 16 at 320x568 OK';
    });

    // 4. Lesson 2 (الأعداد 1، 2، 3) baseline behavior + DigitTracer
    await testCase('Lesson 2: Butterfly flow, 2-level error hints, DigitTracer, persistence, exit', async () => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = await attachErrorCollectors(page);

      await page.goto(`${baseUrl}/index.html?view=g1_u0_l2`, { waitUntil: 'networkidle' });
      await page.locator('#g1-numbers123-view').waitFor({ state: 'visible' });
      const m = await checkLayoutMetrics(page);
      assert.equal(m.dataView, 'g1_lesson2');
      assert.ok(m.overflowPx <= 1, `L2 overflow=${m.overflowPx}px`);
      assert.equal((await page.locator('#g1n-slide-badge').textContent()).trim(), '1 / 15');
      assert.equal(await page.locator('#g1n-primary-btn').isDisabled(), true);

      // Step 1: tap yellow butterfly, then empty flower
      await page.locator('.g1n-butterfly-group[data-color="yellow"]').first().click();
      await page.locator('.g1n-flower-drop').first().click();

      // Step 2: test wrong answer x2 scaffolding -> retry -> correct answer (1)
      await page.locator('#g1n-bf-cards-slot [data-num-choice="2"]').click();
      assert.equal(await page.locator('#g1n-primary-btn').isDisabled(), false);
      await page.locator('#g1n-primary-btn').click();
      assert.equal(await page.locator('#g1n-feedback').getAttribute('data-tone'), 'hint');
      assert.equal(await page.locator('#g1n-primary-btn').getAttribute('data-mode'), 'retry');

      await page.locator('#g1n-primary-btn').click();
      await page.locator('#g1n-bf-cards-slot [data-num-choice="3"]').click();
      await page.locator('#g1n-primary-btn').click();
      assert.equal(await page.locator('#g1n-feedback').getAttribute('data-tone'), 'hint');

      await page.locator('#g1n-primary-btn').click();
      await page.locator('#g1n-bf-cards-slot [data-num-choice="1"]').click();
      await page.locator('#g1n-primary-btn').click();
      assert.equal(await page.locator('#g1n-feedback').getAttribute('data-tone'), 'correct');
      assert.equal(await page.locator('#g1n-primary-btn').getAttribute('data-mode'), 'continue');

      // Check slideRecords assisted status (since 2 errors occurred)
      const savedL2 = await page.evaluate(() => JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}').grade1?.u0Lesson2);
      assert.ok(savedL2?.completedSlides?.includes('g1_n123_s01_bf_yellow'));
      assert.equal(savedL2?.slideRecords?.g1_n123_s01_bf_yellow?.status, 'completed_assisted');

      // Test DigitTracer on Screen 4 (Shell 1 -> Step 3 writing)
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=4`, { waitUntil: 'networkidle' });
      await page.locator('.g1n-shell-item').first().click();
      await page.locator('#g1n-primary-btn').click(); // to step 1
      await page.locator('[data-num-choice="1"]').click();
      await page.locator('#g1n-primary-btn').click(); // confirm 1
      await page.locator('#g1n-primary-btn').click(); // to tracer step 2
      const svg = page.locator('.g1n-tracer-svg');
      await svg.waitFor({ state: 'visible' });
      const box = await svg.boundingBox();
      // Draw straight vertical line from (120,48) to (120,192) in viewBox 240x240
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
      assert.equal(await page.locator('#g1n-feedback').getAttribute('data-tone'), 'correct');

      // Check mute unmute via speak btn & exit
      await page.locator('#g1n-mute-btn').click();
      assert.equal(await page.locator('#g1n-mute-btn').getAttribute('aria-pressed'), 'true');
      await page.locator('#g1n-speak-btn').click();
      assert.equal(await page.locator('#g1n-mute-btn').getAttribute('aria-pressed'), 'false');
      await page.locator('#g1n-exit-btn').click();
      await page.locator('#duolingo-map').waitFor({ state: 'visible' });
      assert.equal(await page.locator('#g1-numbers123-view').isHidden(), true);
      assert.equal(errors.length, 0, `L2 errors: ${errors.join('; ')}`);

      await ctx.close();
      return '15 screens, assisted tracking, DigitTracer stroke pass, mute/exit OK';
    });

    // 5. Lesson 3 (العددان 4، 5) baseline behavior + known discrepancies documentation
    await testCase('Lesson 3: Flower vase flow, keyboard ArrowLeft/Right, DigitTracer probe, exit', async () => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = await attachErrorCollectors(page);

      await page.goto(`${baseUrl}/index.html?view=g1_u0_l3`, { waitUntil: 'networkidle' });
      await page.locator('#g1-numbers45-view').waitFor({ state: 'visible' });
      const m = await checkLayoutMetrics(page);
      assert.equal(m.dataView, 'g1_lesson3');
      assert.ok(m.overflowPx <= 1, `L3 overflow=${m.overflowPx}px`);
      assert.equal((await page.locator('#g1n3-slide-badge').textContent()).trim(), '1 / 11');

      // Tap 4 yellow flowers
      for (let i = 0; i < 4; i++) {
        await page.locator('.g1n3-flower-item[data-flower-color="yellow"][data-picked="false"]').first().click();
      }
      await page.locator('#g1-numbers45-view [data-num-choice="4"]').click();
      await page.locator('#g1n3-primary-btn').click();
      assert.equal(await page.locator('#g1n3-feedback').getAttribute('data-tone'), 'correct');
      const savedL3 = await page.evaluate(() => JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}').grade1?.u0Lesson3);
      assert.ok(savedL3?.completedSlides?.includes('g1_n45_s01_explore_yellow'));

      // Keyboard ArrowLeft moves to Screen 2 in L3
      await page.keyboard.press('ArrowLeft');
      assert.equal((await page.locator('#g1n3-slide-badge').textContent()).trim(), '2 / 11');

      // Probe DigitTracer in L3 Screen 3 (Cars) — fixed contract verification (A2)
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=3`, { waitUntil: 'networkidle' });
      for (let i = 0; i < 4; i++) {
        await page.locator('.g1n3-car-item').nth(i).click();
      }
      await page.locator('#g1-numbers45-view [data-num-choice="4"]').click();
      await page.locator('#g1n3-primary-btn').click();
      const svg = page.locator('#g1n3-tracer-host .g1n-tracer-svg');
      await svg.waitFor({ state: 'visible' });
      const box = await svg.boundingBox();
      // Single tap without drawing must keep Check button disabled
      await page.mouse.click(box.x + box.width * 0.5, box.y + box.height * 0.5);
      const btnDisabledAfterTap = await page.locator('#g1n3-primary-btn').isDisabled();
      assert.equal(btnDisabledAfterTap, true, 'L3 DigitTracer: tap without stroke must keep Check disabled');

      // Short stroke (>=14 SVG units, <55 SVG units) enables Check and shows Arabic too_short guidance (res.message)
      const sx = box.x + (box.width * 84) / 240;
      const sy = box.y + (box.height * 48) / 240;
      await page.mouse.move(sx, sy);
      await page.mouse.down();
      await page.mouse.move(sx, sy + (box.height * 30) / 240, { steps: 5 });
      await page.mouse.up();
      assert.equal(await page.locator('#g1n3-primary-btn').isDisabled(), false, 'L3 DigitTracer: short stroke must enable Check');
      await page.locator('#g1n3-primary-btn').click();
      const feedbackAfterShortStroke = (await page.locator('#g1n3-feedback-text').textContent()).trim();
      assert.ok(feedbackAfterShortStroke.length > 0 && /[\u0600-\u06FF]/.test(feedbackAfterShortStroke), `L3 DigitTracer: expected Arabic feedback after short stroke, got "${feedbackAfterShortStroke}"`);
      assert.ok(!/undefined|null/i.test(feedbackAfterShortStroke), `L3 DigitTracer: invalid feedback "${feedbackAfterShortStroke}"`);

      // Check mute button behavior vs speak button in L3 (A3.1 regression check)
      await page.locator('#g1n3-mute-btn').click();
      const mutedAfterMuteClick = await page.locator('#g1n3-mute-btn').getAttribute('aria-pressed');
      assert.equal(mutedAfterMuteClick, 'true', 'L3 mute button must toggle aria-pressed=true');
      await page.locator('#g1n3-speak-btn').click();
      const mutedAfterSpeakClick = await page.locator('#g1n3-mute-btn').getAttribute('aria-pressed');
      assert.equal(mutedAfterSpeakClick, 'false', 'L3 speak button must auto-unmute when clicked while muted');

      await page.locator('#g1n3-exit-btn').click();
      await page.locator('#duolingo-map').waitFor({ state: 'visible' });
      assert.equal(await page.locator('#g1-numbers45-view').isHidden(), true);
      assert.equal(errors.length, 0, `L3 errors: ${errors.join('; ')}`);

      await ctx.close();
      return `11 screens OK; baseline observations -> btnDisabledAfterTap=${btnDisabledAfterTap}, shortStrokeFeedback="${feedbackAfterShortStroke}", mutedAfterSpeakClick=${mutedAfterSpeakClick} (was ${mutedAfterMuteClick})`;
    });

    // 6. Cross-lesson switching & Grade 5 non-regression
    await testCase('Cross-lesson switching (L1 -> L2 -> L3 -> Grade 5 Map)', async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = await attachErrorCollectors(page);

      await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
      await page.locator('#duo-grade-btn-grade1').click();
      await page.locator('#duo-unit-btn-g1_u0').click();

      // Open L1 -> Back
      await page.locator('.duo-lesson-row[data-curriculum-id="g1_u0_l1"]').click();
      await page.locator('#g1-position-view').waitFor({ state: 'visible' });
      await page.locator('#g1-exit-btn').click();
      await page.locator('#duolingo-map').waitFor({ state: 'visible' });

      // Open L2 -> Back
      await page.locator('.duo-lesson-row[data-curriculum-id="g1_u0_l2"]').click();
      await page.locator('#g1-numbers123-view').waitFor({ state: 'visible' });
      assert.equal(await page.locator('#g1-position-view').isHidden(), true);
      await page.locator('#g1n-exit-btn').click();
      await page.locator('#duolingo-map').waitFor({ state: 'visible' });

      // Open L3 -> Back
      await page.locator('.duo-lesson-row[data-curriculum-id="g1_u0_l3"]').click();
      await page.locator('#g1-numbers45-view').waitFor({ state: 'visible' });
      assert.equal(await page.locator('#g1-numbers123-view').isHidden(), true);
      await page.locator('#g1n3-exit-btn').click();
      await page.locator('#duolingo-map').waitFor({ state: 'visible' });

      // Open Grade 5 Unit 1 Lesson 1 map
      await page.locator('#duo-grade-btn-grade5').click();
      await page.locator('#duo-unit-btn-g5_u1').click();
      await page.locator('.duo-lesson-row[data-curriculum-id="lesson1"]').click();
      await page.locator('#duo-lesson-wrap').waitFor({ state: 'visible' });
      assert.equal(errors.length, 0, `Cross-nav errors: ${errors.join('; ')}`);

      await ctx.close();
      return 'L1 <-> L2 <-> L3 <-> Grade 5 transitions clean';
    });
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\nSummary:', results.filter((r) => r.status === 'PASS').length, '/', results.length, 'passed');
  if (notFoundUrls.length) console.log('404 URLs:', [...new Set(notFoundUrls)]);
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
