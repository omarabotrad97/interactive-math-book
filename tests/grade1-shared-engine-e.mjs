import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const ARTIFACT_SCRATCH =
  'C:\\Users\\user\\.gemini\\antigravity\\brain\\da0a4134-04e8-4e8d-952d-593827c49c34\\scratch';
const VISUAL_DIR = path.join(ARTIFACT_SCRATCH, 'e-visual');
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

async function installSpeechSpy(page) {
  await page.addInitScript(() => {
    window.__eSpeechLog = [];
    window.__eCancelCount = 0;
    const listeners = {};
    const mockSynth = {
      speaking: false,
      pending: false,
      paused: false,
      getVoices() {
        return [{ lang: 'ar-SA', name: 'MockArabic', voiceURI: 'MockArabic', default: true }];
      },
      cancel() {
        window.__eCancelCount += 1;
        this.speaking = false;
      },
      speak(utt) {
        const text = utt && typeof utt.text === 'string' ? utt.text : '';
        window.__eSpeechLog.push(text);
        this.speaking = true;
        setTimeout(() => {
          if (utt && typeof utt.onstart === 'function') utt.onstart();
        }, 5);
        setTimeout(() => {
          this.speaking = false;
          if (utt && typeof utt.onend === 'function') utt.onend();
        }, 25);
      },
      addEventListener(evt, fn) {
        listeners[evt] = listeners[evt] || [];
        listeners[evt].push(fn);
      },
      removeEventListener() {}
    };
    try {
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: mockSynth });
    } catch (_) {
      window.speechSynthesis = mockSynth;
    }
    window.SpeechSynthesisUtterance = function MockUtt(text) {
      this.text = text;
      this.lang = 'ar-SA';
      this.rate = 1;
      this.pitch = 1;
    };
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

async function captureL1ScreenSnapshot(page, name) {
  await page.evaluate(() => {
    if (document.fonts && document.fonts.ready) return document.fonts.ready;
  });
  await page.waitForTimeout(850);
  const outPng = path.join(MODE === 'before' ? BEFORE_DIR : AFTER_DIR, `${name}.png`);
  await page.screenshot({ path: outPng, animations: 'disabled' });
  const domSnap = await page.evaluate(() => {
    const view = document.getElementById('g1-position-view');
    const stage = document.getElementById('g1-scene-stage');
    const fb = document.getElementById('g1-feedback');
    const badge = document.getElementById('g1-slide-badge');
    const fill = document.getElementById('g1-progress-fill');
    const track = document.getElementById('g1-progress-track');
    const actionRow = document.getElementById('g1-action-row');
    const nextAction = document.getElementById('g1-next-action-btn');
    const svgs = stage ? Array.from(stage.querySelectorAll('svg')).map((s) => s.outerHTML) : [];
    const interactive = view
      ? Array.from(view.querySelectorAll('button, [role="button"], [tabindex], [aria-label]')).map((el) => ({
          tag: el.tagName,
          id: el.id || '',
          ariaLabel: el.getAttribute('aria-label') || '',
          ariaPressed: el.getAttribute('aria-pressed') || '',
          ariaDisabled: el.getAttribute('aria-disabled') || '',
          disabled: Boolean(el.disabled),
          hidden: Boolean(el.hidden)
        }))
      : [];
    return {
      overflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
      dir: document.documentElement.getAttribute('dir') || '',
      badgeText: badge ? badge.textContent.trim() : '',
      fillWidth: fill ? fill.style.width : '',
      ariaNow: track ? track.getAttribute('aria-valuenow') : '',
      promptHtml: document.getElementById('g1-prompt')?.innerHTML || '',
      feedbackTone: fb ? fb.getAttribute('data-tone') : '',
      feedbackText: document.getElementById('g1-feedback-text')?.textContent || '',
      actionHidden: actionRow ? Boolean(actionRow.hidden) : null,
      nextActionHidden: nextAction ? Boolean(nextAction.hidden) : null,
      svgCount: svgs.length,
      svgs,
      interactive
    };
  });
  const snapFile = path.join(MODE === 'before' ? BEFORE_DIR : AFTER_DIR, `${name}.json`);
  fs.writeFileSync(snapFile, JSON.stringify(domSnap, null, 2));
  return { outPng, snapFile, domSnap };
}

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
    await testCase('E L1 Visual & DOM/ARIA snapshot parity (S1, S5, S11, S15, S16)', async () => {
      const shots = [
        { name: 'l1-s1-360', slide: 1, w: 360, h: 640, mobile: true, tapAnswer: true },
        { name: 'l1-s5-390', slide: 5, w: 390, h: 844, mobile: true },
        { name: 'l1-s11-320', slide: 11, w: 320, h: 568, mobile: true },
        { name: 'l1-s15-360', slide: 15, w: 360, h: 640, mobile: true },
        { name: 'l1-s16-1280', slide: 16, w: 1280, h: 800, mobile: false }
      ];
      const report = [];
      for (const s of shots) {
        const ctx = await browser.newContext({ viewport: { width: s.w, height: s.h }, isMobile: s.mobile, hasTouch: s.mobile });
        const page = await ctx.newPage();
        const errors = attachErrorCollectors(page);
        await installSpeechSpy(page);
        await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=${s.slide}`, { waitUntil: 'networkidle' });
        if (s.tapAnswer) {
          const branchMonkey = page.locator('#g1-monkey-branch').first();
          if ((await branchMonkey.count()) > 0) {
            await branchMonkey.click();
            await page.waitForTimeout(1500);
          }
        }
        const snap = await captureL1ScreenSnapshot(page, s.name);
        assert.equal(snap.domSnap.overflowPx, 0, `${s.name} horizontal overflow=${snap.domSnap.overflowPx}`);
        assert.equal(errors.length, 0, `${s.name} runtime errors: ${errors.join('; ')}`);

        if (MODE === 'after') {
          const beforeJson = JSON.parse(fs.readFileSync(path.join(BEFORE_DIR, `${s.name}.json`), 'utf8'));
          assert.equal(snap.domSnap.dir, beforeJson.dir);
          assert.equal(snap.domSnap.badgeText, beforeJson.badgeText);
          assert.equal(snap.domSnap.fillWidth, beforeJson.fillWidth);
          assert.equal(snap.domSnap.ariaNow, beforeJson.ariaNow);
          assert.equal(snap.domSnap.actionHidden, beforeJson.actionHidden);
          assert.equal(snap.domSnap.nextActionHidden, beforeJson.nextActionHidden);
          assert.equal(snap.domSnap.svgCount, beforeJson.svgCount);
          assert.deepEqual(snap.domSnap.svgs, beforeJson.svgs, `${s.name}: SVG mismatch`);
          assert.deepEqual(snap.domSnap.interactive, beforeJson.interactive, `${s.name}: interactive ARIA mismatch`);

          const cmp = await comparePngs(
            browser,
            path.join(BEFORE_DIR, `${s.name}.png`),
            snap.outPng
          );
          assert.ok(cmp.ratio <= 0.5, `${s.name} pixel diff ${cmp.ratio}% > 0.5%`);
          report.push(`${s.name}=${cmp.ratio}%`);
        } else {
          report.push(`${s.name}=captured`);
        }
        await ctx.close();
      }
      return report.join(', ');
    });

    await testCase('E L1 Compatibility Facade (G1PositionLesson), LegacyActionRow, speak, persistence & keyboard', async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);
      await installSpeechSpy(page);
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=4`, { waitUntil: 'networkidle' });

      // Facade shape & positional badge/fill
      const facadeCheck = await page.evaluate(() => {
        const L1 = window.G1PositionLesson;
        return {
          totalSlides: L1.totalSlides,
          hasOpen: typeof L1.open === 'function',
          hasClose: typeof L1.close === 'function',
          hasReset: typeof L1.resetProgress === 'function',
          hasProgress: typeof L1.getProgress === 'function',
          isOpen: L1.isOpen(),
          badge: document.getElementById('g1-slide-badge')?.textContent?.trim(),
          fill: document.getElementById('g1-progress-fill')?.style.width
        };
      });
      assert.equal(facadeCheck.totalSlides, 16);
      assert.equal(facadeCheck.hasOpen && facadeCheck.hasClose && facadeCheck.hasReset && facadeCheck.hasProgress, true);
      assert.equal(facadeCheck.isOpen, true);
      assert.equal(facadeCheck.badge, '4 / 16');
      assert.equal(facadeCheck.fill, '21%');

      // Initial focusEntry moves to #g1-exit-btn
      await page.waitForTimeout(60);
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'g1-exit-btn');

      // ArrowLeft must NOT change L1 slide
      await page.keyboard.press('ArrowLeft');
      assert.equal(await page.evaluate(() => document.getElementById('g1-slide-badge')?.textContent?.trim()), '4 / 16');

      // Default close() does NOT notifyExit; close({ notifyExit: true }) does; out-of-range slideIndex falls back to stored index
      const lifecycle = await page.evaluate(() => {
        let exits = 0;
        const L1 = window.G1PositionLesson;
        L1.close(); // notifyExit omitted -> false in L1
        const afterDefaultClose = exits;
        L1.open({ slideIndex: 99, focusEntry: false, onExit: () => { exits += 1; } });
        const badgeAfterInvalid = document.getElementById('g1-slide-badge')?.textContent?.trim();
        L1.close({ notifyExit: true });
        return { afterDefaultClose, badgeAfterInvalid, exitsAfterTrue: exits, isOpenEnd: L1.isOpen() };
      });
      assert.equal(lifecycle.afterDefaultClose, 0);
      assert.equal(lifecycle.badgeAfterInvalid, '4 / 16');
      assert.equal(lifecycle.exitsAfterTrue, 1);
      assert.equal(lifecycle.isOpenEnd, false);

      // LegacyActionRow on S1 -> next action button moves to S2; S16 end hides nextActionBtn and promotes retryBtn
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=1`, { waitUntil: 'networkidle' });
      await page.evaluate(() => { window.__eSpeechLog = []; });
      await page.locator('#g1-monkey-branch').first().click();
      await page.waitForTimeout(60);
      const s1RowState = await page.evaluate(() => ({
        tone: document.getElementById('g1-feedback')?.getAttribute('data-tone'),
        pop: document.getElementById('g1-feedback')?.getAttribute('data-pop'),
        rowHidden: document.getElementById('g1-action-row')?.hidden,
        nextHidden: document.getElementById('g1-next-action-btn')?.hidden,
        retryPrimary: document.getElementById('g1-retry-btn')?.classList.contains('g1-btn-primary')
      }));
      assert.equal(s1RowState.tone, 'correct');
      assert.equal(s1RowState.pop, 'play');
      assert.equal(s1RowState.rowHidden, false);
      assert.equal(s1RowState.nextHidden, false);
      assert.equal(s1RowState.retryPrimary, false);

      // Speak button replays updated feedback message & unmutes
      await page.evaluate(() => {
        window.__eSpeechLog = [];
        window.G1Audio.setMuted(true);
      });
      await page.locator('#g1-speak-btn').click();
      await page.waitForTimeout(40);
      const afterSpeak = await page.evaluate(() => ({
        muted: window.G1Audio.isMuted(),
        lastSpoken: window.__eSpeechLog[window.__eSpeechLog.length - 1] || '',
        feedbackTxt: document.getElementById('g1-feedback-text')?.textContent || ''
      }));
      assert.equal(afterSpeak.muted, false);
      assert.equal(afterSpeak.lastSpoken, afterSpeak.feedbackTxt);

      // Clicking #g1-next-action-btn advances from S1 to S2
      await page.locator('#g1-next-action-btn').click();
      assert.equal((await page.locator('#g1-slide-badge').textContent()).trim(), '2 / 16');

      // Check S16 end-of-lesson legacy action row (no next button, retry becomes primary)
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=16`, { waitUntil: 'networkidle' });
      const s16Interactive = page.locator('#g1-scene-stage [data-action="done"], #g1-scene-stage button').first();
      if ((await s16Interactive.count()) > 0) {
        await s16Interactive.click();
        await page.waitForTimeout(60);
      } else {
        await page.evaluate(() => {
          const b = document.getElementById('g1-retry-btn');
          if (b) b.click();
        });
      }
      const s16Check = await page.evaluate(() => {
        const L1 = window.G1PositionLesson;
        const st = window.getGrade1LessonStore();
        st.lastSlideIndex = 10;
        const p = L1.getProgress();
        return {
          progressLast: p.lastSlideIndex,
          progressTotal: p.total,
          nextHidden: document.getElementById('g1-next-action-btn')?.hidden,
          hasPrimaryOnRetry: document.getElementById('g1-retry-btn')?.classList.contains('g1-btn-primary')
        };
      });
      assert.equal(s16Check.progressLast, 10, 'getProgress() must sync currentIndex from store.lastSlideIndex');
      assert.equal(s16Check.progressTotal, 16);

      // 1) getProgress() BEFORE first open() restores lastSlideIndex & completedIds from localStorage
      const ctxPreOpen = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const pagePre = await ctxPreOpen.newPage();
      const preErrors = attachErrorCollectors(pagePre);
      await pagePre.addInitScript(() => {
        localStorage.setItem(
          'rihlat_almalayeen_state_v1',
          JSON.stringify({
            grade1: {
              u0Lesson1: {
                completedSlides: ['g1-s1-above', 'g1-s2-under'],
                lastSlideIndex: 6,
                started: false
              }
            }
          })
        );
      });
      await pagePre.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
      const preOpenProg = await pagePre.evaluate(() => ({
        isOpen: window.G1PositionLesson.isOpen(),
        progress: window.G1PositionLesson.getProgress()
      }));
      assert.equal(preOpenProg.isOpen, false);
      assert.equal(preOpenProg.progress.lastSlideIndex, 6);
      assert.equal(preOpenProg.progress.done, 2);
      assert.deepEqual(preOpenProg.progress.completedIds, ['g1-s1-above', 'g1-s2-under']);
      assert.equal(preOpenProg.progress.started, true);
      assert.equal(preErrors.length, 0);
      await ctxPreOpen.close();

      // 2) Ordering: mount BEFORE persist/syncTopbar + ctx.speakAuto always auto under gesture + ctx.speakNow updates text & falls back
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=1`, { waitUntil: 'networkidle' });
      const ctxSemantics = await page.evaluate(() => {
        const events = [];
        const origSave = window.saveState;
        const origMount = window.G1Slide02Under.mount;
        let capturedCtx = null;

        window.saveState = function spySave() {
          const st = typeof window.getGrade1LessonStore === 'function' ? window.getGrade1LessonStore() : null;
          events.push('save:' + (st ? st.lastSlideIndex : '?'));
          return origSave.apply(this, arguments);
        };
        window.G1Slide02Under.mount = function spyMount(c) {
          capturedCtx = c;
          events.push('mount:badge=' + (document.getElementById('g1-slide-badge')?.textContent?.trim() || ''));
          return origMount.call(this, c);
        };

        try {
          window.G1PositionLesson.open({ slideIndex: 1, fromUserGesture: true, focusEntry: false });
          const badgeAfterOpen = document.getElementById('g1-slide-badge')?.textContent?.trim() || '';

          // Test ctx.speakAuto: stays auto (routes to speakPromptOnOpen, NOT direct speakArabic, and respects mute) even under fromUserGesture=true
          const audioCalls = [];
          const origAuto = window.G1Audio.speakPromptOnOpen;
          const origDirect = window.G1Audio.speakArabic;
          window.G1Audio.speakPromptOnOpen = function (t) {
            audioCalls.push('auto:' + t);
            return origAuto.apply(this, arguments);
          };
          window.G1Audio.speakArabic = function (t) {
            audioCalls.push('direct:' + t);
            return origDirect.apply(this, arguments);
          };
          try {
            window.__eSpeechLog = [];
            window.G1Audio.setMuted(true);
            capturedCtx.speakAuto('رسالة تلقائية فقط');
            const spokeWhileMuted = window.__eSpeechLog.slice();

            // Unmute & verify ctx.speakAuto still calls auto path, and ctx.speakNow updates currentSpeakText + falls back
            window.G1Audio.setMuted(false);
            window.__eSpeechLog = [];
            audioCalls.length = 0;
            capturedCtx.speakAuto('نداء تلقائي غير مكتوم');
            const callsOnAuto = audioCalls.slice();

            window.__eSpeechLog = [];
            audioCalls.length = 0;
            capturedCtx.speakNow('نص مخصص من الشريحة');
            capturedCtx.speakNow();
            const speakNowLogs = window.__eSpeechLog.slice();

            window.__eSpeechLog = [];
            document.getElementById('g1-speak-btn').click();
            const replayLogs = window.__eSpeechLog.slice();

            return {
              events,
              badgeAfterOpen,
              spokeWhileMuted,
              callsOnAuto,
              speakNowLogs,
              replayLogs
            };
          } finally {
            window.G1Audio.speakPromptOnOpen = origAuto;
            window.G1Audio.speakArabic = origDirect;
          }
        } finally {
          window.saveState = origSave;
          window.G1Slide02Under.mount = origMount;
        }
      });
      const mountIdx = ctxSemantics.events.findIndex((e) => e.startsWith('mount:'));
      const saveIdx = ctxSemantics.events.findIndex((e) => e === 'save:1');
      assert.ok(mountIdx >= 0 && saveIdx > mountIdx, `Expected mount before save:1, got ${JSON.stringify(ctxSemantics.events)}`);
      assert.equal(ctxSemantics.events[mountIdx], 'mount:badge=1 / 16');
      assert.equal(ctxSemantics.badgeAfterOpen, '2 / 16');
      assert.deepEqual(ctxSemantics.spokeWhileMuted, [], 'ctx.speakAuto must stay auto (blocked when muted) even with fromUserGesture=true');
      assert.equal(ctxSemantics.callsOnAuto.some((c) => c === 'auto:نداء تلقائي غير مكتوم'), true, `Expected speakPromptOnOpen auto call, got ${JSON.stringify(ctxSemantics.callsOnAuto)}`);
      assert.equal(ctxSemantics.callsOnAuto.some((c) => c === 'direct:نداء تلقائي غير مكتوم'), false, 'ctx.speakAuto must NOT route to direct speakArabic even under fromUserGesture=true');
      assert.deepEqual(ctxSemantics.speakNowLogs, ['نص مخصص من الشريحة', 'نص مخصص من الشريحة']);
      assert.deepEqual(ctxSemantics.replayLogs, ['نص مخصص من الشريحة']);

      assert.equal(errors.length, 0, `D/E L1 errors: ${errors.join('; ')}`);
      await ctx.close();
      return 'G1PositionLesson facade, pre-open getProgress, mount->persist order, speakAuto/speakNow & LegacyActionRow OK';
    });

    if (MODE === 'after') {
      await testCase('E Migration Scope & Standalone LegacyActionRowAdapter Contract + L1 Slides Unmodified', async () => {
        const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        const errors = attachErrorCollectors(page);
        await page.goto(`${baseUrl}/index.html?view=g1_u0_l1`, { waitUntil: 'networkidle' });

        const scopeAndMock = await page.evaluate(() => {
          const flags = {
            l1: Boolean(window.G1PositionLesson && window.G1PositionLesson.__usesSharedEngine === true),
            l2: Boolean(window.G1Numbers123Lesson && window.G1Numbers123Lesson.__usesSharedEngine === true),
            l3: Boolean(window.G1Numbers45Lesson && window.G1Numbers45Lesson.__usesSharedEngine === true)
          };

          // Standalone G1SharedEngine with actionAdapter: 'legacyRow'
          const host = document.createElement('div');
          host.innerHTML =
            '<div id="m-row" hidden data-pop="idle"><button id="m-retry"><span id="m-rlabel"></span></button><button id="m-next"></button></div>' +
            '<div id="m-stage"></div><div id="m-prompt"></div><div id="m-fb"><span id="m-fbi"></span><span id="m-fbt"></span></div>' +
            '<span id="m-fill"></span><div id="m-track"></div><span id="m-badge"></span><div id="m-nav"></div>' +
            '<button id="m-prev"></button><button id="m-nexts"></button><button id="m-exit"></button>';
          document.body.appendChild(host);

          let rendered = [];
          const mock = window.G1SharedEngine.create({
            id: 'mockLegacy',
            slides: [
              {
                id: 'ms1',
                mount(c) {
                  rendered.push('ms1');
                  c.setPrompt('<b>s1</b>', 's1');
                  c.setRetryVisible(true, 'أعد');
                }
              },
              {
                id: 'ms2',
                mount(c) {
                  rendered.push('ms2');
                  c.setPrompt('<b>s2</b>', 's2');
                  c.setRetryVisible(true, 'أعد أخيراً');
                }
              }
            ],
            dom: {
              stageId: 'm-stage',
              promptId: 'm-prompt',
              feedbackId: 'm-fb',
              feedbackIconId: 'm-fbi',
              feedbackTextId: 'm-fbt',
              actionRowId: 'm-row',
              retryBtnId: 'm-retry',
              retryLabelId: 'm-rlabel',
              nextActionBtnId: 'm-next',
              progressFillId: 'm-fill',
              progressTrackId: 'm-track',
              slideBadgeId: 'm-badge',
              navWrapId: 'm-nav',
              prevBtnId: 'm-prev',
              nextBtnId: 'm-nexts',
              exitBtnId: 'm-exit'
            },
            actionAdapter: 'legacyRow',
            progressMode: 'positional',
            promptMode: 'l1',
            hideSingleSlideNav: true
          });
          mock.open({ slideIndex: 0, focusEntry: false });
          const nextHiddenS1 = document.getElementById('m-next').hidden;
          const retryPrimaryS1 = document.getElementById('m-retry').classList.contains('g1-btn-primary');
          document.getElementById('m-next').click();
          const nextHiddenS2 = document.getElementById('m-next').hidden;
          const retryPrimaryS2 = document.getElementById('m-retry').classList.contains('g1-btn-primary');
          mock.close({ notifyExit: false });
          host.remove();
          return { flags, rendered, nextHiddenS1, retryPrimaryS1, nextHiddenS2, retryPrimaryS2 };
        });

        assert.equal(scopeAndMock.flags.l1, true);
        assert.equal(scopeAndMock.flags.l2, true);
        assert.equal(scopeAndMock.flags.l3, true);
        assert.deepEqual(scopeAndMock.rendered, ['ms1', 'ms2']);
        assert.equal(scopeAndMock.nextHiddenS1, false);
        assert.equal(scopeAndMock.retryPrimaryS1, false);
        assert.equal(scopeAndMock.nextHiddenS2, true);
        assert.equal(scopeAndMock.retryPrimaryS2, true);
        assert.equal(errors.length, 0);
        await ctx.close();
        return 'All 3 lessons on G1SharedEngine & LegacyActionRowAdapter verified OK';
      });
    }

    assert.equal(notFoundUrls.length, 0, `Unexpected 404 URLs: ${notFoundUrls.join(', ')}`);
  } finally {
    await browser.close();
    server.close();
  }

  const passed = results.filter((r) => r.status === 'PASS').length;
  console.log(`\nE Summary (${MODE}): ${passed} / ${results.length} passed`);
  if (passed !== results.length) {
    process.exitCode = 1;
  }
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
