import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const ROOT_DIR = process.cwd();
const ARTIFACT_SCRATCH =
  process.env.G1_C3_ARTIFACTS ||
  'C:\\Users\\user\\.gemini\\antigravity\\brain\\da0a4134-04e8-4e8d-952d-593827c49c34\\scratch\\c3-visual';

const MODE_ARG = process.argv.find((a) => a.startsWith('--mode=')) || '--mode=after';
const MODE = MODE_ARG.split('=')[1]; // 'before' | 'after'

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

async function installTimerSpy(ctx) {
  await ctx.addInitScript(() => {
    const origSetTimeout = window.setTimeout.bind(window);
    const origClearTimeout = window.clearTimeout.bind(window);
    const origSetInterval = window.setInterval.bind(window);
    const origClearInterval = window.clearInterval.bind(window);
    const origRAF = window.requestAnimationFrame.bind(window);
    const origCancelRAF = window.cancelAnimationFrame.bind(window);

    const activeTimeouts = new Map();
    const activeIntervals = new Map();
    const activeRafs = new Map();
    let firedAfterMark = [];
    let recordingExit = false;

    window.__c3Spy = {
      markExitWindow() {
        firedAfterMark = [];
        recordingExit = true;
      },
      clearExitWindow() {
        recordingExit = false;
        firedAfterMark = [];
      },
      getActiveCounts() {
        return {
          timeouts: activeTimeouts.size,
          intervals: activeIntervals.size,
          rafs: activeRafs.size
        };
      },
      getFiredAfterExit() {
        return firedAfterMark.slice();
      }
    };

    window.setTimeout = function (fn, delay) {
      const args = Array.prototype.slice.call(arguments, 2);
      const id = origSetTimeout(function () {
        activeTimeouts.delete(id);
        if (recordingExit) {
          firedAfterMark.push({ kind: 'timeout', delay: Number(delay) || 0 });
        }
        if (typeof fn === 'function') fn.apply(this, args);
      }, delay);
      activeTimeouts.set(id, Number(delay) || 0);
      return id;
    };

    window.clearTimeout = function (id) {
      activeTimeouts.delete(id);
      return origClearTimeout(id);
    };

    window.setInterval = function (fn, delay) {
      const args = Array.prototype.slice.call(arguments, 2);
      const id = origSetInterval(function () {
        if (recordingExit) {
          firedAfterMark.push({ kind: 'interval', delay: Number(delay) || 0 });
        }
        if (typeof fn === 'function') fn.apply(this, args);
      }, delay);
      activeIntervals.set(id, Number(delay) || 0);
      return id;
    };

    window.clearInterval = function (id) {
      activeIntervals.delete(id);
      return origClearInterval(id);
    };

    window.requestAnimationFrame = function (cb) {
      const id = origRAF(function (ts) {
        activeRafs.delete(id);
        if (recordingExit) {
          firedAfterMark.push({ kind: 'raf' });
        }
        if (typeof cb === 'function') cb(ts);
      });
      activeRafs.set(id, true);
      return id;
    };

    window.cancelAnimationFrame = function (id) {
      activeRafs.delete(id);
      return origCancelRAF(id);
    };
  });
}

async function settleAndShot(page, outPath) {
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  });
  await page.waitForTimeout(850);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await page.screenshot({ path: outPath, animations: 'disabled', fullPage: false });
}

async function comparePngFiles(browser, beforePath, afterPath) {
  const beforeB64 = fs.readFileSync(beforePath).toString('base64');
  const afterB64 = fs.readFileSync(afterPath).toString('base64');
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  const res = await page.evaluate(
    async ({ b64A, b64B }) => {
      function loadImg(src) {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = src;
        });
      }
      const [imgA, imgB] = await Promise.all([
        loadImg('data:image/png;base64,' + b64A),
        loadImg('data:image/png;base64,' + b64B)
      ]);
      const w = imgA.width;
      const h = imgA.height;
      if (w !== imgB.width || h !== imgB.height) {
        return { sameSize: false, diffPixels: w * h, totalPixels: w * h, diffPct: 100 };
      }
      const cA = document.createElement('canvas');
      const cB = document.createElement('canvas');
      cA.width = cB.width = w;
      cA.height = cB.height = h;
      const ctxA = cA.getContext('2d');
      const ctxB = cB.getContext('2d');
      ctxA.drawImage(imgA, 0, 0);
      ctxB.drawImage(imgB, 0, 0);
      const dA = ctxA.getImageData(0, 0, w, h).data;
      const dB = ctxB.getImageData(0, 0, w, h).data;
      let diffPixels = 0;
      const totalPixels = w * h;
      for (let i = 0; i < dA.length; i += 4) {
        if (
          Math.abs(dA[i] - dB[i]) > 4 ||
          Math.abs(dA[i + 1] - dB[i + 1]) > 4 ||
          Math.abs(dA[i + 2] - dB[i + 2]) > 4 ||
          Math.abs(dA[i + 3] - dB[i + 3]) > 4
        ) {
          diffPixels += 1;
        }
      }
      return {
        sameSize: true,
        diffPixels,
        totalPixels,
        diffPct: Number(((diffPixels / totalPixels) * 100).toFixed(4))
      };
    },
    { b64A: beforeB64, b64B: afterB64 }
  );
  await ctx.close();
  return res;
}

async function captureActivitySnapshots(browser, baseUrl, modeLabel) {
  const outDir = path.join(ARTIFACT_SCRATCH, modeLabel);
  fs.mkdirSync(outDir, { recursive: true });

  // L1 Slide 5, L2 S12 basket physics, L3 S6 fruit bounce
  const scenarios = [
    {
      key: 'l1-s5-360',
      vp: { width: 360, height: 640, mobile: true },
      url: `${baseUrl}/index.html?view=g1_u0_l1&slide=5`,
      hostId: 'g1-position-view'
    },
    {
      key: 'l2-s12-basket-360',
      vp: { width: 360, height: 640, mobile: true },
      url: `${baseUrl}/index.html?view=g1_u0_l2&slide=12`,
      hostId: 'g1-numbers123-view'
    },
    {
      key: 'l3-s6-fruits-390',
      vp: { width: 390, height: 844, mobile: true },
      url: `${baseUrl}/index.html?view=g1_u0_l3&slide=6`,
      hostId: 'g1-numbers45-view'
    }
  ];

  for (const sc of scenarios) {
    const ctx = await browser.newContext({
      viewport: { width: sc.vp.width, height: sc.vp.height },
      isMobile: sc.vp.mobile,
      hasTouch: sc.vp.mobile
    });
    const page = await ctx.newPage();
    const errors = attachErrorCollectors(page);
    await page.goto(sc.url, { waitUntil: 'networkidle' });
    await page.locator(`#${sc.hostId}`).waitFor({ state: 'visible' });
    await settleAndShot(page, path.join(outDir, `${sc.key}.png`));
    assert.equal(errors.length, 0, `${sc.key} errors: ${errors.join('; ')}`);
    await ctx.close();
  }
  return scenarios.map((s) => s.key);
}

async function runTests() {
  const { server, baseUrl, notFoundUrls } = await startStaticServer();
  const browser = await chromium.launch({ headless: true });
  const results = [];

  async function testCase(name, fn) {
    try {
      const details = await fn();
      results.push({ name, status: 'PASS', details: details || '' });
      console.log(`PASS: ${name}${details ? ' - ' + details : ''}`);
    } catch (err) {
      results.push({ name, status: 'FAIL', details: err.message });
      console.error(`FAIL: ${name} - ${err.message}`);
      process.exitCode = 1;
    }
  }

  try {
    await testCase('C3 Physics & Activity visual snapshots (L1/L2/L3 unchanged)', async () => {
      const keys = await captureActivitySnapshots(browser, baseUrl, MODE);
      if (MODE === 'before') {
        return `Captured ${keys.length} baseline activity snapshots`;
      }
      const diffs = [];
      for (const key of keys) {
        const b = path.join(ARTIFACT_SCRATCH, 'before', `${key}.png`);
        assert.ok(fs.existsSync(b), `Missing before snapshot ${b}`);
        const cmp = await comparePngFiles(browser, b, path.join(ARTIFACT_SCRATCH, 'after', `${key}.png`));
        assert.equal(cmp.sameSize, true);
        assert.ok(cmp.diffPct <= 0.5, `${key} visual diff=${cmp.diffPct}%`);
        diffs.push(`${key}=${cmp.diffPct}%`);
      }
      return diffs.join(', ');
    });

    await testCase('C3 L1/L2/L3 Exit mid-animation, rapid slide nav, zero late timer/RAF leaks', async () => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      await installTimerSpy(ctx);
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);

      // L1: rapid nav across slides 1 -> 6 -> exit mid-intro timers
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=1`, { waitUntil: 'networkidle' });
      for (let i = 0; i < 5; i++) {
        await page.locator('#g1-next-slide').click();
      }
      await page.evaluate(() => window.__c3Spy.markExitWindow());
      await page.locator('#g1-exit-btn').click();
      await page.waitForTimeout(350);
      const l1AfterExit = await page.evaluate(() => ({
        counts: window.__c3Spy.getActiveCounts(),
        fired: window.__c3Spy.getFiredAfterExit(),
        open: window.G1PositionLesson.isOpen()
      }));
      assert.equal(l1AfterExit.open, false);
      assert.equal(l1AfterExit.counts.rafs, 0, 'L1 exit must leave 0 RAFs');
      assert.equal(l1AfterExit.fired.filter((x) => x.kind === 'raf').length, 0);

      // L2: slide 3 (3 red butterflies -> pulses at 0ms, 700ms, 1400ms) -> trigger 2 wrong checks -> immediate exit
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=3`, { waitUntil: 'networkidle' });
      for (let i = 0; i < 3; i++) {
        await page.locator('.g1n-butterfly-group[data-color="red"]').nth(i).click();
        await page.locator('.g1n-flower-drop').nth(i).click();
      }
      await page.locator('#g1n-bf-cards-slot [data-num-choice="1"]').click();
      await page.locator('#g1n-primary-btn').click();
      await page.locator('#g1n-primary-btn').click();
      await page.locator('#g1n-bf-cards-slot [data-num-choice="2"]').click();

      // Click primaryBtn to start 0/700/1400ms pulses, then exit synchronously via DOM click & record ONLY post-exit hops
      await page.evaluate(() => {
        window.__c3StepHopsAfterLeave = 0;
        window.__c3Exited = false;
        if (window.G1Audio && typeof window.G1Audio.playStepHop === 'function') {
          const orig = window.G1Audio.playStepHop;
          window.G1Audio.playStepHop = function () {
            if (window.__c3Exited) window.__c3StepHopsAfterLeave += 1;
            return orig.apply(this, arguments);
          };
        }
        document.getElementById('g1n-primary-btn').click();
        window.__c3Exited = true;
        window.__c3Spy.markExitWindow();
        document.getElementById('g1n-exit-btn').click();
      });
      await page.waitForTimeout(1600);
      const l2AfterExit = await page.evaluate(() => ({
        open: window.G1Numbers123Lesson.isOpen(),
        hopsAfterLeave: window.__c3StepHopsAfterLeave,
        counts: window.__c3Spy.getActiveCounts()
      }));
      assert.equal(l2AfterExit.open, false);
      assert.equal(l2AfterExit.hopsAfterLeave, 0, 'L2 butterfly pulse must cancel on exit');
      assert.equal(l2AfterExit.counts.rafs, 0);

      // Re-open L2 S12 basket, spawn 1 physics item, then exit cleanly -> 0 RAFs remain
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=12`, { waitUntil: 'networkidle' });
      await page.locator('.g1n-tray-item').first().press('Enter');
      await page.waitForTimeout(60);
      await page.evaluate(() => window.__c3Spy.markExitWindow());
      await page.locator('#g1n-exit-btn').click();
      await page.waitForTimeout(200);
      assert.equal((await page.evaluate(() => window.__c3Spy.getActiveCounts())).rafs, 0, 'L2 S12 exit must cancel physics RAF');

      // L3: rapid nav across S6/S9 bounce timers + physics -> exit -> wait 450ms
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=6`, { waitUntil: 'networkidle' });
      await page.locator('.g1n3-fruit-item[data-picked="false"]').first().press('Enter');
      await page.waitForTimeout(50);
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('ArrowLeft');
      await page.evaluate(() => window.__c3Spy.markExitWindow());
      await page.locator('#g1n3-exit-btn').click();
      await page.waitForTimeout(450);
      assert.equal((await page.evaluate(() => window.__c3Spy.getActiveCounts())).rafs, 0, 'L3 exit must cancel RAFs');
      assert.equal(await page.evaluate(() => window.G1Numbers45Lesson.isOpen()), false);

      assert.equal(errors.length, 0, `Exit/nav errors: ${errors.join('; ')}`);
      await ctx.close();
      return 'L1, L2 (pulse & basket physics), L3 rapid nav & exit zero RAF/timer leaks OK';
    });

    await testCase('C3 Cross-lesson rapid switching (L1 -> L2 -> L3 -> L1 -> Grade 5 Map) & repeated close', async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      await installTimerSpy(ctx);
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);

      await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
      const switchRes = await page.evaluate(() => {
        window.G1PositionLesson.open({ slideIndex: 4, fromUserGesture: true });
        const o1 = window.G1PositionLesson.isOpen();
        window.G1Numbers123Lesson.open({ slideIndex: 11, fromUserGesture: true });
        window.G1Numbers45Lesson.open({ slideIndex: 5, fromUserGesture: true });
        // Repeated close calls must be idempotent
        window.G1PositionLesson.close({ notifyExit: false });
        window.G1PositionLesson.close({ notifyExit: false });
        window.G1Numbers123Lesson.close({ notifyExit: false });
        window.G1Numbers123Lesson.close({ notifyExit: false });
        window.G1Numbers45Lesson.close({ notifyExit: false });
        window.G1Numbers45Lesson.close({ notifyExit: false });
        if (typeof window.showDuolingoMap === 'function') window.showDuolingoMap();
        return {
          o1,
          l1Open: window.G1PositionLesson.isOpen(),
          l2Open: window.G1Numbers123Lesson.isOpen(),
          l3Open: window.G1Numbers45Lesson.isOpen(),
          viewMode: document.body.dataset.view
        };
      });
      await page.waitForTimeout(250);
      const counts = await page.evaluate(() => window.__c3Spy.getActiveCounts());
      assert.equal(switchRes.o1, true);
      assert.equal(switchRes.l1Open, false);
      assert.equal(switchRes.l2Open, false);
      assert.equal(switchRes.l3Open, false);
      assert.equal(switchRes.viewMode, 'map');
      assert.equal(counts.rafs, 0);

      // Grade 5 still opens cleanly
      await page.locator('#duo-grade-btn-grade5').click();
      await page.locator('#duo-unit-btn-g5_u1').click();
      await page.locator('.duo-lesson-row[data-curriculum-id="lesson1"]').click();
      await page.locator('#duo-lesson-wrap').waitFor({ state: 'visible' });
      const g5NodeCount = await page.locator('#duo-lesson-wrap .dp-node').count();
      assert.ok(g5NodeCount > 0, 'Grade 5 lesson1 nodes must render cleanly');
      assert.equal(errors.length, 0, `Switch errors: ${errors.join('; ')}`);
      await ctx.close();
      return 'Idempotent repeated closes, rapid switching & Grade 5 OK';
    });

    if (MODE === 'after') {
      await testCase('C3 G1TimerBag contract & engine ctx.timers auto-disposal + late callback protection', async () => {
        const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        const errors = attachErrorCollectors(page);
        await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=1`, { waitUntil: 'networkidle' });

        const res = await page.evaluate(() => {
          const TB = window.G1TimerBag;
          if (!TB || TB.__isSharedService !== true) return { missing: true };

          window.__c3TimerCounters = {
            timeoutRan: 0,
            intervalRan: 0,
            rafRan: 0
          };
          const bag = TB.create();
          let cleanupRuns = 0;
          let clickCount = 0;

          const btn = document.createElement('button');
          document.body.appendChild(btn);

          bag.setTimeout(() => { window.__c3TimerCounters.timeoutRan += 1; }, 20);
          bag.setInterval(() => { window.__c3TimerCounters.intervalRan += 1; }, 15);
          bag.requestAnimationFrame(() => { window.__c3TimerCounters.rafRan += 1; });
          bag.on(btn, 'click', () => { clickCount += 1; });
          bag.addCleanup(() => { cleanupRuns += 1; });

          const statsBefore = bag.getStats();

          // Reset clears active timers & listeners LIFO, blocks re-entrant registrations during drain, allows reuse after
          let reentrantTimeoutId = 'unset';
          let reentrantIntervalId = 'unset';
          let reentrantRafId = 'unset';
          let reentrantClick = 0;
          let reentrantCleanupRan = 0;
          window.__c3AfterResetOk = 0;
          const reentrantBtn = document.createElement('button');
          document.body.appendChild(reentrantBtn);
          const reentrantBag = TB.create();
          reentrantBag.addCleanup(() => {
            reentrantTimeoutId = reentrantBag.setTimeout(() => { window.__c3TimerCounters.timeoutRan += 500; }, 10);
            reentrantIntervalId = reentrantBag.setInterval(() => { window.__c3TimerCounters.intervalRan += 500; }, 10);
            reentrantRafId = reentrantBag.requestAnimationFrame(() => { window.__c3TimerCounters.rafRan += 500; });
            reentrantBag.on(reentrantBtn, 'click', () => { reentrantClick += 1; });
            reentrantBag.addCleanup(() => { reentrantCleanupRan += 1; });
          });
          reentrantBag.reset();
          reentrantBtn.click(); // listener added during reset must NOT attach
          reentrantBtn.remove();
          const statsAfterReentrantReset = reentrantBag.getStats();
          const reusableAfterResetId = reentrantBag.setTimeout(() => { window.__c3AfterResetOk += 1; }, 10);

          bag.reset();
          btn.click(); // listener must already be removed
          const disposedAfterReset = bag.isDisposed();

          // Reuse after reset, then clear twice (idempotent)
          bag.setTimeout(() => { window.__c3TimerCounters.timeoutRan += 100; }, 15);
          bag.on(btn, 'click', () => { clickCount += 10; });
          bag.addCleanup(() => { cleanupRuns += 1; });
          bag.clear();
          bag.clear();
          bag.dispose();
          btn.click(); // listener removed

          // Late registration after clear must return null and execute cleanup immediately once
          const lateTimeoutId = bag.setTimeout(() => { window.__c3TimerCounters.timeoutRan += 1000; }, 10);
          let postClearCleanup = 0;
          bag.addCleanup(() => { postClearCleanup += 1; });

          btn.remove();
          return {
            missing: false,
            statsBefore,
            disposedAfterReset,
            disposedAfterClear: bag.isDisposed(),
            lateTimeoutIsNull: lateTimeoutId === null,
            cleanupRuns,
            postClearCleanup,
            clickCount,
            reentrant: {
              reentrantTimeoutId,
              reentrantIntervalId,
              reentrantRafId,
              reentrantClick,
              reentrantCleanupRan,
              statsAfterReentrantReset,
              reusableAfterResetIdIsValid: reusableAfterResetId !== null
            }
          };
        });

        await page.waitForTimeout(80);
        const afterWaitCounts = await page.evaluate(() => ({
          timers: window.__c3TimerCounters,
          afterResetOk: window.__c3AfterResetOk
        }));
        assert.equal(res.missing, false);
        assert.equal(res.statsBefore.timeouts, 1);
        assert.equal(res.statsBefore.intervals, 1);
        assert.equal(res.statsBefore.rafs, 1);
        assert.equal(res.statsBefore.cleanups, 2); // listener unbind + addCleanup
        assert.equal(res.disposedAfterReset, false);
        assert.equal(res.disposedAfterClear, true);
        assert.equal(res.lateTimeoutIsNull, true);
        assert.equal(res.cleanupRuns, 2);
        assert.equal(res.postClearCleanup, 1);
        assert.equal(res.clickCount, 0);
        assert.equal(res.reentrant.reentrantTimeoutId, null);
        assert.equal(res.reentrant.reentrantIntervalId, null);
        assert.equal(res.reentrant.reentrantRafId, null);
        assert.equal(res.reentrant.reentrantClick, 0);
        assert.equal(res.reentrant.reentrantCleanupRan, 0);
        assert.equal(res.reentrant.statsAfterReentrantReset.timeouts, 0);
        assert.equal(res.reentrant.statsAfterReentrantReset.intervals, 0);
        assert.equal(res.reentrant.statsAfterReentrantReset.rafs, 0);
        assert.equal(res.reentrant.statsAfterReentrantReset.cleanups, 0);
        assert.equal(res.reentrant.statsAfterReentrantReset.disposed, false);
        assert.equal(res.reentrant.reusableAfterResetIdIsValid, true);
        assert.equal(afterWaitCounts.afterResetOk, 1);
        assert.equal(afterWaitCounts.timers.timeoutRan, 0);
        assert.equal(afterWaitCounts.timers.intervalRan, 0);
        assert.equal(afterWaitCounts.timers.rafRan, 0);
        assert.equal(errors.length, 0, `TimerBag unit errors: ${errors.join('; ')}`);
        await ctx.close();
        return 'timeout/interval/RAF/on/LIFO cleanup/idempotence, reentrant reset block & post-dispose guard OK';
      });
    }

    assert.equal(notFoundUrls.length, 0, `Unexpected 404 URLs: ${notFoundUrls.join(', ')}`);
  } finally {
    await browser.close();
    server.close();
  }

  const passed = results.filter((r) => r.status === 'PASS').length;
  console.log(`\nC3 Summary (${MODE}): ${passed} / ${results.length} passed`);
  if (passed !== results.length) {
    process.exitCode = 1;
  }
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
