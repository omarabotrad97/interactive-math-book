import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const ROOT_DIR = process.cwd();
const ARTIFACT_SCRATCH =
  process.env.G1_C1_ARTIFACTS ||
  'C:\\Users\\user\\.gemini\\antigravity\\brain\\da0a4134-04e8-4e8d-952d-593827c49c34\\scratch\\c1-visual';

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

async function readTopbarDom(page, prefix) {
  return page.evaluate((p) => {
    const fill = document.getElementById(`${p}-progress-fill`);
    const track = document.getElementById(`${p}-progress-track`);
    const badge = document.getElementById(`${p}-slide-badge`);
    const navWrap = document.getElementById(`${p}-slide-nav`);
    const prevBtn = document.getElementById(`${p}-prev-slide`);
    const nextBtn = document.getElementById(`${p}-next-slide`);
    const bdi = badge ? badge.querySelector('bdi') : null;
    return {
      fillWidth: fill ? fill.style.width : null,
      ariaValuenow: track ? track.getAttribute('aria-valuenow') : null,
      ariaValuetext: track ? track.getAttribute('aria-valuetext') : null,
      ariaValuemin: track ? track.getAttribute('aria-valuemin') : null,
      ariaValuemax: track ? track.getAttribute('aria-valuemax') : null,
      badgeInnerHtml: badge ? badge.innerHTML.trim() : null,
      badgeText: badge ? badge.textContent.trim() : null,
      bdiDir: bdi ? bdi.getAttribute('dir') : null,
      navHidden: navWrap ? Boolean(navWrap.hidden) : null,
      prevDisabled: prevBtn ? Boolean(prevBtn.disabled) : null,
      nextDisabled: nextBtn ? Boolean(nextBtn.disabled) : null,
      overflowPx: document.documentElement.scrollWidth - window.innerWidth,
      dir: document.documentElement.getAttribute('dir') || getComputedStyle(document.documentElement).direction
    };
  }, prefix);
}

async function settleAndShot(page, outPath) {
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  });
  await page.waitForTimeout(900);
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

async function seedGrade1State(page, patch) {
  await page.evaluate((p) => {
    let raw = null;
    try {
      raw = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
    } catch (_) {
      raw = {};
    }
    if (!raw.grade1 || typeof raw.grade1 !== 'object') raw.grade1 = {};
    if (p.u0Lesson1) raw.grade1.u0Lesson1 = p.u0Lesson1;
    if (p.u0Lesson2) raw.grade1.u0Lesson2 = p.u0Lesson2;
    if (p.u0Lesson3) raw.grade1.u0Lesson3 = p.u0Lesson3;
    localStorage.setItem('rihlat_almalayeen_state_v1', JSON.stringify(raw));
  }, patch);
}

async function captureVisualSet(browser, baseUrl, modeLabel) {
  const outDir = path.join(ARTIFACT_SCRATCH, modeLabel);
  fs.mkdirSync(outDir, { recursive: true });
  const domSnaps = {};

  const scenarios = [
    {
      key: 'l1-s1-zero-360',
      vp: { width: 360, height: 640, mobile: true },
      url: `${baseUrl}/index.html?view=g1_u0_l1&slide=1`,
      prefix: 'g1',
      hostId: 'g1-position-view'
    },
    {
      key: 'l1-s16-full-1280',
      vp: { width: 1280, height: 800, mobile: false },
      seed: {
        u0Lesson1: {
          completedSlides: Array.from({ length: 16 }, (_, i) => `s${i}`),
          lastSlideIndex: 15,
          started: true
        }
      },
      url: `${baseUrl}/index.html?view=g1_u0_l1&slide=16`,
      prefix: 'g1',
      hostId: 'g1-position-view'
    },
    {
      key: 'l2-s1-zero-360',
      vp: { width: 360, height: 640, mobile: true },
      url: `${baseUrl}/index.html?view=g1_u0_l2&slide=1`,
      prefix: 'g1n',
      hostId: 'g1-numbers123-view'
    },
    {
      key: 'l2-s5-partial-390',
      vp: { width: 390, height: 844, mobile: true },
      seed: {
        u0Lesson2: {
          completedSlides: ['a', 'b', 'c'],
          lastSlideIndex: 4,
          started: true,
          slideRecords: {},
          tableColumns: {}
        }
      },
      url: `${baseUrl}/index.html?view=g1_u0_l2&slide=5`,
      prefix: 'g1n',
      hostId: 'g1-numbers123-view'
    },
    {
      key: 'l3-s1-zero-360',
      vp: { width: 360, height: 640, mobile: true },
      url: `${baseUrl}/index.html?view=g1_u0_l3&slide=1`,
      prefix: 'g1n3',
      hostId: 'g1-numbers45-view'
    },
    {
      key: 'l3-s11-done-320',
      vp: { width: 320, height: 568, mobile: true },
      seed: {
        u0Lesson3: {
          completedSlides: Array.from({ length: 11 }, (_, i) => `g1_n45_s${i}`),
          lastSlideIndex: 10,
          started: true,
          slideRecords: {}
        }
      },
      url: `${baseUrl}/index.html?view=g1_u0_l3&slide=11`,
      prefix: 'g1n3',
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
    if (sc.seed) {
      await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
      await seedGrade1State(page, sc.seed);
    }
    await page.goto(sc.url, { waitUntil: 'networkidle' });
    await page.locator(`#${sc.hostId}`).waitFor({ state: 'visible' });
    await page.evaluate((id) => {
      const m = window.G1Audio && window.G1Audio.isMuted && !window.G1Audio.isMuted();
      if (m) window.G1Audio.stopSpeech();
      return Boolean(document.getElementById(id));
    }, sc.hostId);
    await settleAndShot(page, path.join(outDir, `${sc.key}.png`));
    domSnaps[sc.key] = await readTopbarDom(page, sc.prefix);
    assert.equal(errors.length, 0, `${sc.key} errors: ${errors.join('; ')}`);
    assert.ok(domSnaps[sc.key].overflowPx <= 1, `${sc.key} overflow=${domSnaps[sc.key].overflowPx}`);
    assert.equal(domSnaps[sc.key].dir, 'rtl', `${sc.key} rtl`);
    await ctx.close();
  }

  fs.writeFileSync(path.join(outDir, 'topbar-dom.json'), JSON.stringify(domSnaps, null, 2));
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
    await testCase('C1 Topbar visual & DOM/ARIA snapshots', async () => {
      const snaps = await captureVisualSet(browser, baseUrl, MODE);
      if (MODE === 'before') {
        return `Captured ${Object.keys(snaps).length} baseline topbar snapshots & DOM state`;
      }
      const beforeDomPath = path.join(ARTIFACT_SCRATCH, 'before', 'topbar-dom.json');
      assert.ok(fs.existsSync(beforeDomPath), 'Missing before snapshots. Run --mode=before first.');
      const beforeDom = JSON.parse(fs.readFileSync(beforeDomPath, 'utf8'));
      const diffSummary = [];
      for (const key of Object.keys(beforeDom)) {
        assert.deepEqual(snaps[key], beforeDom[key], `Topbar DOM/ARIA mismatch on ${key}`);
        const cmp = await comparePngFiles(
          browser,
          path.join(ARTIFACT_SCRATCH, 'before', `${key}.png`),
          path.join(ARTIFACT_SCRATCH, 'after', `${key}.png`)
        );
        assert.equal(cmp.sameSize, true, `${key} PNG size mismatch`);
        assert.ok(cmp.diffPct <= 0.5, `${key} visual diff=${cmp.diffPct}% (${cmp.diffPixels} px)`);
        diffSummary.push(`${key}=${cmp.diffPct}%`);
      }
      return `100% DOM/ARIA parity + ${diffSummary.join(', ')}`;
    });

    await testCase('C1 L1 Positional topbar: boundaries, 0/1/many/all completions, navWrap, persistence', async () => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);

      // 0 completions at slide 1 (boundary start -> 12% min width, aria-valuenow=3)
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=1`, { waitUntil: 'networkidle' });
      let s = await readTopbarDom(page, 'g1');
      assert.equal(s.fillWidth, '12%');
      assert.equal(s.ariaValuenow, '3');
      assert.equal(s.ariaValuetext, 'الشريحة 1 من 16');
      assert.equal(s.badgeText, '1 / 16');
      assert.equal(s.bdiDir, 'ltr');
      assert.equal(s.prevDisabled, true);
      assert.equal(s.nextDisabled, false);
      assert.equal(s.navHidden, false);

      // Complete slide 1 -> positional pct becomes Math.round((0+1)/16*100) = 6, min width still 12%
      await page.locator('#g1-monkey-branch').click();
      s = await readTopbarDom(page, 'g1');
      assert.equal(s.fillWidth, '12%');
      assert.equal(s.ariaValuenow, '6');
      assert.equal(s.ariaValuetext, 'الشريحة 1 من 16');

      // Navigate to slide 5 (index 4 undone -> Math.round(4.4/16*100) = 28%)
      for (let i = 0; i < 4; i++) {
        await page.locator('#g1-next-slide').click();
      }
      s = await readTopbarDom(page, 'g1');
      assert.equal(s.fillWidth, '28%');
      assert.equal(s.ariaValuenow, '28');
      assert.equal(s.ariaValuetext, 'الشريحة 5 من 16');
      assert.equal(s.badgeText, '5 / 16');
      assert.equal(s.prevDisabled, false);
      assert.equal(s.nextDisabled, false);

      // Reload without query params -> resumes slide 5 with persisted state
      await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
      await page.locator('#g1-position-view').waitFor({ state: 'visible' });
      s = await readTopbarDom(page, 'g1');
      assert.equal(s.fillWidth, '28%');
      assert.equal(s.badgeText, '5 / 16');

      // Jump to final slide 16 (boundary end -> nextDisabled=true) & test full completion 100%
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=16`, { waitUntil: 'networkidle' });
      s = await readTopbarDom(page, 'g1');
      assert.equal(s.fillWidth, '96%');
      assert.equal(s.ariaValuenow, '96');
      assert.equal(s.ariaValuetext, 'الشريحة 16 من 16');
      assert.equal(s.badgeText, '16 / 16');
      assert.equal(s.prevDisabled, false);
      assert.equal(s.nextDisabled, true);

      // Mark all 16 done in storage and reopen slide 16 -> 100%
      await page.evaluate(() => {
        const raw = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
        raw.grade1.u0Lesson1.completedSlides = Array.from({ length: 16 }, (_, i) =>
          i === 15 ? 'slide-16-home-activity' : `s${i}`
        );
        raw.grade1.u0Lesson1.lastSlideIndex = 15;
        localStorage.setItem('rihlat_almalayeen_state_v1', JSON.stringify(raw));
      });
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=16`, { waitUntil: 'networkidle' });
      await page.locator('#g1-position-view').waitFor({ state: 'visible' });
      const slide16Id = await page.evaluate(() => {
        const raw = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
        return raw.grade1.u0Lesson1.lastSlideIndex;
      });
      assert.equal(slide16Id, 15);
      // Complete slide 16 or check state when slide-16 ID matches
      await page.evaluate(() => {
        const ids = [
          'slide-01-above', 'slide-02-under', 'slide-03-infront', 'slide-04-behind',
          'slide-05-right', 'slide-06-left', 'slide-07-cat-front', 'slide-08-rooster-behind',
          'slide-09-rabbit-above', 'slide-10-chick-under', 'slide-11-path-part1', 'slide-12-path-part2',
          'slide-13-path-part3', 'slide-14-path-full', 'slide-15-talk-summary', 'slide-16-home-activity'
        ];
        const raw = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
        raw.grade1.u0Lesson1.completedSlides = ids;
        localStorage.setItem('rihlat_almalayeen_state_v1', JSON.stringify(raw));
      });
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=16`, { waitUntil: 'networkidle' });
      s = await readTopbarDom(page, 'g1');
      assert.equal(s.fillWidth, '100%');
      assert.equal(s.ariaValuenow, '100');
      assert.equal(s.badgeText, '16 / 16');

      assert.equal(errors.length, 0, `L1 errors: ${errors.join('; ')}`);
      await ctx.close();
      return '0/1/middle/all + reload + boundary prev/next OK';
    });

    await testCase('C1 L2 Completion topbar: boundaries, 0/1/many/all completions, reload preservation', async () => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);

      // 0 completions at slide 1
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=1`, { waitUntil: 'networkidle' });
      let s = await readTopbarDom(page, 'g1n');
      assert.equal(s.fillWidth, '0%');
      assert.equal(s.ariaValuenow, '0');
      assert.equal(s.ariaValuetext, 'أنجزت 0 من 15 شاشة');
      assert.equal(s.badgeText, '1 / 15');
      assert.equal(s.bdiDir, 'ltr');
      assert.equal(s.prevDisabled, true);
      assert.equal(s.nextDisabled, false);
      assert.equal(s.navHidden, false);

      // 1 completion via real interaction on S1
      await page.locator('.g1n-butterfly-group[data-color="yellow"]').first().click();
      await page.locator('.g1n-flower-drop').first().click();
      await page.locator('#g1n-bf-cards-slot [data-num-choice="1"]').click();
      await page.locator('#g1n-primary-btn').click();
      s = await readTopbarDom(page, 'g1n');
      assert.equal(s.fillWidth, '7%');
      assert.equal(s.ariaValuenow, '7');
      assert.equal(s.ariaValuetext, 'أنجزت 1 من 15 شاشة');

      // Several completions (5/15 -> 33%) + move to screen 8 & reload
      await seedGrade1State(page, {
        u0Lesson2: {
          completedSlides: ['c1', 'c2', 'c3', 'c4', 'c5'],
          lastSlideIndex: 7,
          started: true,
          slideRecords: {},
          tableColumns: {}
        }
      });
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l2`, { waitUntil: 'networkidle' });
      s = await readTopbarDom(page, 'g1n');
      assert.equal(s.fillWidth, '33%');
      assert.equal(s.ariaValuenow, '33');
      assert.equal(s.ariaValuetext, 'أنجزت 5 من 15 شاشة');
      assert.equal(s.badgeText, '8 / 15');
      assert.equal(s.prevDisabled, false);
      assert.equal(s.nextDisabled, false);

      // All 15 completions at boundary end (slide 15)
      await seedGrade1State(page, {
        u0Lesson2: {
          completedSlides: Array.from({ length: 15 }, (_, i) => `k${i}`),
          lastSlideIndex: 14,
          started: true,
          slideRecords: {},
          tableColumns: {}
        }
      });
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=15`, { waitUntil: 'networkidle' });
      s = await readTopbarDom(page, 'g1n');
      assert.equal(s.fillWidth, '100%');
      assert.equal(s.ariaValuenow, '100');
      assert.equal(s.ariaValuetext, 'أنجزت 15 من 15 شاشة');
      assert.equal(s.badgeText, '15 / 15');
      assert.equal(s.prevDisabled, false);
      assert.equal(s.nextDisabled, true);

      assert.equal(errors.length, 0, `L2 errors: ${errors.join('; ')}`);
      await ctx.close();
      return '0/1/5/15 completions + boundary nav + persistence OK';
    });

    await testCase('C1 L3 Completion topbar: boundaries, 0/1/many/all completions, reload preservation', async () => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);

      // 0 completions at slide 1
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=1`, { waitUntil: 'networkidle' });
      let s = await readTopbarDom(page, 'g1n3');
      assert.equal(s.fillWidth, '0%');
      assert.equal(s.ariaValuenow, '0');
      assert.equal(s.ariaValuetext, 'أنجزت 0 من 11 شاشة');
      assert.equal(s.badgeText, '1 / 11');
      assert.equal(s.bdiDir, 'ltr');
      assert.equal(s.prevDisabled, true);
      assert.equal(s.nextDisabled, false);
      assert.equal(s.navHidden, false);

      // 1 completion via real interaction on S1
      for (let i = 0; i < 4; i++) {
        await page.locator('.g1n3-flower-item[data-flower-color="yellow"][data-picked="false"]').first().click();
      }
      await page.locator('#g1-numbers45-view [data-num-choice="4"]').click();
      await page.locator('#g1n3-primary-btn').click();
      s = await readTopbarDom(page, 'g1n3');
      assert.equal(s.fillWidth, '9%');
      assert.equal(s.ariaValuenow, '9');
      assert.equal(s.ariaValuetext, 'أنجزت 1 من 11 شاشة');

      // Several completions (4/11 -> 36%) on screen 6 + reload resume
      await seedGrade1State(page, {
        u0Lesson3: {
          completedSlides: ['a1', 'a2', 'a3', 'a4'],
          lastSlideIndex: 5,
          started: true,
          slideRecords: {}
        }
      });
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l3`, { waitUntil: 'networkidle' });
      s = await readTopbarDom(page, 'g1n3');
      assert.equal(s.fillWidth, '36%');
      assert.equal(s.ariaValuenow, '36');
      assert.equal(s.ariaValuetext, 'أنجزت 4 من 11 شاشة');
      assert.equal(s.badgeText, '6 / 11');
      assert.equal(s.prevDisabled, false);
      assert.equal(s.nextDisabled, false);

      // All 11 completions on boundary end slide 11
      await seedGrade1State(page, {
        u0Lesson3: {
          completedSlides: Array.from({ length: 11 }, (_, i) => `k${i}`),
          lastSlideIndex: 10,
          started: true,
          slideRecords: {}
        }
      });
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=11`, { waitUntil: 'networkidle' });
      s = await readTopbarDom(page, 'g1n3');
      assert.equal(s.fillWidth, '100%');
      assert.equal(s.ariaValuenow, '100');
      assert.equal(s.ariaValuetext, 'أنجزت 11 من 11 شاشة');
      assert.equal(s.badgeText, '11 / 11');
      assert.equal(s.prevDisabled, false);
      assert.equal(s.nextDisabled, true);

      assert.equal(errors.length, 0, `L3 errors: ${errors.join('; ')}`);
      await ctx.close();
      return '0/1/4/11 completions + boundary nav + persistence OK';
    });

    await testCase('C1 Legacy overflow (> total unique IDs): literal L2/L3 ratio parity & state preservation', async () => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);

      const legacyL2Ids = Array.from({ length: 18 }, (_, i) => `legacy_old_l2_${i}`);
      const legacyL3Ids = Array.from({ length: 14 }, (_, i) => `legacy_old_l3_${i}`);

      await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
      await seedGrade1State(page, {
        u0Lesson2: {
          completedSlides: legacyL2Ids.concat(['legacy_old_l2_0']),
          lastSlideIndex: 14,
          started: true,
          slideRecords: {},
          tableColumns: {}
        },
        u0Lesson3: {
          completedSlides: legacyL3Ids.concat(['legacy_old_l3_0']),
          lastSlideIndex: 10,
          started: true,
          slideRecords: {}
        }
      });

      // Reload so loadState() deduplicates duplicates while preserving all 18/14 unique legacy IDs
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=15`, { waitUntil: 'networkidle' });
      const sL2 = await readTopbarDom(page, 'g1n');
      assert.equal(sL2.fillWidth, '120%');
      assert.equal(sL2.ariaValuenow, '120');
      assert.equal(sL2.ariaValuetext, 'أنجزت 18 من 15 شاشة');
      assert.ok(sL2.overflowPx <= 1, `L2 legacy overflow=${sL2.overflowPx}`);

      await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=11`, { waitUntil: 'networkidle' });
      const sL3 = await readTopbarDom(page, 'g1n3');
      assert.equal(sL3.fillWidth, '127%');
      assert.equal(sL3.ariaValuenow, '127');
      assert.equal(sL3.ariaValuetext, 'أنجزت 14 من 11 شاشة');
      assert.ok(sL3.overflowPx <= 1, `L3 legacy overflow=${sL3.overflowPx}`);

      const persistedCounts = await page.evaluate(() => {
        const raw = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
        return {
          l2Count: raw.grade1?.u0Lesson2?.completedSlides?.length || 0,
          l3Count: raw.grade1?.u0Lesson3?.completedSlides?.length || 0
        };
      });
      assert.equal(persistedCounts.l2Count, 18);
      assert.equal(persistedCounts.l3Count, 14);
      assert.equal(errors.length, 0, `Legacy overflow errors: ${errors.join('; ')}`);

      await ctx.close();
      return 'L2 18/15 -> 120%, L3 14/11 -> 127%, 0 horizontal overflow, student IDs preserved OK';
    });

    if (MODE === 'after') {
      await testCase('C1 G1TopbarSync contract: positional/completion modes, 12% & 6% min floors, single-slide navWrap & boundary clamping', async () => {
        const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        const errors = attachErrorCollectors(page);
        await page.goto(`${baseUrl}/index.html?view=g1_u0_l1`, { waitUntil: 'networkidle' });

        const unit = await page.evaluate(() => {
          const T = window.G1TopbarSync;
          if (!T || T.__isSharedService !== true) return { missing: true };

          // 1. Positional single slide (total = 1): undone 45%, done 100%, hides navWrap when provided
          const nav = document.createElement('div');
          const fill = document.createElement('span');
          const track = document.createElement('div');
          const badge = document.createElement('span');
          const prev = document.createElement('button');
          const next = document.createElement('button');

          const ctrl = T.createController({
            mode: 'positional',
            fill,
            track,
            badge,
            navWrap: nav,
            prevBtn: prev,
            nextBtn: next
          });
          ctrl.sync({ total: 1, currentIndex: 0, slideDone: false });
          const singleUndone = {
            w: fill.style.width,
            now: track.getAttribute('aria-valuenow'),
            txt: track.getAttribute('aria-valuetext'),
            badge: badge.innerHTML,
            navHidden: nav.hidden,
            prevDisabled: prev.disabled,
            nextDisabled: next.disabled
          };
          ctrl.sync({ total: 1, currentIndex: 0, slideDone: true });
          const singleDone = { w: fill.style.width, now: track.getAttribute('aria-valuenow') };

          // Out-of-bounds clamping & 12% floor on positional
          ctrl.sync({ total: 16, currentIndex: -3, slideDone: false });
          const negClamped = {
            w: fill.style.width,
            now: track.getAttribute('aria-valuenow'),
            badge: badge.textContent.trim(),
            prev: prev.disabled,
            next: next.disabled,
            navHidden: nav.hidden
          };

          // Completion mode 6% minimum floor when completed=1 of 25 (raw pct=4% -> fill 6%, valuenow=4)
          const compNav = document.createElement('div');
          compNav.hidden = false;
          const compFill = document.createElement('span');
          const compTrack = document.createElement('div');
          const compCtrl = T.createController({
            mode: 'completion',
            fill: compFill,
            track: compTrack
          });
          compCtrl.sync({ total: 25, currentIndex: 0, completedCount: 1 });
          const min6 = {
            w: compFill.style.width,
            now: compTrack.getAttribute('aria-valuenow'),
            txt: compTrack.getAttribute('aria-valuetext'),
            compNavStillVisible: compNav.hidden === false
          };

          compCtrl.sync({ total: 25, currentIndex: 0, completedCount: 0 });
          const zeroComp = {
            w: compFill.style.width,
            now: compTrack.getAttribute('aria-valuenow'),
            txt: compTrack.getAttribute('aria-valuetext')
          };

          const legacyUnclamped = T.computeProgressState({
            mode: 'completion',
            total: 15,
            currentIndex: 14,
            completedCount: 18
          });
          const optClamped = T.computeProgressState({
            mode: 'completion',
            total: 15,
            currentIndex: 14,
            completedCount: 18,
            maxPct: 100
          });

          return {
            missing: false,
            singleUndone,
            singleDone,
            negClamped,
            min6,
            zeroComp,
            legacyUnclampedPct: legacyUnclamped.pct,
            legacyUnclampedWidth: legacyUnclamped.widthPct,
            optClampedPct: optClamped.pct,
            optClampedWidth: optClamped.widthPct
          };
        });

        assert.equal(unit.missing, false, 'G1TopbarSync missing');
        assert.equal(unit.legacyUnclampedPct, 120);
        assert.equal(unit.legacyUnclampedWidth, 120);
        assert.equal(unit.optClampedPct, 100);
        assert.equal(unit.optClampedWidth, 100);
        assert.deepEqual(unit.singleUndone, {
          w: '45%',
          now: '45',
          txt: 'الشريحة 1 من 1',
          badge: '<bdi dir="ltr">1 / 1</bdi>',
          navHidden: true,
          prevDisabled: true,
          nextDisabled: true
        });
        assert.deepEqual(unit.singleDone, { w: '100%', now: '100' });
        assert.deepEqual(unit.negClamped, {
          w: '12%',
          now: '3',
          badge: '1 / 16',
          prev: true,
          next: false,
          navHidden: false
        });
        assert.deepEqual(unit.min6, {
          w: '6%',
          now: '4',
          txt: 'أنجزت 1 من 25 شاشة',
          compNavStillVisible: true
        });
        assert.deepEqual(unit.zeroComp, {
          w: '0%',
          now: '0',
          txt: 'أنجزت 0 من 25 شاشة'
        });
        assert.equal(errors.length, 0, `Unit test errors: ${errors.join('; ')}`);
        await ctx.close();
        return '12% positional, 6% completion, single-slide navWrap hide & boundary clamp OK';
      });
    }

    assert.equal(notFoundUrls.length, 0, `Unexpected 404 URLs: ${notFoundUrls.join(', ')}`);
  } finally {
    await browser.close();
    server.close();
  }

  const passed = results.filter((r) => r.status === 'PASS').length;
  console.log(`\nC1 Summary (${MODE}): ${passed} / ${results.length} passed`);
  if (passed !== results.length) {
    process.exitCode = 1;
  }
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
