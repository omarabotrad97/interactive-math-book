import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const ROOT_DIR = process.cwd();
const FILTER_ARG = process.argv.find((a) => a.startsWith('--only=')) || '';
const ONLY = FILTER_ARG ? FILTER_ARG.split('=')[1] : ''; // optional: 'a3.1'|'a3.2'|'a3.3'|'a3.4'|'a3.5'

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

/* Install deterministic spies for SpeechSynthesis, timers, and RAF without altering app logic */
async function installRuntimeSpies(page) {
  await page.addInitScript(() => {
    const spy = {
      speaks: [],
      cancels: 0,
      cancelledTexts: [],
      currentText: null,
      activeUtterances: 0,
      maxConcurrent: 0,
      setTimeouts: [],
      clearedTimeouts: [],
      pendingTimeouts: new Set(),
      rafIds: [],
      cancelledRafs: [],
      pendingRafs: new Set(),
      rafExecAfterMark: 0,
      rafMarkActive: false
    };

    const origSetTimeout = window.setTimeout.bind(window);
    const origClearTimeout = window.clearTimeout.bind(window);
    const origRAF = window.requestAnimationFrame.bind(window);
    const origCancelRAF = window.cancelAnimationFrame.bind(window);

    window.setTimeout = function patchedSetTimeout(fn, delay, ...args) {
      let id = 0;
      id = origSetTimeout(() => {
        spy.pendingTimeouts.delete(id);
        if (typeof fn === 'function') fn(...args);
      }, delay);
      spy.setTimeouts.push({ id, delay: Number(delay) || 0 });
      spy.pendingTimeouts.add(id);
      return id;
    };
    window.clearTimeout = function patchedClearTimeout(id) {
      if (id !== null && id !== undefined) {
        spy.clearedTimeouts.push(id);
        spy.pendingTimeouts.delete(id);
      }
      return origClearTimeout(id);
    };
    window.requestAnimationFrame = function patchedRAF(cb) {
      let id = 0;
      id = origRAF((ts) => {
        spy.pendingRafs.delete(id);
        if (spy.rafMarkActive) spy.rafExecAfterMark += 1;
        if (typeof cb === 'function') cb(ts);
      });
      spy.rafIds.push(id);
      spy.pendingRafs.add(id);
      return id;
    };
    window.cancelAnimationFrame = function patchedCancelRAF(id) {
      if (id !== null && id !== undefined) {
        spy.cancelledRafs.push(id);
        spy.pendingRafs.delete(id);
      }
      return origCancelRAF(id);
    };

    class FakeUtterance {
      constructor(text) {
        this.text = String(text || '');
        this.lang = 'ar-SA';
        this.rate = 1;
        this.pitch = 1;
        this.voice = null;
        this.onstart = null;
        this.onend = null;
        this.onerror = null;
      }
    }

    let currentU = null;
    let endTimer = null;

    const fakeSynth = {
      speaking: false,
      pending: false,
      getVoices() {
        return [{ lang: 'ar-SA', name: 'Arabic Test Voice', default: true }];
      },
      addEventListener() {},
      removeEventListener() {},
      cancel() {
        spy.cancels += 1;
        if (endTimer) {
          origClearTimeout(endTimer);
          endTimer = null;
        }
        if (currentU) {
          const prev = currentU;
          currentU = null;
          spy.currentText = null;
          spy.cancelledTexts.push(prev.text);
          spy.activeUtterances = Math.max(0, spy.activeUtterances - 1);
          fakeSynth.speaking = false;
          fakeSynth.pending = false;
          if (typeof prev.onend === 'function') {
            try {
              prev.onend({ utterance: prev });
            } catch (_) {}
          }
        }
      },
      speak(u) {
        currentU = u;
        spy.currentText = u.text;
        spy.speaks.push(u.text);
        spy.activeUtterances += 1;
        spy.maxConcurrent = Math.max(spy.maxConcurrent, spy.activeUtterances);
        fakeSynth.speaking = true;
        if (typeof u.onstart === 'function') {
          u.onstart({ utterance: u });
        }
        endTimer = origSetTimeout(() => {
          if (currentU === u) {
            currentU = null;
            spy.currentText = null;
            spy.activeUtterances = Math.max(0, spy.activeUtterances - 1);
            fakeSynth.speaking = false;
            if (typeof u.onend === 'function') {
              try {
                u.onend({ utterance: u });
              } catch (_) {}
            }
          }
        }, 120);
      }
    };

    try {
      Object.defineProperty(window, 'speechSynthesis', { value: fakeSynth, configurable: true });
      Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: FakeUtterance, configurable: true });
    } catch (_) {
      window.speechSynthesis = fakeSynth;
      window.SpeechSynthesisUtterance = FakeUtterance;
    }

    window.__A3_SPY = spy;
  });
}

async function runTests() {
  const { server, baseUrl, notFoundUrls } = await startStaticServer();
  const browser = await chromium.launch({ headless: true });
  const results = [];

  async function testCase(tag, name, fn) {
    if (ONLY && tag !== ONLY) return;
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
    // A3.1: Speak while muted, repeated speak clicks, no overlap, visual indicator, stop on slide/lesson exit
    await testCase('a3.1', 'A3.1: L3 speak button unmutes, prevents overlap, updates indicator, stops on slide/exit', async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await installRuntimeSpies(page);
      const errors = attachErrorCollectors(page);

      await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=1`, { waitUntil: 'networkidle' });
      await page.locator('#g1-numbers45-view').waitFor({ state: 'visible' });

      // Mute audio first
      await page.locator('#g1n3-mute-btn').click();
      assert.equal(await page.locator('#g1n3-mute-btn').getAttribute('aria-pressed'), 'true');
      assert.equal(await page.evaluate(() => localStorage.getItem('g1_position_muted_v1')), 'true');

      const speaksBefore = await page.evaluate(() => window.__A3_SPY.speaks.length);

      // Click speak while muted -> must auto-unmute, sync UI, speak, and set .is-speaking
      await page.locator('#g1n3-speak-btn').click();
      assert.equal(await page.locator('#g1n3-mute-btn').getAttribute('aria-pressed'), 'false', 'Speak click must unmute L3');
      assert.equal(await page.evaluate(() => localStorage.getItem('g1_position_muted_v1')), 'false');
      const afterUnmuteSpeak = await page.evaluate(() => ({
        speaksLen: window.__A3_SPY.speaks.length,
        isSpeakingClass: document.getElementById('g1n3-speak-btn').classList.contains('is-speaking'),
        maxConcurrent: window.__A3_SPY.maxConcurrent
      }));
      assert.ok(afterUnmuteSpeak.speaksLen > speaksBefore, 'Speak click while muted must trigger speechSynthesis.speak');
      assert.equal(afterUnmuteSpeak.isSpeakingClass, true, 'Visual .is-speaking indicator must activate while speaking');

      // Repeated rapid clicks on speak button -> never overlap utterances
      for (let i = 0; i < 4; i += 1) {
        await page.locator('#g1n3-speak-btn').click();
      }
      const rapidSpeakState = await page.evaluate(() => ({
        maxConcurrent: window.__A3_SPY.maxConcurrent,
        activeUtterances: window.__A3_SPY.activeUtterances,
        cancels: window.__A3_SPY.cancels
      }));
      assert.equal(rapidSpeakState.maxConcurrent, 1, 'Repeated speak clicks must never overlap active utterances');
      assert.ok(rapidSpeakState.cancels >= 4, 'Repeated clicks must cancel previous speech before speaking');

      // Wait for speech to finish naturally -> .is-speaking clears
      await page.waitForTimeout(180);
      assert.equal(
        await page.evaluate(() => document.getElementById('g1n3-speak-btn').classList.contains('is-speaking')),
        false,
        '.is-speaking must clear after speech ends'
      );

      // Start speaking on slide 1 then leave slide immediately -> slide 1 speech must be cancelled & replaced cleanly
      await page.locator('#g1n3-speak-btn').click();
      const s1SpokenText = await page.evaluate(() => window.__A3_SPY.currentText);
      const cancelsBeforeSwitch = await page.evaluate(() => window.__A3_SPY.cancels);
      assert.equal(await page.evaluate(() => window.speechSynthesis.speaking), true);
      await page.locator('#g1n3-next-slide').click();
      const onNextSlide = await page.evaluate(() => ({
        cancels: window.__A3_SPY.cancels,
        cancelledTexts: window.__A3_SPY.cancelledTexts.slice(),
        currentText: window.__A3_SPY.currentText,
        maxConcurrent: window.__A3_SPY.maxConcurrent,
        badge: document.getElementById('g1n3-slide-badge').textContent.trim()
      }));
      assert.equal(onNextSlide.badge, '2 / 11');
      assert.ok(onNextSlide.cancels > cancelsBeforeSwitch, 'Previous slide speech must be cancelled when switching slides');
      assert.ok(onNextSlide.cancelledTexts.includes(s1SpokenText), 'Slide 1 speech text must be cancelled');
      assert.notEqual(onNextSlide.currentText, s1SpokenText, 'Slide 1 speech must not continue on Slide 2');
      assert.equal(onNextSlide.maxConcurrent, 1, 'No overlapping speech across slide transition');

      // Start speaking on slide 2 then exit lesson -> speech stops & indicator clears
      await page.locator('#g1n3-speak-btn').click();
      assert.equal(await page.evaluate(() => window.speechSynthesis.speaking), true);
      await page.locator('#g1n3-exit-btn').click();
      const onExit = await page.evaluate(() => ({
        speaking: window.speechSynthesis.speaking,
        activeUtterances: window.__A3_SPY.activeUtterances,
        isSpeakingClass: document.getElementById('g1n3-speak-btn').classList.contains('is-speaking')
      }));
      assert.equal(onExit.speaking, false);
      assert.equal(onExit.activeUtterances, 0);
      assert.equal(onExit.isSpeakingClass, false);
      assert.equal(errors.length, 0, `A3.1 errors: ${errors.join('; ')}`);

      await ctx.close();
      return 'Unmute on speak, no overlap on rapid clicks, stop on slide & exit OK';
    });

    // A3.2: persistState, ensureStore, close, goToSlide, resume after reload & re-open, legacy storage compatibility
    await testCase('a3.2', 'A3.2: L3 persistState, ensureStore fallback, close persistence, reload resume, legacy storage', async () => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);

      // Seed legacy/partial storage before opening
      await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
      await page.evaluate(() => {
        const legacy = {
          viewMode: 'map',
          grade1: {
            lastActiveLesson: 'u0Lesson1',
            u0Lesson1: { completedSlides: ['slide-01-above'], lastSlideIndex: 2, started: true },
            u0Lesson3: {
              completedSlides: ['g1_n45_s01_explore_yellow'],
              lastSlideIndex: 0,
              started: true,
              slideRecords: {
                g1_n45_s01_explore_yellow: { status: 'completed_independent', independent: true, assisted: false, data: {} }
              }
            }
          }
        };
        localStorage.setItem('rihlat_almalayeen_state_v1', JSON.stringify(legacy));
      });
      await page.reload({ waitUntil: 'networkidle' });

      // Open L3 from map -> navigate to Slide 5 via goTo -> verify persistState saves lastSlideIndex even on direct goTo / close
      await page.locator('#duo-grade-btn-grade1').click();
      await page.locator('#duo-unit-btn-g1_u0').click();
      await page.locator('.duo-lesson-row[data-curriculum-id="g1_u0_l3"]').click();
      await page.locator('#g1-numbers45-view').waitFor({ state: 'visible' });

      // Navigate to slide 4 (index 3) via Next clicks
      for (let i = 0; i < 3; i += 1) {
        await page.locator('#g1n3-next-slide').click();
      }
      assert.equal((await page.locator('#g1n3-slide-badge').textContent()).trim(), '4 / 11');

      // Simulate direct slide index desync / close saving: verify persistState writes lastSlideIndex and close() calls persistState()
      const closeSaveCheck = await page.evaluate(() => {
        const st = window.getGrade1Lesson3Store();
        // Temporarily reset stored lastSlideIndex to 99 to prove close() calls persistState(false) and writes currentIndex (3)
        st.lastSlideIndex = 99;
        window.G1Numbers45Lesson.close({ notifyExit: true });
        const savedAfterClose = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
        return {
          inMemoryIdx: st.lastSlideIndex,
          persistedIdx: savedAfterClose.grade1?.u0Lesson3?.lastSlideIndex,
          keptS1Record: savedAfterClose.grade1?.u0Lesson3?.slideRecords?.g1_n45_s01_explore_yellow?.status,
          keptL1Slides: savedAfterClose.grade1?.u0Lesson1?.completedSlides
        };
      });
      assert.equal(closeSaveCheck.inMemoryIdx, 3, 'close() must call persistState() to write currentIndex to store.lastSlideIndex');
      assert.equal(closeSaveCheck.persistedIdx, 3, 'close() must flush lastSlideIndex to localStorage');
      assert.equal(closeSaveCheck.keptS1Record, 'completed_independent', 'Legacy independent record preserved');
      assert.deepEqual(closeSaveCheck.keptL1Slides, ['slide-01-above'], 'Legacy L1 data preserved');

      // Re-open L3 from map without slideIndex -> must resume at 4 / 11
      await page.locator('.duo-lesson-row[data-curriculum-id="g1_u0_l3"]').click();
      await page.locator('#g1-numbers45-view').waitFor({ state: 'visible' });
      assert.equal((await page.locator('#g1n3-slide-badge').textContent()).trim(), '4 / 11');

      // Advance to slide 6 (index 5), reload full page -> resumes L3 at 6 / 11
      await page.locator('#g1n3-next-slide').click();
      await page.locator('#g1n3-next-slide').click();
      assert.equal((await page.locator('#g1n3-slide-badge').textContent()).trim(), '6 / 11');
      await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
      await page.locator('#g1-numbers45-view').waitFor({ state: 'visible' });
      assert.equal((await page.locator('#g1n3-slide-badge').textContent()).trim(), '6 / 11');

      // Test ensureStore() fallback stability when global.getGrade1Lesson3Store is temporarily missing
      const fallbackCheck = await page.evaluate(() => {
        const orig = window.getGrade1Lesson3Store;
        window.getGrade1Lesson3Store = undefined;
        let prog1;
        let prog2;
        try {
          window.G1Numbers45Lesson.goTo(2, { fromUserGesture: true });
          prog1 = window.G1Numbers45Lesson.getProgress();
          prog2 = window.G1Numbers45Lesson.getProgress();
        } finally {
          window.getGrade1Lesson3Store = orig;
        }
        return { prog1, prog2 };
      });
      assert.equal(fallbackCheck.prog1.lastSlideIndex, 2, 'Fallback store must retain lastSlideIndex across calls');
      assert.equal(fallbackCheck.prog2.lastSlideIndex, 2);
      assert.equal(errors.length, 0, `A3.2 errors: ${errors.join('; ')}`);

      await ctx.close();
      return 'persistState, close save, reload resume, fallback store, legacy preservation OK';
    });

    // A3.3: Timer, RAF, and listener cleanup on slide switch and lesson exit (especially templates-part2 bounce timers & physics)
    await testCase('a3.3', 'A3.3: Registered timers (S6/S9 bounce) & physics RAFs cancelled on slide leave/exit', async () => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await installRuntimeSpies(page);
      const errors = attachErrorCollectors(page);

      // S6 (Fruit Crate bounce timer 440ms + crate physics RAF) -> drop 1 fruit then immediately navigate away!
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=6`, { waitUntil: 'networkidle' });
      await page.locator('#g1n3-crate-svg').waitFor({ state: 'visible' });
      await page.evaluate(() => {
        window.__A3_SPY.setTimeouts.length = 0;
        window.__A3_SPY.clearedTimeouts.length = 0;
        window.__A3_SPY.rafIds.length = 0;
        window.__A3_SPY.cancelledRafs.length = 0;
      });
      await page.locator('.g1n3-fruit-item[data-picked="false"]').first().click();
      // Immediately leave S6 BEFORE 440ms bounce timeout fires
      await page.locator('#g1n3-next-slide').click();
      await page.evaluate(() => {
        window.__A3_SPY.rafMarkActive = true;
        window.__A3_SPY.rafExecAfterMark = 0;
      });
      await page.waitForTimeout(100);

      const s6TimerCheck = await page.evaluate(() => {
        const bounceTimers = window.__A3_SPY.setTimeouts.filter((t) => t.delay === 440).map((t) => t.id);
        const clearedSet = new Set(window.__A3_SPY.clearedTimeouts);
        return {
          bounceCount: bounceTimers.length,
          allBounceCleared: bounceTimers.every((id) => clearedSet.has(id)),
          rafCount: window.__A3_SPY.rafIds.length,
          pendingRafsRemaining: window.__A3_SPY.pendingRafs.size,
          rafExecAfterMark: window.__A3_SPY.rafExecAfterMark
        };
      });
      assert.ok(s6TimerCheck.bounceCount >= 1, 'S6 fruit drop should schedule 440ms bounce timer');
      assert.equal(s6TimerCheck.allBounceCleared, true, 'S6 440ms bounce timer MUST be cleared upon leaving slide');
      assert.ok(s6TimerCheck.rafCount >= 1, 'S6 physics should schedule RAF');
      assert.equal(s6TimerCheck.pendingRafsRemaining, 0, 'S6 physics RAF MUST have zero pending frames after leaving slide');
      assert.equal(s6TimerCheck.rafExecAfterMark, 0, 'S6 physics RAF must not execute after leaving slide');

      // S9 (Apple Sheets bounce timer 400ms) -> place 1 apple then immediately exit lesson!
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=9`, { waitUntil: 'networkidle' });
      await page.locator('#g1n3-sheets-svg').waitFor({ state: 'visible' });
      await page.evaluate(() => {
        window.__A3_SPY.setTimeouts.length = 0;
        window.__A3_SPY.clearedTimeouts.length = 0;
      });
      await page.locator('.g1n3-sheet-slot').first().click();
      // Immediately close lesson BEFORE 400ms timeout fires
      await page.locator('#g1n3-exit-btn').click();

      const s9TimerCheck = await page.evaluate(() => {
        const bounceTimers = window.__A3_SPY.setTimeouts.filter((t) => t.delay === 400).map((t) => t.id);
        const clearedSet = new Set(window.__A3_SPY.clearedTimeouts);
        return {
          bounceCount: bounceTimers.length,
          allBounceCleared: bounceTimers.every((id) => clearedSet.has(id))
        };
      });
      assert.ok(s9TimerCheck.bounceCount >= 1, 'S9 apple drop should schedule 400ms bounce timer');
      assert.equal(s9TimerCheck.allBounceCleared, true, 'S9 400ms bounce timer MUST be cleared upon exiting lesson');

      // Wait >500ms to confirm no late errors or stale mutations occur after timers/RAFs cancelled
      await page.waitForTimeout(550);

      // Rapid navigation across all 11 slides in L3 during animations -> zero errors
      await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=1`, { waitUntil: 'networkidle' });
      await page.evaluate(() => {
        for (let i = 0; i < 11; i += 1) {
          window.G1Numbers45Lesson.goTo(i, { fromUserGesture: true });
        }
        for (let i = 10; i >= 0; i -= 1) {
          window.G1Numbers45Lesson.goTo(i, { fromUserGesture: true });
        }
      });
      await page.waitForTimeout(250);
      assert.equal(errors.length, 0, `A3.3 errors: ${errors.join('; ')}`);

      await ctx.close();
      return 'S6/S9 timers & physics RAFs cancelled cleanly on slide/exit';
    });

    // A3.4: Returning to map via showDuolingoMap / bottom-tabs / hud-brand / popstate closes ALL active G1 engines (L1, L2, L3) without loops
    await testCase('a3.4', 'A3.4: showDuolingoMap & all map-return routes close active L1/L2/L3 cleanly with zero background leaks', async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      await installRuntimeSpies(page);
      const errors = attachErrorCollectors(page);

      await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
      await page.locator('#duo-grade-btn-grade1').click();
      await page.locator('#duo-unit-btn-g1_u0').click();

      const lessons = [
        { cid: 'g1_u0_l1', globalName: 'G1PositionLesson', viewId: '#g1-position-view', nextBtn: '#g1-next-slide', storeKey: 'u0Lesson1', targetSlide: 2 },
        { cid: 'g1_u0_l2', globalName: 'G1Numbers123Lesson', viewId: '#g1-numbers123-view', nextBtn: '#g1n-next-slide', storeKey: 'u0Lesson2', targetSlide: 2 },
        { cid: 'g1_u0_l3', globalName: 'G1Numbers45Lesson', viewId: '#g1-numbers45-view', nextBtn: '#g1n3-next-slide', storeKey: 'u0Lesson3', targetSlide: 3 }
      ];

      for (const l of lessons) {
        // Open lesson via map row, move slides, start speech, then call showDuolingoMap(true) (same as bottom-tabs / hud-brand / popstate)
        await page.locator(`.duo-lesson-row[data-curriculum-id="${l.cid}"]`).click();
        await page.locator(l.viewId).waitFor({ state: 'visible' });
        for (let s = 0; s < l.targetSlide; s += 1) {
          await page.locator(l.nextBtn).click();
        }
        // Trigger showDuolingoMap via bottom tab click (even if hidden via CSS, invoke click / showDuolingoMap directly)
        const mapState = await page.evaluate((meta) => {
          // Spy on close calls to make sure no duplicate close/loop occurs
          const eng = window[meta.globalName];
          const origClose = eng.close;
          let closeCalls = 0;
          eng.close = function wrappedClose(opts) {
            closeCalls += 1;
            return origClose.call(this, opts);
          };
          window.showDuolingoMap(true);
          eng.close = origClose;
          const st = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
          return {
            isOpenAfter: eng.isOpen(),
            closeCalls,
            bodyView: document.body.dataset.view,
            speaking: window.speechSynthesis.speaking,
            viewHidden: document.querySelector(meta.viewId).hidden,
            savedLastIdx: st.grade1?.[meta.storeKey]?.lastSlideIndex
          };
        }, l);

        assert.equal(mapState.isOpenAfter, false, `${l.cid}: engine MUST be closed (isOpen=false) after showDuolingoMap`);
        assert.equal(mapState.closeCalls, 1, `${l.cid}: close() must be called once (no duplicate loop)`);
        assert.equal(mapState.bodyView, 'map');
        assert.equal(mapState.speaking, false, `${l.cid}: speech must stop on showDuolingoMap`);
        assert.equal(mapState.viewHidden, true);
        assert.equal(mapState.savedLastIdx, l.targetSlide, `${l.cid}: progress saved on showDuolingoMap`);

        // Ensure background keyboard listeners (especially L3 ArrowLeft) do NOT fire while on Map!
        const beforeArrows = await page.evaluate((k) => {
          const st = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
          return st.grade1?.[k]?.lastSlideIndex;
        }, l.storeKey);
        await page.keyboard.press('ArrowLeft');
        const afterArrows = await page.evaluate((k) => {
          const st = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
          return st.grade1?.[k]?.lastSlideIndex;
        }, l.storeKey);
        assert.equal(afterArrows, beforeArrows, `${l.cid}: ArrowLeft on Map must not advance closed lesson`);
      }

      // Also test bottom-tab click handler (`#bottom-tabs .bt[data-tab="map"]`) & browser Back (`popstate`) while in L3
      await page.locator('.duo-lesson-row[data-curriculum-id="g1_u0_l3"]').click();
      await page.locator('#g1-numbers45-view').waitFor({ state: 'visible' });
      await page.evaluate(() => document.querySelector('#bottom-tabs .bt[data-tab="map"]').click());
      assert.equal(await page.evaluate(() => window.G1Numbers45Lesson.isOpen()), false, 'Bottom tab map click must close L3');
      assert.equal(await page.evaluate(() => document.body.dataset.view), 'map');

      // Test browser Back (popstate) from L3
      await page.locator('.duo-lesson-row[data-curriculum-id="g1_u0_l3"]').click();
      await page.locator('#g1-numbers45-view').waitFor({ state: 'visible' });
      await page.goBack();
      await page.waitForTimeout(100);
      assert.equal(await page.evaluate(() => window.G1Numbers45Lesson.isOpen()), false, 'Browser back (popstate) must close L3');
      assert.equal(await page.evaluate(() => document.body.dataset.view), 'map');

      // Direct switching between L1 -> L2 -> L3 -> exit and repeated open/close (3x) without listener duplication
      await page.evaluate(() => window.openGrade1PositionLesson({ fromUserGesture: true }));
      assert.equal(await page.evaluate(() => window.G1PositionLesson.isOpen()), true);
      await page.evaluate(() => window.openGrade1Numbers123Lesson({ fromUserGesture: true }));
      assert.equal(await page.evaluate(() => window.G1PositionLesson.isOpen()), false);
      assert.equal(await page.evaluate(() => window.G1Numbers123Lesson.isOpen()), true);
      await page.evaluate(() => window.openGrade1Numbers45Lesson({ fromUserGesture: true }));
      assert.equal(await page.evaluate(() => window.G1Numbers123Lesson.isOpen()), false);
      assert.equal(await page.evaluate(() => window.G1Numbers45Lesson.isOpen()), true);
      await page.locator('#g1n3-exit-btn').click();
      assert.equal(await page.evaluate(() => window.G1Numbers45Lesson.isOpen()), false);

      const repeatConfigs = [
        { cid: 'g1_u0_l1', viewId: '#g1-position-view', badgeSel: '#g1-slide-badge', nextBtn: '#g1-next-slide', exitBtn: '#g1-exit-btn', total: 16 },
        { cid: 'g1_u0_l2', viewId: '#g1-numbers123-view', badgeSel: '#g1n-slide-badge', nextBtn: '#g1n-next-slide', exitBtn: '#g1n-exit-btn', total: 15 },
        { cid: 'g1_u0_l3', viewId: '#g1-numbers45-view', badgeSel: '#g1n3-slide-badge', nextBtn: '#g1n3-next-slide', exitBtn: '#g1n3-exit-btn', total: 11 }
      ];
      for (const rc of repeatConfigs) {
        for (let cycle = 0; cycle < 3; cycle += 1) {
          await page.locator(`.duo-lesson-row[data-curriculum-id="${rc.cid}"]`).click();
          await page.locator(rc.viewId).waitFor({ state: 'visible' });
          const beforeText = (await page.locator(rc.badgeSel).textContent()).trim();
          const beforeSlide = parseInt(beforeText.split('/')[0], 10);
          assert.ok(beforeSlide >= 1 && beforeSlide < rc.total, `${rc.cid} cycle ${cycle + 1}: unexpected badge "${beforeText}"`);
          await page.locator(rc.nextBtn).click();
          const afterText = (await page.locator(rc.badgeSel).textContent()).trim();
          assert.equal(afterText, `${beforeSlide + 1} / ${rc.total}`, `${rc.cid} cycle ${cycle + 1}: 1 next click must advance strictly by 1 (no duplicate listeners)`);
          await page.locator(rc.exitBtn).click();
          await page.locator('#duolingo-map').waitFor({ state: 'visible' });
        }
      }

      assert.equal(errors.length, 0, `A3.4 errors: ${errors.join('; ')}`);
      await ctx.close();
      return 'All map-return paths & engine switches close L1/L2/L3 cleanly with zero background leaks';
    });

    // A3.5: Escape key protection when dialog is open or an activity captures Escape (plus ArrowLeft/Right protection in L3)
    await testCase('a3.5', 'A3.5: Escape blocked when <dialog open> or activity captures Escape, still closes otherwise (L1, L2, L3)', async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);

      const targets = [
        { view: 'g1_u0_l3', globalName: 'G1Numbers45Lesson', viewSel: '#g1-numbers45-view', badgeSel: '#g1n3-slide-badge', total: 11 },
        { view: 'g1_u0_l2', globalName: 'G1Numbers123Lesson', viewSel: '#g1-numbers123-view', badgeSel: '#g1n-slide-badge', total: 15 },
        { view: 'g1_u0_l1', globalName: 'G1PositionLesson', viewSel: '#g1-position-view', badgeSel: '#g1-slide-badge', total: 16 }
      ];

      for (const t of targets) {
        await page.goto(`${baseUrl}/index.html?view=${t.view}&slide=1`, { waitUntil: 'networkidle' });
        await page.locator(t.viewSel).waitFor({ state: 'visible' });

        // 1. Open <dialog id="prefs-dialog"> over the Grade 1 lesson -> pressing Escape must NOT close the lesson
        await page.evaluate(() => document.getElementById('prefs-dialog').showModal());
        assert.equal(await page.evaluate(() => document.getElementById('prefs-dialog').open), true);
        if (t.view === 'g1_u0_l3') {
          await page.keyboard.press('ArrowLeft');
          assert.equal((await page.locator(t.badgeSel).textContent()).trim(), `1 / ${t.total}`, 'L3 ArrowLeft must not change slide while dialog is open');
        }
        await page.keyboard.press('Escape');
        assert.equal(await page.evaluate((g) => window[g].isOpen(), t.globalName), true, `${t.view}: Escape with <dialog open> MUST NOT close lesson`);
        // Ensure dialog itself is closed (clean up if headless browser didn't auto-close on key)
        await page.evaluate(() => { const d = document.getElementById('prefs-dialog'); if (d && d.open) d.close(); });

        // 2. Activity capturing Escape via data-capture-escape="true" OR defaultPrevented -> must NOT close lesson
        await page.evaluate((sel) => {
          const host = document.querySelector(sel);
          host.setAttribute('data-capture-escape', 'true');
        }, t.viewSel);
        await page.keyboard.press('Escape');
        assert.equal(await page.evaluate((g) => window[g].isOpen(), t.globalName), true, `${t.view}: Escape with [data-capture-escape="true"] MUST NOT close lesson`);
        await page.evaluate((sel) => {
          document.querySelector(sel).removeAttribute('data-capture-escape');
        }, t.viewSel);

        // 3. Activity capturing Escape via keydown preventDefault() -> must NOT close lesson
        await page.evaluate(() => {
          window.__tmpEscCapture = (ev) => {
            if (ev.key === 'Escape') ev.preventDefault();
          };
          document.addEventListener('keydown', window.__tmpEscCapture, true);
        });
        await page.keyboard.press('Escape');
        assert.equal(await page.evaluate((g) => window[g].isOpen(), t.globalName), true, `${t.view}: Escape with defaultPrevented MUST NOT close lesson`);
        await page.evaluate(() => {
          document.removeEventListener('keydown', window.__tmpEscCapture, true);
          delete window.__tmpEscCapture;
        });

        // 4. Normal Escape with no modal/capture -> closes cleanly to map
        await page.keyboard.press('Escape');
        assert.equal(await page.evaluate((g) => window[g].isOpen(), t.globalName), false, `${t.view}: Normal Escape must close lesson`);
        assert.equal(await page.evaluate(() => document.body.dataset.view), 'map');
      }

      assert.equal(errors.length, 0, `A3.5 errors: ${errors.join('; ')}`);
      await ctx.close();
      return 'Escape blocked on <dialog open>, data-capture-escape, and defaultPrevented across L1/L2/L3';
    });

    // Grade 5 non-regression + Mobile RTL check after lifecycle transitions
    await testCase('g5-rtl', 'Grade 5 unaffected + Mobile/Desktop RTL zero overflow after lifecycle switches', async () => {
      const viewports = [
        { width: 320, height: 568, mobile: true },
        { width: 390, height: 844, mobile: true },
        { width: 1280, height: 800, mobile: false }
      ];
      for (const vp of viewports) {
        const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.mobile, hasTouch: vp.mobile });
        const page = await ctx.newPage();
        const errors = attachErrorCollectors(page);

        await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
        await page.locator('#duo-grade-btn-grade1').click();
        await page.locator('#duo-unit-btn-g1_u0').click();
        await page.locator('.duo-lesson-row[data-curriculum-id="g1_u0_l3"]').click();
        await page.locator('#g1-numbers45-view').waitFor({ state: 'visible' });
        await page.locator('#g1n3-exit-btn').click();
        await page.locator('#duolingo-map').waitFor({ state: 'visible' });

        // Switch to Grade 5 Lesson 1 and return to map
        await page.locator('#duo-grade-btn-grade5').click();
        await page.locator('#duo-unit-btn-g5_u1').click();
        await page.locator('.duo-lesson-row[data-curriculum-id="lesson1"]').click();
        await page.locator('#duo-lesson-wrap').waitFor({ state: 'visible' });
        const m = await page.evaluate(() => ({
          dir: document.documentElement.getAttribute('dir'),
          lang: document.documentElement.getAttribute('lang'),
          overflowPx: document.documentElement.scrollWidth - window.innerWidth
        }));
        assert.equal(m.dir, 'rtl');
        assert.equal(m.lang, 'ar');
        assert.ok(m.overflowPx <= 1, `${vp.width}x${vp.height} overflow=${m.overflowPx}px`);
        await page.evaluate(() => window.showDuolingoMap(false));
        assert.equal(await page.evaluate(() => document.body.dataset.view), 'map');
        assert.equal(errors.length, 0, `${vp.width} errors: ${errors.join('; ')}`);

        await ctx.close();
      }
      return 'Grade 5 & RTL layout clean across 320/390/1280';
    });
  } finally {
    await browser.close();
    server.close();
  }

  console.log('\nA3 Summary:', results.filter((r) => r.status === 'PASS').length, '/', results.length, 'passed');
  if (notFoundUrls.length) {
    console.error('404 URLs:', [...new Set(notFoundUrls)]);
    process.exitCode = 1;
  }
}

runTests().catch((err) => {
  console.error('FATAL:', err);
  process.exit(1);
});
