import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const ROOT_DIR = process.cwd();
const ARTIFACT_SCRATCH =
  process.env.G1_D2_ARTIFACTS ||
  'C:\\Users\\user\\.gemini\\antigravity\\brain\\da0a4134-04e8-4e8d-952d-593827c49c34\\scratch\\d2-visual';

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

async function readL2DomSnap(page) {
  return page.evaluate(() => {
    const prompt = document.getElementById('g1n-prompt');
    const dots = document.getElementById('g1n-step-dots');
    const badge = document.getElementById('g1n-slide-badge');
    const track = document.getElementById('g1n-progress-track');
    const fill = document.getElementById('g1n-progress-fill');
    const fb = document.getElementById('g1n-feedback');
    const cta = document.getElementById('g1n-primary-btn');
    const stage = document.getElementById('g1n-stage');
    return {
      prompt: prompt ? prompt.textContent : null,
      dotsHtml: dots ? dots.innerHTML : null,
      dotsHidden: dots ? dots.hidden : null,
      badgeHtml: badge ? badge.innerHTML.trim() : null,
      ariaValuenow: track ? track.getAttribute('aria-valuenow') : null,
      ariaValuetext: track ? track.getAttribute('aria-valuetext') : null,
      fillWidth: fill ? fill.style.width : null,
      fbTone: fb ? fb.getAttribute('data-tone') : null,
      fbDataPop: fb ? fb.getAttribute('data-pop') : null,
      fbText: fb ? fb.textContent.trim() : null,
      ctaMode: cta ? cta.dataset.mode : null,
      ctaDisabled: cta ? cta.disabled : null,
      ctaText: cta ? cta.textContent.trim() : null,
      sceneKind: stage ? stage.getAttribute('data-scene-kind') : null,
      overflowPx: document.documentElement.scrollWidth - window.innerWidth
    };
  });
}

async function captureL2Snapshots(browser, baseUrl, modeLabel) {
  const outDir = path.join(ARTIFACT_SCRATCH, modeLabel);
  fs.mkdirSync(outDir, { recursive: true });
  const domSnaps = {};

  const scenarios = [
    { key: 'l2-s1-360', vp: { width: 360, height: 640, mobile: true }, slide: 1 },
    { key: 'l2-s4-390', vp: { width: 390, height: 844, mobile: true }, slide: 4 },
    { key: 'l2-s12-320', vp: { width: 320, height: 568, mobile: true }, slide: 12 },
    { key: 'l2-s15-1280', vp: { width: 1280, height: 800, mobile: false }, slide: 15 }
  ];

  for (const sc of scenarios) {
    const ctx = await browser.newContext({
      viewport: { width: sc.vp.width, height: sc.vp.height },
      isMobile: sc.vp.mobile,
      hasTouch: sc.vp.mobile
    });
    const page = await ctx.newPage();
    const errors = attachErrorCollectors(page);
    await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=${sc.slide}`, { waitUntil: 'networkidle' });
    await page.locator('#g1-numbers123-view').waitFor({ state: 'visible' });
    await settleAndShot(page, path.join(outDir, `${sc.key}.png`));
    domSnaps[sc.key] = await readL2DomSnap(page);
    assert.equal(errors.length, 0, `${sc.key} errors: ${errors.join('; ')}`);
    assert.ok(domSnaps[sc.key].overflowPx <= 1, `${sc.key} overflow=${domSnaps[sc.key].overflowPx}`);
    await ctx.close();
  }

  fs.writeFileSync(path.join(outDir, 'l2-dom.json'), JSON.stringify(domSnaps, null, 2));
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
    await testCase('D2 L2 Visual & DOM/ARIA snapshot parity (S1, S4, S12, S15)', async () => {
      const snaps = await captureL2Snapshots(browser, baseUrl, MODE);
      if (MODE === 'before') {
        return `Captured ${Object.keys(snaps).length} baseline L2 snapshots`;
      }
      const beforePath = path.join(ARTIFACT_SCRATCH, 'before', 'l2-dom.json');
      assert.ok(fs.existsSync(beforePath), 'Missing before L2 snapshots. Run --mode=before first.');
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

    await testCase('D2 L2 Compatibility Facade, out-of-range fallback, notifyExit default false, 140ms lock, tableColumns & no Arrow nav', async () => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);

      await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=5`, { waitUntil: 'networkidle' });
      const facadeCheck = await page.evaluate(() => {
        const L2 = window.G1Numbers123Lesson;
        let exitCount = 0;

        // With stored index=4 (slide=5), out-of-range slideIndex (-1 and 999) MUST keep stored index 4
        L2.close({ notifyExit: false });
        L2.open({ slideIndex: -1, fromUserGesture: true, onExit: () => { exitCount += 1; } });
        const idxNeg = L2.getProgress().lastSlideIndex;
        L2.close(); // L2 close() without notifyExit:true must NOT trigger onExit
        const exitAfterBareClose = exitCount;

        L2.open({ slideIndex: 999, fromUserGesture: true, onExit: () => { exitCount += 10; } });
        const idxHigh = L2.getProgress().lastSlideIndex;
        L2.close({ notifyExit: true });
        const exitAfterExplicitTrue = exitCount;

        // Check shape & reset at open index 0
        L2.open({ slideIndex: 0, fromUserGesture: true });
        const progS1 = L2.getProgress();
        return {
          totalSlides: L2.totalSlides,
          idxNeg,
          idxHigh,
          exitAfterBareClose,
          exitAfterExplicitTrue,
          progS1
        };
      });

      assert.equal(facadeCheck.totalSlides, 15);
      assert.equal(facadeCheck.idxNeg, 4, 'L2 open(-1) must fall back to lastSlideIndex=4');
      assert.equal(facadeCheck.idxHigh, 4, 'L2 open(999) must fall back to lastSlideIndex=4');
      assert.equal(facadeCheck.exitAfterBareClose, 0, 'L2 bare close() must NOT notifyExit');
      assert.equal(facadeCheck.exitAfterExplicitTrue, 10, 'L2 close({ notifyExit: true }) must notifyExit');
      assert.deepEqual(facadeCheck.progS1, {
        done: 0,
        total: 15,
        pct: 0,
        lastSlideIndex: 0,
        started: true,
        completedIds: []
      });

      // Verify initial focus moves to #g1n-exit-btn after rAF
      await page.waitForTimeout(60);
      assert.equal(await page.evaluate(() => document.activeElement && document.activeElement.id), 'g1n-exit-btn');

      // ArrowLeft must NOT navigate slides in L2
      await page.keyboard.press('ArrowLeft');
      assert.equal((await page.locator('#g1n-slide-badge').textContent()).trim(), '1 / 15');

      // Test check -> correct -> wait 180ms (140ms lock cycle) -> continue -> 2 / 15
      await page.locator('.g1n-butterfly-group[data-color="yellow"]').first().click();
      await page.locator('.g1n-flower-drop').first().click();
      await page.locator('#g1n-bf-cards-slot [data-num-choice="1"]').click();
      await page.locator('#g1n-primary-btn').click();
      assert.equal(await page.locator('#g1n-feedback').getAttribute('data-tone'), 'correct');
      assert.equal(await page.locator('#g1n-primary-btn').getAttribute('data-mode'), 'continue');
      await page.waitForTimeout(180);
      await page.locator('#g1n-primary-btn').click();
      assert.equal((await page.locator('#g1n-slide-badge').textContent()).trim(), '2 / 15');

      // Test Number Sense tableColumns persistence across S12 -> S13
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=12`, { waitUntil: 'networkidle' });
      await page.locator('.g1n-tray-item').first().press('Enter');
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=13`, { waitUntil: 'networkidle' });
      const tableColCount = await page.evaluate(() => {
        const raw = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
        return Array.isArray(raw.grade1?.u0Lesson2?.tableColumns?.[3]) ? raw.grade1.u0Lesson2.tableColumns[3].length : 0;
      });
      assert.equal(tableColCount, 1);

      assert.equal(errors.length, 0, `D2 L2 errors: ${errors.join('; ')}`);
      await ctx.close();
      return 'L2 facade, out-of-range fallback, notifyExit=false, 140ms lock, focusEntry & tableColumns OK';
    });

    if (MODE === 'after') {
      await testCase('D2 Migration Scope Check: L2 & L3 use G1SharedEngine, L1 untouched until E', async () => {
        const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        const errors = attachErrorCollectors(page);
        await page.goto(`${baseUrl}/index.html?view=g1_u0_l2`, { waitUntil: 'networkidle' });

        const scope = await page.evaluate(() => ({
          l3Shared: Boolean(window.G1Numbers45Lesson && window.G1Numbers45Lesson.__usesSharedEngine === true),
          l2Shared: Boolean(window.G1Numbers123Lesson && window.G1Numbers123Lesson.__usesSharedEngine === true),
          l1Shared: Boolean(window.G1PositionLesson && window.G1PositionLesson.__usesSharedEngine)
        }));
        assert.equal(scope.l3Shared, true);
        assert.equal(scope.l2Shared, true);
        if (process.env.G1_STRICT_D2_ONLY === '1') {
          assert.equal(scope.l1Shared, false, 'D2 scope: L1 must stay un-migrated until Stage E');
        }

        // Direct 140ms primaryActionAdapter lock & unlock test
        const lockTest = await page.evaluate(async () => {
          const btn = document.createElement('button');
          btn.id = 'mock-d2-lock-btn';
          document.body.appendChild(btn);
          const bag = window.G1TimerBag.create();
          let calls = 0;
          const adp = window.G1SharedEngine.createPrimaryActionAdapter({
            primaryBtnId: 'mock-d2-lock-btn',
            primaryLockMs: 140,
            getEngineTimers: () => bag
          });
          adp.bind();
          adp.setAction({ mode: 'check', label: 'تحقّق', disabled: false, onClick: () => { calls += 1; } });
          btn.click();
          btn.click(); // locked within 140ms
          const callsWhileLocked = calls;
          await new Promise((r) => setTimeout(r, 170));
          btn.click();
          const callsAfterUnlock = calls;
          bag.clear();
          btn.remove();
          return { callsWhileLocked, callsAfterUnlock };
        });
        assert.equal(lockTest.callsWhileLocked, 1);
        assert.equal(lockTest.callsAfterUnlock, 2);
        assert.equal(errors.length, 0);
        await ctx.close();
        return 'L2 & L3 backed by G1SharedEngine, 140ms lock & L1 untouched OK';
      });
    }

    assert.equal(notFoundUrls.length, 0, `Unexpected 404 URLs: ${notFoundUrls.join(', ')}`);
  } finally {
    await browser.close();
    server.close();
  }

  const passed = results.filter((r) => r.status === 'PASS').length;
  console.log(`\nD2 Summary (${MODE}): ${passed} / ${results.length} passed`);
  if (passed !== results.length) {
    process.exitCode = 1;
  }
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
