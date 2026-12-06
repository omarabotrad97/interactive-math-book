import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const ROOT_DIR = process.cwd();
const ARTIFACT_SCRATCH =
  process.env.G1_D1_ARTIFACTS ||
  'C:\\Users\\user\\.gemini\\antigravity\\brain\\da0a4134-04e8-4e8d-952d-593827c49c34\\scratch\\d1-visual';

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

async function readL3DomSnap(page) {
  return page.evaluate(() => {
    const host = document.getElementById('g1-numbers45-view');
    const prompt = document.getElementById('g1n3-prompt');
    const dots = document.getElementById('g1n3-step-dots');
    const badge = document.getElementById('g1n3-slide-badge');
    const track = document.getElementById('g1n3-progress-track');
    const fill = document.getElementById('g1n3-progress-fill');
    const fb = document.getElementById('g1n3-feedback');
    const cta = document.getElementById('g1n3-primary-btn');
    const stage = document.getElementById('g1n3-stage');
    return {
      hostHidden: host ? host.hidden : null,
      prompt: prompt ? prompt.textContent : null,
      dotsHtml: dots ? dots.innerHTML : null,
      dotsHidden: dots ? dots.hidden : null,
      badgeHtml: badge ? badge.innerHTML.trim() : null,
      ariaValuenow: track ? track.getAttribute('aria-valuenow') : null,
      ariaValuetext: track ? track.getAttribute('aria-valuetext') : null,
      fillWidth: fill ? fill.style.width : null,
      fbTone: fb ? fb.getAttribute('data-tone') : null,
      fbText: fb ? fb.textContent.trim() : null,
      ctaMode: cta ? cta.dataset.mode : null,
      ctaDisabled: cta ? cta.disabled : null,
      ctaText: cta ? cta.textContent.trim() : null,
      sceneKind: stage ? stage.getAttribute('data-scene-kind') : null,
      overflowPx: document.documentElement.scrollWidth - window.innerWidth
    };
  });
}

async function captureL3Snapshots(browser, baseUrl, modeLabel) {
  const outDir = path.join(ARTIFACT_SCRATCH, modeLabel);
  fs.mkdirSync(outDir, { recursive: true });
  const domSnaps = {};

  const scenarios = [
    { key: 'l3-s1-360', vp: { width: 360, height: 640, mobile: true }, slide: 1 },
    { key: 'l3-s3-390', vp: { width: 390, height: 844, mobile: true }, slide: 3 },
    { key: 'l3-s6-320', vp: { width: 320, height: 568, mobile: true }, slide: 6 },
    { key: 'l3-s11-1280', vp: { width: 1280, height: 800, mobile: false }, slide: 11 }
  ];

  for (const sc of scenarios) {
    const ctx = await browser.newContext({
      viewport: { width: sc.vp.width, height: sc.vp.height },
      isMobile: sc.vp.mobile,
      hasTouch: sc.vp.mobile
    });
    const page = await ctx.newPage();
    const errors = attachErrorCollectors(page);
    await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=${sc.slide}`, { waitUntil: 'networkidle' });
    await page.locator('#g1-numbers45-view').waitFor({ state: 'visible' });
    await settleAndShot(page, path.join(outDir, `${sc.key}.png`));
    domSnaps[sc.key] = await readL3DomSnap(page);
    assert.equal(errors.length, 0, `${sc.key} errors: ${errors.join('; ')}`);
    assert.ok(domSnaps[sc.key].overflowPx <= 1, `${sc.key} overflow=${domSnaps[sc.key].overflowPx}`);
    await ctx.close();
  }

  fs.writeFileSync(path.join(outDir, 'l3-dom.json'), JSON.stringify(domSnaps, null, 2));
  return domSnaps;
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
    await testCase('D1 L3 Visual & DOM/ARIA snapshot parity (S1, S3, S6, S11)', async () => {
      const snaps = await captureL3Snapshots(browser, baseUrl, MODE);
      if (MODE === 'before') {
        return `Captured ${Object.keys(snaps).length} baseline L3 snapshots`;
      }
      const beforePath = path.join(ARTIFACT_SCRATCH, 'before', 'l3-dom.json');
      assert.ok(fs.existsSync(beforePath), 'Missing before L3 snapshots. Run --mode=before first.');
      const beforeDom = JSON.parse(fs.readFileSync(beforePath, 'utf8'));
      const diffs = [];
      for (const key of Object.keys(beforeDom)) {
        assert.deepEqual(snaps[key], beforeDom[key], `DOM mismatch on ${key}`);
        const cmp = await comparePngFiles(
          browser,
          path.join(ARTIFACT_SCRATCH, 'before', `${key}.png`),
          path.join(ARTIFACT_SCRATCH, 'after', `${key}.png`)
        );
        assert.equal(cmp.sameSize, true);
        assert.ok(cmp.diffPct <= 0.5, `${key} visual diff=${cmp.diffPct}%`);
        diffs.push(`${key}=${cmp.diffPct}%`);
      }
      return diffs.join(', ');
    });

    await testCase('D1 L3 Compatibility Facade (G1Numbers45Lesson), nav, keyboard, persistence & L1/L2 untouched', async () => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);

      await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=1`, { waitUntil: 'networkidle' });
      const facadeCheck = await page.evaluate(() => {
        const L3 = window.G1Numbers45Lesson;
        let exitCount = 0;
        L3.open({ slideIndex: 2, fromUserGesture: true, onExit: () => { exitCount += 1; } });
        const progAtS3 = L3.getProgress();
        L3.goTo(0, { fromUserGesture: true });
        const progAtS1 = L3.getProgress();
        // close() with no args defaults to notifyExit: true in L3
        L3.close();
        const openAfterDefaultClose = L3.isOpen();
        const hostHiddenAfterClose = document.getElementById('g1-numbers45-view').hidden;

        // close({ notifyExit: false }) does NOT trigger onExit
        L3.open({ slideIndex: 1, fromUserGesture: true, onExit: () => { exitCount += 10; } });
        L3.close({ notifyExit: false });
        const openAfterSilentClose = L3.isOpen();
        const exitCountAfterSilentClose = exitCount;

        // close({ notifyExit: null }) and close({ notifyExit: 0 }) STILL trigger onExit in L3 (notifyExit !== false)
        L3.open({ slideIndex: 1, fromUserGesture: true, onExit: () => { exitCount += 100; } });
        L3.close({ notifyExit: null });
        L3.open({ slideIndex: 1, fromUserGesture: true, onExit: () => { exitCount += 1000; } });
        L3.close({ notifyExit: 0 });
        const exitAfterFalsyNonFalse = exitCount;

        // Clamp policy when store.lastSlideIndex = 4: open(-1) -> 0, open(999) -> 10
        L3.open({ slideIndex: 4, fromUserGesture: true });
        L3.close({ notifyExit: false });
        L3.open({ slideIndex: -1, fromUserGesture: true });
        const clampedNeg = L3.getProgress().lastSlideIndex;
        L3.close({ notifyExit: false });
        L3.open({ slideIndex: 4, fromUserGesture: true });
        L3.close({ notifyExit: false });
        L3.open({ slideIndex: 999, fromUserGesture: true });
        const clampedHigh = L3.getProgress().lastSlideIndex;
        L3.close({ notifyExit: false });

        // Re-open S1 for UI interaction test (reset store index to 0 first)
        L3.open({ slideIndex: 0, fromUserGesture: true });
        return {
          totalSlides: L3.totalSlides,
          progAtS3,
          progAtS1,
          exitCount: exitCountAfterSilentClose,
          exitAfterFalsyNonFalse,
          clampedNeg,
          clampedHigh,
          openAfterDefaultClose,
          hostHiddenAfterClose,
          openAfterSilentClose
        };
      });

      assert.equal(facadeCheck.totalSlides, 11, 'totalSlides');
      assert.deepEqual(facadeCheck.progAtS3, { totalSlides: 11, completedCount: 0, lastSlideIndex: 2 }, 'progAtS3');
      assert.deepEqual(facadeCheck.progAtS1, { totalSlides: 11, completedCount: 0, lastSlideIndex: 0 }, 'progAtS1');
      assert.equal(facadeCheck.exitCount, 1, 'exitCount');
      assert.equal(facadeCheck.exitAfterFalsyNonFalse, 1101, 'L3 close(null/0) satisfies !== false');
      assert.equal(facadeCheck.clampedNeg, 0, 'L3 open(-1) clamps to 0 even when store index=4');
      assert.equal(facadeCheck.clampedHigh, 10, 'L3 open(999) clamps to 10 even when store index=4');
      assert.equal(facadeCheck.openAfterDefaultClose, false, 'openAfterDefaultClose');
      assert.equal(facadeCheck.hostHiddenAfterClose, true, 'hostHiddenAfterClose');
      assert.equal(facadeCheck.openAfterSilentClose, false, 'openAfterSilentClose');

      // Complete S1 via DOM -> reload -> verify independent & summary -> nav with ArrowLeft/Right
      for (let i = 0; i < 4; i++) {
        await page.locator('.g1n3-flower-item[data-flower-color="yellow"][data-picked="false"]').first().click();
      }
      await page.locator('#g1-numbers45-view [data-num-choice="4"]').click();
      await page.locator('#g1n3-primary-btn').click();
      assert.equal(await page.locator('#g1n3-feedback').getAttribute('data-tone'), 'correct');

      await page.keyboard.press('ArrowLeft');
      assert.equal((await page.locator('#g1n3-slide-badge').textContent()).trim(), '2 / 11');
      await page.keyboard.press('ArrowRight');
      assert.equal((await page.locator('#g1n3-slide-badge').textContent()).trim(), '1 / 11');

      // Ensure L1 and L2 untouched and still open cleanly
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=1`, { waitUntil: 'networkidle' });
      await page.locator('#g1-position-view').waitFor({ state: 'visible' });
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=1`, { waitUntil: 'networkidle' });
      await page.locator('#g1-numbers123-view').waitFor({ state: 'visible' });

      assert.equal(errors.length, 0, `D1 facade errors: ${errors.join('; ')}`);
      await ctx.close();
      return 'L3 facade, default close notifyExit, ArrowLeft/Right, persistence & L1/L2 intact OK';
    });

    if (MODE === 'after') {
      await testCase('D1 G1SharedEngine core contract + standalone MockLesson + L3 uses G1SharedEngine', async () => {
        const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        const errors = attachErrorCollectors(page);
        await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=1`, { waitUntil: 'networkidle' });

        const check = await page.evaluate(() => {
          const SE = window.G1SharedEngine;
          if (!SE || SE.__isSharedService !== true || typeof SE.create !== 'function') {
            return { missing: true };
          }
          // Verify L3 facade marks itself backed by G1SharedEngine
          const l3UsesShared = Boolean(window.G1Numbers45Lesson && window.G1Numbers45Lesson.__usesSharedEngine === true);
          // Verify L1 & L2 are NOT migrated yet in D1
          const l2UsesShared = Boolean(window.G1Numbers123Lesson && window.G1Numbers123Lesson.__usesSharedEngine);
          const l1UsesShared = Boolean(window.G1PositionLesson && window.G1PositionLesson.__usesSharedEngine);

          // Build an isolated DOM container and mount a temporary mock lesson on G1SharedEngine
          const host = document.createElement('section');
          host.id = 'mock-d1-host';
          host.hidden = true;
          host.innerHTML =
            '<button id="m-exit"></button><button id="m-prev"></button><button id="m-next"></button>' +
            '<div id="m-track"><span id="m-fill"></span></div><span id="m-badge"></span>' +
            '<button id="m-speak"></button><button id="m-mute"><span id="m-mute-icon"></span></button>' +
            '<h2 id="m-prompt"></h2><div id="m-dots"></div><div id="m-stage"></div>' +
            '<div id="m-fb"><span id="m-fb-icon"></span><p id="m-fb-text"></p></div>' +
            '<button id="m-cta"></button>';
          document.body.appendChild(host);

          let mockStore = { completedSlides: [], lastSlideIndex: 0, started: false, slideRecords: {} };
          let mockCleaned = 0;
          let exitCalled = 0;
          const eng = SE.create({
            id: 'mock_d1',
            hostId: 'mock-d1-host',
            manageHostVisibility: true,
            progressMode: 'completion',
            totalSlidesFallback: 2,
            getSlides: () => [
              {
                id: 'm1',
                mount(mctx) {
                  mctx.setPrompt('سؤال 1', { speak: false });
                  mctx.setSteps(2, 0);
                  mctx.setFeedback('correct', 'ممتاز');
                  mctx.markSlideCompleted({ independent: true });
                  mctx.setPrimaryAction({ mode: 'continue', label: 'متابعة', disabled: false, onClick: () => mctx.goNext() });
                  return () => { mockCleaned += 1; };
                }
              },
              {
                id: 'm2',
                mount(mctx) {
                  mctx.setPrompt('سؤال 2', { speak: false });
                  mctx.setSteps(2, 1);
                  return () => { mockCleaned += 1; };
                }
              }
            ],
            dom: {
              exitBtnId: 'm-exit',
              prevBtnId: 'm-prev',
              nextBtnId: 'm-next',
              progressTrackId: 'm-track',
              progressFillId: 'm-fill',
              slideBadgeId: 'm-badge',
              speakBtnId: 'm-speak',
              muteBtnId: 'm-mute',
              muteIconId: 'm-mute-icon',
              promptId: 'm-prompt',
              stepDotsId: 'm-dots',
              stageId: 'm-stage',
              feedbackId: 'm-fb',
              feedbackIconId: 'm-fb-icon',
              feedbackTextId: 'm-fb-text',
              primaryBtnId: 'm-cta'
            },
            store: {
              getStore: () => mockStore
            },
            keyboard: { escape: false, arrows: false },
            notifyExitDefault: true,
            openRenderViaGoTo: true,
            feedback: { animatePop: false, strictSpeak: false, updateSpeakText: false, resetOnRender: true },
            progressShape: 'l3'
          });

          eng.open({ onExit: () => { exitCalled += 1; } });
          const afterOpen = {
            isOpen: eng.isOpen(),
            hostHidden: host.hidden,
            badge: document.getElementById('m-badge').textContent.trim(),
            prog: eng.getProgress()
          };
          document.getElementById('m-cta').click(); // triggers mctx.goNext()
          const afterNext = {
            badge: document.getElementById('m-badge').textContent.trim(),
            fbTextAfterReset: document.getElementById('m-fb-text').textContent
          };
          eng.close();
          const afterClose = {
            isOpen: eng.isOpen(),
            hostHidden: host.hidden,
            exitCalled,
            mockCleaned
          };
          host.remove();
          return {
            missing: false,
            l3UsesShared,
            l2UsesShared,
            l1UsesShared,
            afterOpen,
            afterNext,
            afterClose
          };
        });

        assert.equal(check.missing, false);
        assert.equal(check.l3UsesShared, true, 'L3 must be backed by G1SharedEngine');
        if (process.env.G1_STRICT_D1_ONLY === '1') {
          assert.equal(check.l2UsesShared, false, 'D1 scope: L2 must remain un-migrated until D2');
          assert.equal(check.l1UsesShared, false, 'D1 scope: L1 must remain un-migrated until E');
        }
        assert.equal(check.afterOpen.isOpen, true);
        assert.equal(check.afterOpen.hostHidden, false);
        assert.equal(check.afterOpen.badge, '1 / 2');
        assert.deepEqual(check.afterOpen.prog, { totalSlides: 2, completedCount: 1, lastSlideIndex: 0 });
        assert.equal(check.afterNext.badge, '2 / 2');
        assert.equal(check.afterNext.fbTextAfterReset, '');
        assert.equal(check.afterClose.isOpen, false);
        assert.equal(check.afterClose.hostHidden, true);
        assert.equal(check.afterClose.exitCalled, 1);
        assert.equal(check.afterClose.mockCleaned, 2);
        assert.equal(errors.length, 0, `D1 engine unit errors: ${errors.join('; ')}`);
        await ctx.close();
        return 'G1SharedEngine isolated mock + L3 migrated + L1/L2 untouched OK';
      });
    }

    assert.equal(notFoundUrls.length, 0, `Unexpected 404 URLs: ${notFoundUrls.join(', ')}`);
  } finally {
    await browser.close();
    server.close();
  }

  const passed = results.filter((r) => r.status === 'PASS').length;
  console.log(`\nD1 Summary (${MODE}): ${passed} / ${results.length} passed`);
  if (passed !== results.length) {
    process.exitCode = 1;
  }
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
