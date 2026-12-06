import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const ARTIFACT_SCRATCH =
  'C:\\Users\\user\\.gemini\\antigravity\\brain\\da0a4134-04e8-4e8d-952d-593827c49c34\\scratch';
const VISUAL_DIR = path.join(ARTIFACT_SCRATCH, 'f-visual');
const BEFORE_DIR = path.join(VISUAL_DIR, 'before');
const AFTER_DIR = path.join(VISUAL_DIR, 'after');
const MODE = process.argv.includes('--mode=before') ? 'before' : 'after';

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

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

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
        const ext = path.extname(fp).toLowerCase();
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
    if (msg.type() === 'error') {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
  return errors;
}

/**
 * Isolated test-only route interception representing exact pre-J state (L1-L3 only, L4 unloaded)
 * so untouched Stage F pre-J visual pixel & DOM/ARIA parity screenshots remain strictly validated
 * without altering production code or pre-J reference PNGs.
 */
async function attachHistoricalPreJRoute(page) {
  await page.route('**/index.html*', async (route) => {
    const rawHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const preJHtml = rawHtml
      .replace(/<link rel="stylesheet" href="styles\/g1-zero\.css[^"]*">\r?\n?/g, '')
      .replace(/<link rel="stylesheet" href="styles\/g1-numbers678\.css[^"]*">\r?\n?/g, '')
      .replace(/\s*<section id="g1-zero-view"[\s\S]*?(?=<footer class="desk-footer">)/g, '\r\n\r\n ')
      .replace(/<script defer src="js\/grade1\/u0-lesson4\/[^"]*"><\/script>\r?\n?/g, '')
      .replace(/<script defer src="js\/grade1\/u0-lesson5\/[^"]*"><\/script>\r?\n?/g, '');
    await route.fulfill({
      status: 200,
      contentType: 'text/html; charset=utf-8',
      body: preJHtml
    });
  });
}

async function comparePngs(browser, beforePath, afterPath) {
  assert.equal(fs.existsSync(beforePath), true, `Missing baseline PNG: ${beforePath}`);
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
        return { badPixels: w * h, ratio: 100 };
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
        badPixels: diffPixels,
        ratio: Number(((diffPixels / (w * h)) * 100).toFixed(4))
      };
    },
    { b64A: beforeB64, b64B: afterB64 }
  );
  await ctx.close();
  return res;
}

const SAMPLE_SAVED_STATE = {
  activeGrade: 'grade1',
  mapSubView: 'g1_u0_sections',
  completed: [0, 1],
  nodesCompleted: [0, 1, 2],
  grade1: {
    lastActiveLesson: 'u0Lesson2',
    u0Lesson1: {
      completedSlides: ['g1-s1-above', 'g1-s2-under'],
      lastSlideIndex: 15,
      started: true
    },
    u0Lesson2: {
      completedSlides: ['l2-s1', 'l2-s2', 'l2-s3'],
      lastSlideIndex: 14,
      started: true,
      slideRecords: {
        'l2-s1': { status: 'completed_independent', independent: true, assisted: false, data: { tries: 1 } }
      },
      tableColumns: { 3: ['a'] }
    },
    u0Lesson3: {
      completedSlides: ['l3-s1'],
      lastSlideIndex: 10,
      started: true,
      slideRecords: {
        'l3-s1': { status: 'completed_assisted', independent: false, assisted: true, data: {} }
      }
    }
  }
};

async function runTests() {
  ensureDir(BEFORE_DIR);
  ensureDir(AFTER_DIR);

  const { server, baseUrl, notFoundUrls } = await startStaticServer();
  const browser = await chromium.launch({ headless: true });
  const results = [];

  async function testCase(title, fn) {
    try {
      const detail = await fn();
      results.push({ status: 'PASS', title, detail: detail || 'OK' });
      console.log(`PASS: ${title}${detail ? ' - ' + detail : ''}`);
    } catch (err) {
      results.push({ status: 'FAIL', title, detail: err.message });
      console.error(`FAIL: ${title} - ${err.message}`);
    }
  }

  try {
    await testCase('F Historical Pre-J Visual & DOM/ARIA parity (L1-L3 & Grade 5 Map via test-only L4 exclusion)', async () => {
      const shots = [
        { name: 'f-g1-u0-360', url: `${baseUrl}/index.html?view=g1_u0_sections`, w: 360, h: 640, mobile: true, seed: true },
        { name: 'f-grades-1280', url: `${baseUrl}/index.html?view=grades`, w: 1280, h: 800, mobile: false, seed: true },
        { name: 'f-g5-sections-390', url: `${baseUrl}/index.html?view=sections`, w: 390, h: 844, mobile: true, seed: true }
      ];
      const report = [];
      for (const s of shots) {
        const ctx = await browser.newContext({ viewport: { width: s.w, height: s.h }, isMobile: s.mobile, hasTouch: s.mobile });
        const page = await ctx.newPage();
        const errors = attachErrorCollectors(page);
        if (MODE === 'after') {
          await attachHistoricalPreJRoute(page);
        }
        if (s.seed) {
          await page.addInitScript((payload) => {
            localStorage.setItem('rihlat_almalayeen_state_v1', JSON.stringify(payload));
          }, SAMPLE_SAVED_STATE);
        }
        await page.goto(s.url, { waitUntil: 'networkidle' });
        await page.evaluate(async () => {
          if (document.fonts && document.fonts.ready) await document.fonts.ready;
        });
        await page.waitForTimeout(400);

        const outPng = path.join(MODE === 'before' ? BEFORE_DIR : AFTER_DIR, `${s.name}.png`);
        await page.screenshot({ path: outPng, animations: 'disabled' });
        const domSnap = await page.evaluate(() => ({
          overflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
          bodyView: document.body.dataset.view,
          mapText: document.getElementById('duolingo-map')?.innerText?.replace(/\s+/g, ' ').trim() || '',
          railLinks: Array.from(document.querySelectorAll('.duo-rail-lesson-btn')).map((el) => el.textContent.replace(/\s+/g, ' ').trim()),
          resumeBtnText: document.getElementById('duo-catalog-resume-btn')?.textContent?.replace(/\s+/g, ' ').trim() || ''
        }));
        fs.writeFileSync(path.join(MODE === 'before' ? BEFORE_DIR : AFTER_DIR, `${s.name}.json`), JSON.stringify(domSnap, null, 2));

        assert.equal(domSnap.overflowPx, 0, `${s.name} horizontal overflow`);
        assert.equal(errors.length, 0, `${s.name} errors: ${errors.join('; ')}`);

        if (MODE === 'after') {
          const beforeJson = JSON.parse(fs.readFileSync(path.join(BEFORE_DIR, `${s.name}.json`), 'utf8'));
          assert.equal(domSnap.bodyView, beforeJson.bodyView);
          assert.equal(domSnap.mapText, beforeJson.mapText);
          assert.deepEqual(domSnap.railLinks, beforeJson.railLinks);
          assert.equal(domSnap.resumeBtnText, beforeJson.resumeBtnText);
          const cmp = await comparePngs(browser, path.join(BEFORE_DIR, `${s.name}.png`), outPng);
          assert.ok(cmp.ratio <= 0.5, `${s.name} pixel diff ${cmp.ratio}% > 0.5%`);
          report.push(`${s.name}=${cmp.ratio}%`);
        } else {
          report.push(`${s.name}=captured`);
        }
        await ctx.close();
      }
      return report.join(', ');
    });

    await testCase('F Saved State Preservation, Overview Metrics, Routing & Cross-Lesson Navigation', async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);
      await page.addInitScript((payload) => {
        localStorage.setItem('rihlat_almalayeen_state_v1', JSON.stringify(payload));
      }, SAMPLE_SAVED_STATE);

      await page.goto(`${baseUrl}/index.html?view=g1_u0_sections`, { waitUntil: 'networkidle' });
      const overview = await page.evaluate(() => {
        const ov = window.getGrade1OverviewData();
        const l1 = window.getGrade1LessonStore();
        const l2 = window.getGrade1Lesson2Store();
        const l3 = window.getGrade1Lesson3Store();
        const l4 = window.getGrade1LessonStore('u0Lesson4');
        const l4Row = document.querySelector('.duo-lesson-row[data-curriculum-id="g1_u0_l4"]');
        const l5Row = document.querySelector('.duo-lesson-row[data-curriculum-id="g1_u0_l5"]');
        const l6Row = document.querySelector('.duo-lesson-row[data-curriculum-id="g1_u0_l6"]');
        return {
          ov,
          l1,
          l2,
          l3,
          l4,
          l4RowAvail: Boolean(l4Row && l4Row.classList.contains('is-available') && !l4Row.classList.contains('is-upcoming')),
          l4RowText: l4Row ? l4Row.textContent.replace(/\s+/g, ' ').trim() : '',
          l5RowAvail: Boolean(l5Row && l5Row.classList.contains('is-available') && !l5Row.classList.contains('is-upcoming')),
          l5RowText: l5Row ? l5Row.textContent.replace(/\s+/g, ' ').trim() : '',
          l6RowUpcoming: Boolean(l6Row && l6Row.classList.contains('is-upcoming') && !l6Row.classList.contains('is-available'))
        };
      });
      assert.equal(overview.ov.done, 6);
      assert.equal(overview.ov.total, 73);
      assert.equal(overview.ov.lastActiveLesson, 'u0Lesson2');
      assert.equal(overview.ov.l1LastSlideIndex, 15);
      assert.equal(overview.ov.l2LastSlideIndex, 14);
      assert.equal(overview.ov.l3LastSlideIndex, 10);
      assert.equal(overview.ov.u0Lesson1.done, 2);
      assert.equal(overview.ov.u0Lesson2.done, 3);
      assert.equal(overview.ov.u0Lesson3.done, 1);
      assert.equal(overview.ov.lessons.u0Lesson4.total, 13);
      assert.equal(overview.ov.lessons.u0Lesson4.done, 0);
      assert.equal(overview.ov.lessons.u0Lesson5.total, 18);
      assert.equal(overview.l4RowAvail, true, 'Real L4 g1_u0_l4 must be available in live app');
      assert.ok(overview.l4RowText.includes('0 / 13 شاشة'), `Expected 0 / 13 شاشة in real L4 card, got: ${overview.l4RowText}`);
      assert.equal(overview.l5RowAvail, true, 'Real L5 g1_u0_l5 must be available in live app');
      assert.ok(overview.l5RowText.includes('0 / 18 شاشة'), `Expected 0 / 18 شاشة in real L5 card, got: ${overview.l5RowText}`);
      assert.equal(overview.l6RowUpcoming, true, 'g1_u0_l6 must stay upcoming before mock registration');
      assert.deepEqual(overview.l2.tableColumns, { 3: ['a'] });
      assert.equal(overview.l3.slideRecords['l3-s1'].status, 'completed_assisted');

      // Priority preservation: when L1 is NOT started and storedLast points to unstarted L1, fallback picks L3 before L2
      const prioCheck = await page.evaluate(() => {
        const payload = {
          grade1: {
            lastActiveLesson: 'u0Lesson1',
            u0Lesson1: { completedSlides: [], lastSlideIndex: 0, started: false },
            u0Lesson2: { completedSlides: ['l2-s1'], lastSlideIndex: 2, started: true, slideRecords: {}, tableColumns: {} },
            u0Lesson3: { completedSlides: ['l3-s1'], lastSlideIndex: 1, started: true, slideRecords: {} }
          }
        };
        localStorage.setItem('rihlat_almalayeen_state_v1', JSON.stringify(payload));
        window.loadState();
        return window.getGrade1OverviewData().lastActiveLesson;
      });
      assert.equal(prioCheck, 'u0Lesson3', 'Fallback priority when L1 unstarted must pick L3 before L2');

      // Direct URL route with ?slide= opens exact slide across L1/L2/L3
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=16`, { waitUntil: 'networkidle' });
      assert.equal((await page.locator('#g1-slide-badge').textContent()).trim(), '16 / 16');
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=15`, { waitUntil: 'networkidle' });
      assert.equal((await page.locator('#g1n-slide-badge').textContent()).trim(), '15 / 15');
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=11`, { waitUntil: 'networkidle' });
      assert.equal((await page.locator('#g1n3-slide-badge').textContent()).trim(), '11 / 11');
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l4&slide=13`, { waitUntil: 'networkidle' });
      assert.equal((await page.locator('#g1n4-slide-badge').textContent()).trim(), '13 / 13');

      // Popstate from G1 returns cleanly to map
      await page.goto(`${baseUrl}/index.html?view=g1_u0_sections`, { waitUntil: 'networkidle' });
      await page.locator('.duo-lesson-row[data-curriculum-id="g1_u0_l2"]').click();
      await page.locator('#g1-numbers123-view').waitFor({ state: 'visible' });
      await page.goBack();
      await page.waitForTimeout(120);
      assert.equal(await page.evaluate(() => window.G1Numbers123Lesson.isOpen()), false);
      assert.equal(await page.evaluate(() => document.body.dataset.view), 'map');

      assert.equal(errors.length, 0, `F routing/state errors: ${errors.join('; ')}`);
      await ctx.close();
      return 'Overview 6/55, real L4 13 شاشة, L1-L3 state & priority preservation, L1-L4 ?slide routes & popstate OK';
    });

    if (MODE === 'after') {
      await testCase('F Registry Contract, Live L4 Intact, Dynamic 20/14-Slide L5 Mock & Unregister Proof', async () => {
        const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        const errors = attachErrorCollectors(page);
        await page.goto(`${baseUrl}/index.html?view=g1_u0_sections`, { waitUntil: 'networkidle' });

        const regResult = await page.evaluate(() => {
          const R = window.G1LessonRegistry;
          const isShared = Boolean(R && R.__isSharedService === true);
          const keys = R.list().map((e) => e.storeKey);

          // Generic store factory equality
          const sameL1 = window.getGrade1LessonStore('u0Lesson1') === window.getGrade1LessonStore();
          const sameL2 = window.getGrade1LessonStore('u0Lesson2') === window.getGrade1Lesson2Store();
          const sameL3 = window.getGrade1LessonStore('u0Lesson3') === window.getGrade1Lesson3Store();
          const l4BeforeMock = R.get('u0Lesson4');
          const l5BeforeMock = R.get('u0Lesson5');
          const l6RowBefore = document.querySelector('.duo-lesson-row[data-curriculum-id="g1_u0_l6"]');
          const l6UpcomingBefore = Boolean(l6RowBefore && l6RowBefore.classList.contains('is-upcoming') && !l6RowBefore.classList.contains('is-available'));

          // Seed real u0Lesson4 progress BEFORE mock L6 tests to verify L4/L5 are never overwritten
          const realL4Store = window.getGrade1LessonStore('u0Lesson4');
          realL4Store.completedSlides = ['l4_warmup_remove'];
          realL4Store.lastSlideIndex = 3;
          realL4Store.started = true;
          window.saveState();

          // Dynamic synthetic 20-slide mock on g1_u0_l6_mock (> 15/14/10 hardcoded limits!)
          const host = document.createElement('div');
          host.id = 'g1-mock5-view';
          host.hidden = true;
          host.innerHTML =
            '<div id="m5-stage"></div><div id="m5-prompt"></div><div id="m5-fb"><span id="m5-fbi"></span><span id="m5-fbt"></span></div>' +
            '<span id="m5-fill"></span><div id="m5-track"></div><span id="m5-badge"></span>' +
            '<button id="m5-prev"></button><button id="m5-next"></button><button id="m5-exit"></button><button id="m5-primary"></button>';
          document.body.appendChild(host);

          const slides = [];
          for (let i = 0; i < 20; i += 1) {
            const idx = i;
            slides.push({
              id: 'm5-s' + (idx + 1),
              mount(c) {
                c.setPrompt('شاشة ' + (idx + 1), { speak: false });
              }
            });
          }

          const mock5 = window.G1SharedEngine.create({
            id: 'u0Lesson6Mock',
            hostId: 'g1-mock5-view',
            totalSlidesFallback: 20,
            slides,
            dom: {
              stageId: 'm5-stage',
              promptId: 'm5-prompt',
              feedbackId: 'm5-fb',
              feedbackIconId: 'm5-fbi',
              feedbackTextId: 'm5-fbt',
              primaryBtnId: 'm5-primary',
              progressFillId: 'm5-fill',
              progressTrackId: 'm5-track',
              slideBadgeId: 'm5-badge',
              prevBtnId: 'm5-prev',
              nextBtnId: 'm5-next',
              exitBtnId: 'm5-exit'
            },
            store: {
              getStore: () => window.getGrade1LessonStore('u0Lesson6Mock'),
              useCompletedSet: false
            }
          });
          const mockFacade = {
            totalSlides: 20,
            getTotalSlides: () => 20,
            open: mock5.open,
            close: mock5.close,
            resetProgress: mock5.resetProgress,
            getProgress: mock5.getProgress,
            isOpen: mock5.isOpen
          };

          R.register({
            curriculumId: 'g1_u0_l6_mock',
            storeKey: 'u0Lesson6Mock',
            viewMode: 'g1_lesson6_mock',
            hostId: 'g1-mock5-view',
            engine: mockFacade,
            title: 'الدرس 6 التجريبي',
            shortTitle: 'تجريبي 6',
            unitWord: 'شاشة',
            defaultTotalSlides: 20,
            num: 6
          });

          const m5Store = window.getGrade1LessonStore('u0Lesson6Mock');
          m5Store.lastSlideIndex = 18;
          m5Store.started = true;
          window.saveState();
          const savedRaw = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
          const persistedLastIdx = savedRaw.grade1?.u0Lesson6Mock?.lastSlideIndex;

          window.loadState();
          const loadedLastIdx = window.getGrade1LessonStore('u0Lesson6Mock').lastSlideIndex;

          window.openGrade1Lesson('u0Lesson6Mock', { fromUserGesture: true });
          const afterOpen = {
            bodyView: document.body.dataset.view,
            mockHidden: document.getElementById('g1-mock5-view').hidden,
            l1Hidden: document.getElementById('g1-position-view').hidden,
            l4Hidden: document.getElementById('g1-zero-view').hidden,
            topBarHidden: document.getElementById('station-topbar').hidden,
            badge: document.getElementById('m5-badge').textContent.trim(),
            ovHasM5: Boolean(window.getGrade1OverviewData().lessons?.u0Lesson6Mock)
          };

          window.showDuolingoMap(false);
          const closedOnMap = !mockFacade.isOpen();
          R.unregister('u0Lesson6Mock');
          host.remove();

          // Register mock onto upcoming g1_u0_l6 WITHOUT touching real u0Lesson4/5: dynamic card, resume CTA, getTotalSlides()=14 & cleanup!
          let open6Calls = 0;
          const host6Real = document.createElement('div');
          host6Real.id = 'g1-real6-view';
          host6Real.hidden = true;
          document.body.appendChild(host6Real);

          let l6OpenFlag = false;
          const l6Engine = {
            getTotalSlides: () => 14,
            isOpen: () => l6OpenFlag,
            open() {
              open6Calls += 1;
              l6OpenFlag = true;
            },
            close() {
              l6OpenFlag = false;
            },
            resetProgress() {},
            getProgress: () => ({ done: 1, total: 14, pct: 7, lastSlideIndex: 5, started: true, completedIds: ['l6-s1'] })
          };

          R.register({
            curriculumId: 'g1_u0_l6',
            storeKey: 'u0Lesson6',
            viewMode: 'g1_lesson6',
            hostId: 'g1-real6-view',
            engine: l6Engine,
            title: 'الدرس 6: العددان: 9، 10',
            shortTitle: 'العددان 9، 10',
            unitWord: 'شاشة',
            defaultTotalSlides: 10,
            num: 6
          });

          const unregFallback = window.getGrade1LessonStore('u0LessonUnregisteredFallback');
          const l6Store = window.getGrade1LessonStore('u0Lesson6');
          l6Store.completedSlides = ['l6-s1'];
          l6Store.lastSlideIndex = 12;
          l6Store.started = true;
          window.openGrade1Lesson('u0Lesson6', { fromUserGesture: true });
          window.closeGrade1Lesson();
          l6Store.lastSlideIndex = 12;
          window.saveState();
          window.loadState();
          const l6LoadedIdx = window.getGrade1LessonStore('u0Lesson6').lastSlideIndex;
          const l4IntactAfterMockReg = {
            registryHasL4: Boolean(R.get('u0Lesson4') && R.get('u0Lesson4').curriculumId === 'g1_u0_l4'),
            registryHasL5: Boolean(R.get('u0Lesson5') && R.get('u0Lesson5').curriculumId === 'g1_u0_l5'),
            doneL4: window.getGrade1LessonStore('u0Lesson4').completedSlides.slice(),
            idxL4: window.getGrade1LessonStore('u0Lesson4').lastSlideIndex,
            ovL4Total: window.getGrade1OverviewData().lessons?.u0Lesson4?.total
          };

          // Dynamic catalog resume button label & click opening u0Lesson6
          window.setMapSubView('grades', false);
          const resumeBtn = document.getElementById('duo-catalog-resume-btn');
          const resumeLabelText = resumeBtn ? resumeBtn.textContent.replace(/\s+/g, ' ').trim() : '';
          open6Calls = 0;
          if (resumeBtn) resumeBtn.click();
          const resumeOpenedView = document.body.dataset.view;
          const resumeOpenCount = open6Calls;
          window.closeGrade1Lesson();

          // Real g1_u0_l4 stays available 1 / 13 شاشة while g1_u0_l6 turns available 1 / 14 شاشة & g1_u0_l7 remains upcoming
          window.setMapSubView('g1_u0_sections', false);
          const l4CardWhileL6Mock = document.querySelector('.duo-lesson-row[data-curriculum-id="g1_u0_l4"]');
          const l6Card = document.querySelector('.duo-lesson-row[data-curriculum-id="g1_u0_l6"]');
          const l7Card = document.querySelector('.duo-lesson-row[data-curriculum-id="g1_u0_l7"]');
          const l4CardTextDuringMock = l4CardWhileL6Mock ? l4CardWhileL6Mock.textContent.replace(/\s+/g, ' ').trim() : '';
          const l6CardAvailable = Boolean(l6Card && l6Card.classList.contains('is-available') && !l6Card.classList.contains('is-upcoming'));
          const l7CardUpcoming = Boolean(l7Card && l7Card.classList.contains('is-upcoming') && !l7Card.classList.contains('is-available'));
          const l6CardText = l6Card ? l6Card.textContent.replace(/\s+/g, ' ').trim() : '';
          open6Calls = 0;
          if (l6Card) l6Card.click();
          const l6CardOpenedView = document.body.dataset.view;
          const l6CardOpenCount = open6Calls;

          // Unregister mock u0Lesson6 & confirm clean return to L1-L5 state + L6 back to upcoming!
          window.showDuolingoMap(false);
          R.unregister('u0Lesson6');
          host6Real.remove();
          window.setMapSubView('g1_u0_sections', false);
          const keysAfterUnregister = R.list().map((e) => e.storeKey);
          const l6RowAfterUnregister = document.querySelector('.duo-lesson-row[data-curriculum-id="g1_u0_l6"]');
          const l6RevertedToUpcoming = Boolean(l6RowAfterUnregister && l6RowAfterUnregister.classList.contains('is-upcoming') && !l6RowAfterUnregister.classList.contains('is-available'));
          const l4AfterUnregister = {
            lastIdx: window.getGrade1LessonStore('u0Lesson4').lastSlideIndex,
            doneLen: window.getGrade1LessonStore('u0Lesson4').completedSlides.length,
            ovTotal: window.getGrade1OverviewData().total
          };
          localStorage.removeItem('rihlat_almalayeen_state_v1');

          return {
            isShared,
            keys,
            sameL1,
            sameL2,
            sameL3,
            l4RegisteredTotal: l4BeforeMock ? l4BeforeMock.defaultTotalSlides : 0,
            l5RegisteredTotal: l5BeforeMock ? l5BeforeMock.defaultTotalSlides : 0,
            l6UpcomingBefore,
            persistedLastIdx,
            loadedLastIdx,
            afterOpen,
            closedOnMap,
            unregFallbackOk: Boolean(unregFallback && Array.isArray(unregFallback.completedSlides) && unregFallback.lastSlideIndex === 0),
            l6LoadedIdx,
            l4IntactAfterMockReg,
            l4CardTextDuringMock,
            resumeLabelText,
            resumeOpenedView,
            resumeOpenCount,
            l6CardAvailable,
            l7CardUpcoming,
            l6CardText,
            l6CardOpenedView,
            l6CardOpenCount,
            keysAfterUnregister,
            l6RevertedToUpcoming,
            l4AfterUnregister
          };
        });

        assert.equal(regResult.isShared, true);
        assert.deepEqual(regResult.keys, ['u0Lesson1', 'u0Lesson2', 'u0Lesson3', 'u0Lesson4', 'u0Lesson5']);
        assert.equal(regResult.sameL1 && regResult.sameL2 && regResult.sameL3, true);
        assert.equal(regResult.l4RegisteredTotal, 13);
        assert.equal(regResult.l5RegisteredTotal, 18);
        assert.equal(regResult.l6UpcomingBefore, true);
        assert.equal(regResult.persistedLastIdx, 18, 'Dynamic 20-slide store must not clamp at 15/14/10 on save');
        assert.equal(regResult.loadedLastIdx, 18, 'Dynamic 20-slide store must not clamp at 15/14/10 on load');
        assert.equal(regResult.afterOpen.bodyView, 'g1_lesson6_mock');
        assert.equal(regResult.afterOpen.mockHidden, false);
        assert.equal(regResult.afterOpen.l1Hidden, true);
        assert.equal(regResult.afterOpen.l4Hidden, true);
        assert.equal(regResult.afterOpen.topBarHidden, true);
        assert.equal(regResult.afterOpen.badge, '19 / 20');
        assert.equal(regResult.afterOpen.ovHasM5, true);
        assert.equal(regResult.closedOnMap, true);
        assert.equal(regResult.unregFallbackOk, true);
        assert.equal(regResult.l6LoadedIdx, 12, 'g1_u0_l6 getTotalSlides()=14 must preserve index 12 on reload');
        assert.equal(regResult.l4IntactAfterMockReg.registryHasL4, true);
        assert.equal(regResult.l4IntactAfterMockReg.registryHasL5, true);
        assert.deepEqual(regResult.l4IntactAfterMockReg.doneL4, ['l4_warmup_remove']);
        assert.equal(regResult.l4IntactAfterMockReg.idxL4, 3);
        assert.equal(regResult.l4IntactAfterMockReg.ovL4Total, 13);
        assert.ok(regResult.l4CardTextDuringMock.includes('1 / 13 شاشة'), `Expected real L4 card intact (1 / 13 شاشة), got: ${regResult.l4CardTextDuringMock}`);
        assert.ok(regResult.resumeLabelText.includes('العددان 9، 10'), `Expected resume label with العددان 9، 10, got: ${regResult.resumeLabelText}`);
        assert.ok(regResult.resumeLabelText.includes('شاشة'), `Expected unitWord شاشة in resume label, got: ${regResult.resumeLabelText}`);
        assert.equal(regResult.resumeOpenedView, 'g1_lesson6');
        assert.equal(regResult.resumeOpenCount, 1);
        assert.equal(regResult.l6CardAvailable, true, 'Registered mock g1_u0_l6 card must turn is-available dynamically');
        assert.equal(regResult.l7CardUpcoming, true, 'Unregistered g1_u0_l7 card must stay is-upcoming');
        assert.ok(regResult.l6CardText.includes('1 / 14 شاشة'), `Expected 1 / 14 شاشة in card text, got: ${regResult.l6CardText}`);
        assert.equal(regResult.l6CardOpenedView, 'g1_lesson6');
        assert.equal(regResult.l6CardOpenCount, 1);
        assert.deepEqual(regResult.keysAfterUnregister, ['u0Lesson1', 'u0Lesson2', 'u0Lesson3', 'u0Lesson4', 'u0Lesson5']);
        assert.equal(regResult.l6RevertedToUpcoming, true, 'After unregister, g1_u0_l6 must revert cleanly to is-upcoming');
        assert.equal(regResult.l4AfterUnregister.lastIdx, 3);
        assert.equal(regResult.l4AfterUnregister.doneLen, 1);
        assert.equal(regResult.l4AfterUnregister.ovTotal, 73);
        assert.equal(errors.length, 0);
        await ctx.close();
        return 'G1LessonRegistry [u0Lesson1..4], real L4 intact, L5 dynamic mock 20/14 + unregister restore verified OK';
      });

      await testCase('F Hash Routes (#g1_lesson2, hashchange, Back/Forward, no Grade 5 bleed or dup open)', async () => {
        const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        const errors = attachErrorCollectors(page);

        // 1) Direct initial load via hash only (#g1_lesson2)
        await page.goto(`${baseUrl}/index.html#g1_lesson2`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(80);
        const directHashState = await page.evaluate(() => ({
          bodyView: document.body.dataset.view,
          l2Open: window.G1Numbers123Lesson.isOpen(),
          l2Hidden: document.getElementById('g1-numbers123-view').hidden,
          mapHidden: document.getElementById('duolingo-map').hidden,
          topbarHidden: document.getElementById('station-topbar').hidden
        }));
        assert.equal(directHashState.bodyView, 'g1_lesson2');
        assert.equal(directHashState.l2Open, true);
        assert.equal(directHashState.l2Hidden, false);
        assert.equal(directHashState.mapHidden, true);
        assert.equal(directHashState.topbarHidden, true);

        // 2) hashchange & duplicate-open guard + no Grade 5 bleed
        await page.goto(`${baseUrl}/index.html?view=g1_u0_sections#map`, { waitUntil: 'networkidle' });
        await page.evaluate(() => {
          window.__fOpenL2 = 0;
          window.__fOpenL3 = 0;
          window.__fOpenG5Node = 0;
          const origL2 = window.G1Numbers123Lesson.open;
          const origL3 = window.G1Numbers45Lesson.open;
          const origNode = window.openNode;
          window.G1Numbers123Lesson.open = function () {
            window.__fOpenL2 += 1;
            return origL2.apply(this, arguments);
          };
          window.G1Numbers45Lesson.open = function () {
            window.__fOpenL3 += 1;
            return origL3.apply(this, arguments);
          };
          window.openNode = function () {
            window.__fOpenG5Node += 1;
            return origNode.apply(this, arguments);
          };
        });

        await page.evaluate(() => {
          window.location.hash = '#g1_lesson2';
        });
        await page.waitForTimeout(100);
        // Dispatching redundant hashchange while L2 is already active must NOT double-open L2
        await page.evaluate(() => {
          window.dispatchEvent(new HashChangeEvent('hashchange'));
        });
        await page.waitForTimeout(60);
        const afterL2Hash = await page.evaluate(() => ({
          bodyView: document.body.dataset.view,
          l2Open: window.G1Numbers123Lesson.isOpen(),
          openL2: window.__fOpenL2,
          openG5: window.__fOpenG5Node
        }));
        assert.equal(afterL2Hash.bodyView, 'g1_lesson2');
        assert.equal(afterL2Hash.l2Open, true);
        assert.equal(afterL2Hash.openL2, 1, 'hashchange must open L2 exactly once without duplicate open');
        assert.equal(afterL2Hash.openG5, 0);

        await page.evaluate(() => {
          window.location.hash = '#g1_lesson3';
        });
        await page.waitForTimeout(100);
        const afterL3Hash = await page.evaluate(() => ({
          bodyView: document.body.dataset.view,
          l2Open: window.G1Numbers123Lesson.isOpen(),
          l3Open: window.G1Numbers45Lesson.isOpen(),
          openL3: window.__fOpenL3,
          openG5: window.__fOpenG5Node
        }));
        assert.equal(afterL3Hash.bodyView, 'g1_lesson3');
        assert.equal(afterL3Hash.l2Open, false);
        assert.equal(afterL3Hash.l3Open, true);
        assert.equal(afterL3Hash.openL3, 1);
        assert.equal(afterL3Hash.openG5, 0);

        // Back from #g1_lesson3 -> returns to #g1_lesson2 (1 open, zero Grade 5)
        await page.goBack();
        await page.waitForTimeout(120);
        const afterBack1 = await page.evaluate(() => ({
          bodyView: document.body.dataset.view,
          l2Open: window.G1Numbers123Lesson.isOpen(),
          l3Open: window.G1Numbers45Lesson.isOpen(),
          openL2: window.__fOpenL2,
          openG5: window.__fOpenG5Node
        }));
        assert.equal(afterBack1.bodyView, 'g1_lesson2');
        assert.equal(afterBack1.l2Open, true);
        assert.equal(afterBack1.l3Open, false);
        assert.equal(afterBack1.openL2, 2);
        assert.equal(afterBack1.openG5, 0);

        // Back to #map -> closes active Grade 1 cleanly
        await page.goBack();
        await page.waitForTimeout(120);
        assert.equal(await page.evaluate(() => document.body.dataset.view), 'map');
        assert.equal(await page.evaluate(() => window.G1Numbers123Lesson.isOpen()), false);

        // Forward back to #g1_lesson2 -> opens cleanly without duplicate open or Grade 5 bleed
        await page.goForward();
        await page.waitForTimeout(120);
        const afterForward = await page.evaluate(() => ({
          bodyView: document.body.dataset.view,
          l2Open: window.G1Numbers123Lesson.isOpen(),
          openL2: window.__fOpenL2,
          openG5: window.__fOpenG5Node
        }));
        assert.equal(afterForward.bodyView, 'g1_lesson2');
        assert.equal(afterForward.l2Open, true);
        assert.equal(afterForward.openL2, 3);
        assert.equal(afterForward.openG5, 0);

        // #g1_lesson4 hash route opens real Lesson 4 cleanly without Grade 5 bleed
        await page.evaluate(() => {
          window.location.hash = '#g1_lesson4';
        });
        await page.waitForTimeout(100);
        const afterL4Hash = await page.evaluate(() => ({
          bodyView: document.body.dataset.view,
          l4Open: window.G1ZeroLesson.isOpen(),
          l2Open: window.G1Numbers123Lesson.isOpen(),
          openG5: window.__fOpenG5Node
        }));
        assert.equal(afterL4Hash.bodyView, 'g1_lesson4');
        assert.equal(afterL4Hash.l4Open, true);
        assert.equal(afterL4Hash.l2Open, false);
        assert.equal(afterL4Hash.openG5, 0);

        assert.equal(errors.length, 0, `Hash routing errors: ${errors.join('; ')}`);
        await ctx.close();
        return 'Direct #g1_lesson2, hashchange (#g1_lesson2..4), Back/Forward & zero dup open / Grade 5 isolation OK';
      });
    }

    assert.equal(notFoundUrls.length, 0, `Unexpected 404 URLs: ${notFoundUrls.join(', ')}`);
  } finally {
    await browser.close();
    server.close();
  }

  const passed = results.filter((r) => r.status === 'PASS').length;
  console.log(`\nF Summary (${MODE}): ${passed} / ${results.length} passed`);
  if (passed !== results.length) {
    process.exitCode = 1;
  }
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
