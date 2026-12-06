import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const AXE_PATH = path.join(ROOT, 'node_modules', 'axe-core', 'axe.js');
const REF_SAMPLE_PATH = path.join(ROOT, 'tests', 'grade1-reference-lesson-sample.js');
const ARTIFACT_SCRATCH = process.env.BOOK_AUDIT_DIR
  ? path.resolve(process.env.BOOK_AUDIT_DIR)
  : path.join(os.tmpdir(), 'book-stage-i-contract');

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
    window.__iSpeechLog = [];
    window.__iCancelCount = 0;
    const mockSynth = {
      speaking: false,
      getVoices: () => [{ lang: 'ar-JO', name: 'Google Arabic Jordan Natural', localService: false }],
      cancel() {
        window.__iCancelCount += 1;
        this.speaking = false;
      },
      speak(u) {
        window.__iSpeechLog.push({ text: (u && u.text) || '', lang: (u && u.lang) || '' });
        this.speaking = true;
        setTimeout(() => {
          if (u && u.onstart) u.onstart();
        }, 5);
        setTimeout(() => {
          this.speaking = false;
          if (u && u.onend) u.onend();
        }, 30);
      },
      addEventListener() {},
      removeEventListener() {}
    };
    try {
      Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: mockSynth });
    } catch (_) {
      window.speechSynthesis = mockSynth;
    }
    window.SpeechSynthesisUtterance = function MockUtt(t) {
      this.text = t;
      this.lang = 'ar-SA';
    };
  });
}

/**
 * Repeatable Contract Verifier for any Grade 1 lesson module running on G1SharedEngine.
 * Inspects ALL 6 mobile/tablet/desktop viewports for identity, RTL, overflow,
 * HTML & SVG >= 44px target size, pairwise overlap, text clipping, CTA visibility,
 * and low-scroll viewport bounds.
 */
async function auditAuthoringContractOnLivePage(page, spec) {
  const viewports = [
    { name: 'compact-320', width: 320, height: 568, mobile: true },
    { name: 'android-360', width: 360, height: 640, mobile: true },
    { name: 'ios-se-375', width: 375, height: 667, mobile: true },
    { name: 'modern-390', width: 390, height: 844, mobile: true },
    { name: 'tablet-768', width: 768, height: 1024, mobile: false },
    { name: 'desktop-1280', width: 1280, height: 800, mobile: false }
  ];

  const matrixResults = [];
  for (const vp of viewports) {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    for (let slide = 1; slide <= spec.totalSlides; slide += 1) {
      await page.evaluate(
        ([k, idx]) => {
          window.openGrade1Lesson(k, { slideIndex: idx, fromUserGesture: true });
        },
        [spec.storeKey, slide - 1]
      );
      await page.waitForTimeout(80);

      const cell = await page.evaluate(
        ([hostId, viewMode, sIdx, total, ctaId]) => {
          const html = document.documentElement;
          const host = document.getElementById(hostId);
          const hostSt = host ? getComputedStyle(host) : null;
          const badge = host ? host.querySelector('.g1-slide-badge') : null;
          const isVis = (el) => {
            if (!el) return false;
            const st = getComputedStyle(el);
            if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) return false;
            const r = el.getBoundingClientRect();
            return r.width > 0.5 && r.height > 0.5;
          };
          const interactives = host
            ? Array.from(host.querySelectorAll('button, a[href], input, [role="button"], [tabindex]:not([tabindex="-1"])'))
            : [];
          const smallHtml = [];
          const smallSvg = [];
          const htmlRects = [];
          for (const el of interactives) {
            if (!isVis(el)) continue;
            const r = el.getBoundingClientRect();
            if (el.closest('svg')) {
              if (r.width < 43.5 || r.height < 43.5) smallSvg.push({ id: el.id || el.tagName, w: r.width, h: r.height });
            } else {
              if (r.width < 43.5 || r.height < 43.5) smallHtml.push({ id: el.id || el.tagName, w: r.width, h: r.height });
              htmlRects.push({ el, id: el.id || el.textContent.trim().slice(0, 16), rect: r });
            }
          }

          const overlaps = [];
          for (let i = 0; i < htmlRects.length; i += 1) {
            for (let j = i + 1; j < htmlRects.length; j += 1) {
              const a = htmlRects[i];
              const b = htmlRects[j];
              if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
              const ox = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
              const oy = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
              if (ox > 3 && oy > 3) overlaps.push({ a: a.id, b: b.id, ox: Math.round(ox), oy: Math.round(oy) });
            }
          }

          const clipped = [];
          if (host) {
            for (const el of host.querySelectorAll('button, h2, p, span')) {
              if (!isVis(el)) continue;
              const st = getComputedStyle(el);
              if ((st.overflowX === 'hidden' || st.overflowX === 'clip') && el.scrollWidth > el.clientWidth + 2) {
                clipped.push(el.id || el.textContent.trim().slice(0, 20));
              }
            }
          }

          let ctaOk = true;
          const cta = ctaId ? document.getElementById(ctaId) : null;
          if (cta && isVis(cta)) {
            const cr = cta.getBoundingClientRect();
            const inVp = cr.top >= 0 && cr.bottom <= window.innerHeight + 2 && cr.left >= 0 && cr.right <= window.innerWidth + 2;
            const hit = document.elementFromPoint(cr.left + cr.width / 2, cr.top + cr.height / 2);
            ctaOk = Boolean(inVp && hit && (cta === hit || cta.contains(hit) || hit.contains(cta)));
          }

          return {
            dir: html.getAttribute('dir') || getComputedStyle(html).direction,
            identityOk:
              document.body.dataset.view === viewMode &&
              Boolean(host && !host.hidden && hostSt && hostSt.display !== 'none') &&
              badge &&
              badge.textContent.replace(/\s+/g, ' ').trim() === `${sIdx} / ${total}`,
            overflowPx: Math.max(0, html.scrollWidth - window.innerWidth),
            scrollRatio: Number((html.scrollHeight / Math.max(1, window.innerHeight)).toFixed(2)),
            smallHtml,
            smallSvg,
            overlaps,
            clipped,
            ctaOk
          };
        },
        [spec.hostId, spec.viewMode, slide, spec.totalSlides, spec.primaryBtnId]
      );

      assert.equal(cell.identityOk, true, `${vp.name} s${slide} identity failed`);
      assert.equal(cell.dir, 'rtl', `${vp.name} s${slide} dir not rtl`);
      assert.equal(cell.overflowPx, 0, `${vp.name} s${slide} horizontal overflow`);
      assert.equal(cell.scrollRatio <= 1.35, true, `${vp.name} s${slide} scrollRatio=${cell.scrollRatio}`);
      assert.equal(cell.smallHtml.length, 0, `${vp.name} s${slide} small HTML target: ${JSON.stringify(cell.smallHtml)}`);
      assert.equal(cell.smallSvg.length, 0, `${vp.name} s${slide} small SVG target: ${JSON.stringify(cell.smallSvg)}`);
      assert.equal(cell.overlaps.length, 0, `${vp.name} s${slide} overlaps: ${JSON.stringify(cell.overlaps)}`);
      assert.equal(cell.clipped.length, 0, `${vp.name} s${slide} clipped: ${JSON.stringify(cell.clipped)}`);
      assert.equal(cell.ctaOk, true, `${vp.name} s${slide} CTA offscreen/occluded`);

      matrixResults.push({
        vp: vp.name,
        slide,
        identityOk: cell.identityOk,
        rtlOk: cell.dir === 'rtl',
        overflowPx: cell.overflowPx,
        scrollRatio: cell.scrollRatio,
        smallHtmlCount: cell.smallHtml.length,
        smallSvgCount: cell.smallSvg.length,
        overlapCount: cell.overlaps.length,
        clippedCount: cell.clipped.length,
        ctaOk: cell.ctaOk
      });
    }
  }
  return matrixResults;
}

async function runTests() {
  fs.mkdirSync(ARTIFACT_SCRATCH, { recursive: true });
  assert.equal(fs.existsSync(AXE_PATH), true, 'axe-core missing');
  assert.equal(fs.existsSync(REF_SAMPLE_PATH), true, 'reference sample missing');

  const { server, baseUrl, notFoundUrls } = await startStaticServer();
  const browser = await chromium.launch({ headless: true });

  const passed = [];
  const report = {
    timestamp: new Date().toISOString(),
    outputDir: ARTIFACT_SCRATCH,
    note: 'Tests a non-published reference proof lesson in tests/ ONLY; NOT an actual curriculum lesson and NOT present in shipped app.',
    checks: {}
  };

  try {
    /* TEST 1: Live app has zero leaked experimental lesson, L4/L5 are genuinely available, and L6 stays locked before test injection */
    {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);
      await page.goto(`${baseUrl}/index.html?view=g1_u0_sections`, { waitUntil: 'load' });
      const liveState = await page.evaluate(() => {
        const l4Row = document.querySelector('.duo-lesson-row[data-curriculum-id="g1_u0_l4"]');
        const l5Row = document.querySelector('.duo-lesson-row[data-curriculum-id="g1_u0_l5"]');
        const l6Row = document.querySelector('.duo-lesson-row[data-curriculum-id="g1_u0_l6"]');
        return {
          registryKeys: window.G1LessonRegistry.list().map((e) => e.storeKey),
          hasDigit9: window.G1DigitDefinitions.has('9'),
          hasRefHost: Boolean(document.getElementById('g1-ref-sample-view')),
          l4Available: Boolean(l4Row && l4Row.classList.contains('is-available') && !l4Row.classList.contains('is-upcoming')),
          l5Available: Boolean(l5Row && l5Row.classList.contains('is-available') && !l5Row.classList.contains('is-upcoming')),
          l6RowExists: Boolean(l6Row),
          l6UpcomingBefore: Boolean(l6Row && l6Row.classList.contains('is-upcoming') && !l6Row.classList.contains('is-available')),
          u0RefSampleExistsBefore: Boolean(window.getGrade1OverviewData().lessons?.u0RefSample)
        };
      });
      assert.deepEqual(liveState.registryKeys, ['u0Lesson1', 'u0Lesson2', 'u0Lesson3', 'u0Lesson4', 'u0Lesson5']);
      assert.equal(liveState.hasDigit9, false);
      assert.equal(liveState.hasRefHost, false);
      assert.equal(liveState.l4Available, true, 'Real g1_u0_l4 must be active and available in live app');
      assert.equal(liveState.l5Available, true, 'Real g1_u0_l5 must be active and available in live app');
      assert.equal(liveState.l6RowExists, true, 'Expected curriculum placeholder row g1_u0_l6 in map');
      assert.equal(liveState.l6UpcomingBefore, true, 'g1_u0_l6 MUST stay upcoming/locked in live app before injection');
      assert.equal(liveState.u0RefSampleExistsBefore, false);
      assert.equal(errors.length, 0);
      report.checks.zeroProductionLeakage = liveState;
      passed.push('I.1: Zero experimental lesson leakage, real L4/L5 active & g1_u0_l6 locked before test injection');
      await ctx.close();
    }

    /* TEST 2: Full Lifecycle, AGENTS.md 2-Level Error Scaffolding, Immediate Assisted Persistence, noHints Errors, Audio & Timer Cleanup */
    {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);
      await installSpeechSpy(page);

      await page.goto(`${baseUrl}/index.html?view=g1_u0_sections`, { waitUntil: 'load' });
      await page.addScriptTag({ path: REF_SAMPLE_PATH });

      const mountedInfo = await page.evaluate(() => {
        const inst = window.createGrade1ReferenceSampleLesson({
          curriculumId: 'g1_u0_l6',
          storeKey: 'u0RefSample',
          viewMode: 'g1_ref_sample'
        });
        window.showDuolingoMap(false);
        const ov = window.getGrade1OverviewData();
        const card = document.querySelector('.duo-lesson-row[data-curriculum-id="g1_u0_l6"]');
        return {
          registryKeys: window.G1LessonRegistry.list().map((e) => e.storeKey),
          overviewTotal: ov.total,
          hasCustomDigit6: window.G1DigitDefinitions.has('6'),
          cardUnlockedAfterRegister: Boolean(card && card.classList.contains('is-available') && !card.classList.contains('is-upcoming')),
          totalSlides: inst.facade.getTotalSlides()
        };
      });

      assert.equal(mountedInfo.registryKeys.includes('u0RefSample'), true);
      assert.equal(mountedInfo.overviewTotal, 77);
      assert.equal(mountedInfo.hasCustomDigit6, true);
      assert.equal(mountedInfo.cardUnlockedAfterRegister, true);
      assert.equal(mountedInfo.totalSlides, 4);

      // Click dynamically activated card -> opens reference sample
      await page.locator('.duo-lesson-row[data-curriculum-id="g1_u0_l6"]').click();
      await page.locator('#g1-ref-sample-view').waitFor({ state: 'visible' });
      assert.equal((await page.locator('#g1rs-slide-badge').textContent()).trim(), '1 / 4');

      // Stage 1 must be hidden until Stage 0 ball collection completes (AGENTS.md Rule 3.4)
      assert.equal(await page.locator('#g1rs-answer-stage').count(), 0);

      // Pointer drag token -> drop box
      const tkBox = await page.locator('#g1rs-token-ball').boundingBox();
      const drBox = await page.locator('#g1rs-drop-box').boundingBox();
      await page.mouse.move(tkBox.x + tkBox.width / 2, tkBox.y + tkBox.height / 2);
      await page.mouse.down();
      await page.mouse.move(drBox.x + drBox.width / 2, drBox.y + drBox.height / 2, { steps: 10 });
      await page.mouse.up();
      await page.waitForTimeout(80);

      // Attempt 1 (Initial): Clean mental workspace + optional help toggle; NO visual helper open & NO guided choice chips!
      assert.equal(await page.locator('#g1rs-attempt1-bar').count(), 1);
      assert.equal(await page.locator('#g1rs-opt-help-btn').count(), 1);
      assert.equal(await page.locator('#g1rs-visual-helper').count(), 0);
      assert.equal(await page.locator('#g1rs-diag-box').count(), 0);
      assert.equal(await page.locator('#g1rs-cards-slot [data-num-choice]').count(), 0);

      // Increment mental counter to wrong value 2 and submit -> ERROR 1
      await page.locator('#g1rs-count-plus').click();
      await page.locator('#g1rs-count-plus').click();
      await page.locator('#g1rs-primary-btn').click();
      await page.waitForTimeout(170);

      // Error 1 MUST auto-open visual helper + diagnostic message, persist assisted immediately, and keep choice chips hidden!
      assert.equal(await page.locator('#g1rs-feedback').getAttribute('data-tone'), 'hint');
      assert.equal(await page.locator('#g1rs-visual-helper[data-open="true"]').count(), 1);
      assert.equal(await page.locator('#g1rs-diag-box[data-open="true"]').count(), 1);
      assert.equal(await page.locator('#g1rs-cards-slot [data-num-choice]').count(), 0);
      const err1Persisted = await page.evaluate(() => {
        const raw = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
        return raw.grade1?.u0RefSample?.slideRecords?.g1_ref_s1_explore?.data;
      });
      assert.equal(err1Persisted.assisted, true, 'Assisted flag must persist immediately on Error 1 visual helper');
      assert.equal(err1Persisted.visualHelperOpen, true);

      // Submit another wrong value 3 -> ERROR 2
      await page.locator('#g1rs-count-plus').click();
      await page.locator('#g1rs-primary-btn').click();
      await page.waitForTimeout(170);

      // Error 2+ MUST keep visual helper open AND auto-reveal 4 guided choice chips via G1NumberCards!
      assert.equal(await page.locator('#g1rs-visual-helper[data-open="true"]').count(), 1);
      assert.equal(await page.locator('#g1rs-diag-box[data-open="true"]').count(), 1);
      assert.equal(await page.locator('#g1rs-cards-slot [data-num-choice]').count(), 4);

      // Test mid-slide reload BEFORE solving: Error 1 visual helper + Error 2 guided choices + assisted state MUST survive reload!
      await page.reload({ waitUntil: 'load' });
      await page.addScriptTag({ path: REF_SAMPLE_PATH });
      await page.evaluate(() => {
        window.createGrade1ReferenceSampleLesson({ curriculumId: 'g1_u0_l6', storeKey: 'u0RefSample', viewMode: 'g1_ref_sample' });
        window.openGrade1Lesson('u0RefSample', { fromUserGesture: true });
      });
      await page.waitForTimeout(100);
      assert.equal(await page.locator('#g1rs-visual-helper[data-open="true"]').count(), 1, 'Visual helper must stay open on resume');
      assert.equal(await page.locator('#g1rs-diag-box[data-open="true"]').count(), 1);
      assert.equal(await page.locator('#g1rs-cards-slot [data-num-choice]').count(), 4, 'Guided chips must stay visible on resume');

      // Pick wrong chip 2 -> aria-invalid, then solve with chip 1 -> completed_assisted
      await page.locator('#g1rs-cards-slot [data-num-choice="2"]').click();
      await page.locator('#g1rs-primary-btn').click();
      await page.waitForTimeout(170);
      assert.equal(await page.locator('#g1rs-cards-slot [data-num-choice="2"]').getAttribute('aria-invalid'), 'true');
      await page.locator('#g1rs-cards-slot [data-num-choice="1"]').click();
      await page.locator('#g1rs-primary-btn').click();
      await page.waitForTimeout(170);
      assert.equal(await page.locator('#g1rs-feedback').getAttribute('data-tone'), 'correct');
      assert.equal(await page.locator('#g1rs-progress-track').getAttribute('aria-valuenow'), '25');
      const s1Done = await page.evaluate(() => window.getGrade1LessonStore('u0RefSample').slideRecords.g1_ref_s1_explore);
      assert.equal(s1Done.status, 'completed_assisted');
      assert.equal(s1Done.assisted, true);

      // Probe timer/RAF/resize cleanup + mid-speech cancel on Slide 1 -> Slide 2 transition
      const audioAndProbeBefore = await page.evaluate(() => {
        window.G1Audio.setMuted(true);
        document.getElementById('g1rs-speak-btn').click();
        return {
          unmuted: !window.G1Audio.isMuted(),
          spokenCount: window.__iSpeechLog.length,
          cancelsBeforeNav: window.__iCancelCount,
          probeBeforeNav: { ...window.__g1RefProbe }
        };
      });
      assert.equal(audioAndProbeBefore.unmuted, true);
      assert.equal(audioAndProbeBefore.spokenCount > 0, true);

      // Leave Slide 1 -> checks cancel + timer/RAF/listener teardown!
      await page.locator('#g1rs-primary-btn').click(); // -> Slide 2
      await page.waitForTimeout(220);
      const afterNavChecks = await page.evaluate(() => {
        const snapshot = { ...window.__g1RefProbe };
        window.dispatchEvent(new Event('resize'));
        return {
          cancelsAfterNav: window.__iCancelCount,
          isSpeaking: window.G1Audio.isSpeaking(),
          probeSnapshot: snapshot,
          probeAfterResize: { ...window.__g1RefProbe }
        };
      });
      assert.equal(afterNavChecks.cancelsAfterNav > audioAndProbeBefore.cancelsBeforeNav, true, 'speechSynthesis.cancel must run on slide switch');
      assert.equal(afterNavChecks.isSpeaking, false);
      assert.equal(afterNavChecks.probeSnapshot.cleanupCount >= 1, true, 'addCleanup hook did not run');
      assert.equal(afterNavChecks.probeAfterResize.resizeHits, afterNavChecks.probeSnapshot.resizeHits, 'Window resize listener leaked after leaving slide!');

      // Double-check no RAF/timer ticked over another 200ms wait on Slide 2
      const probeT0 = afterNavChecks.probeAfterResize;
      await page.waitForTimeout(200);
      const probeT1 = await page.evaluate(() => ({ ...window.__g1RefProbe }));
      assert.equal(probeT1.rafTicks, probeT0.rafTicks, 'RAF leaked after leaving Slide 1');
      assert.equal(probeT1.timeoutFired, probeT0.timeoutFired, 'Timeout leaked after leaving Slide 1');

      // Slide 2: G1DigitTracer guided '6' -> pass
      assert.equal((await page.locator('#g1rs-slide-badge').textContent()).trim(), '2 / 4');
      const svgBox = await page.locator('#g1rs-tracer-host .g1n-tracer-svg').boundingBox();
      const pts = [
        [154, 52], [112, 76], [84, 120], [82, 162], [120, 192], [158, 160], [128, 122], [86, 136]
      ].map(([vx, vy]) => [svgBox.x + (vx / 240) * svgBox.width, svgBox.y + (vy / 240) * svgBox.height]);
      await page.mouse.move(pts[0][0], pts[0][1]);
      await page.mouse.down();
      for (let i = 1; i < pts.length; i += 1) await page.mouse.move(pts[i][0], pts[i][1], { steps: 3 });
      await page.mouse.up();
      await page.waitForTimeout(160);
      await page.locator('#g1rs-primary-btn').click();
      await page.waitForTimeout(120);
      assert.equal(await page.locator('#g1rs-feedback').getAttribute('data-tone'), 'correct');
      assert.equal(await page.locator('#g1rs-progress-track').getAttribute('aria-valuenow'), '50');

      // Slide 3: noHints independent tier -> test ACTUAL wrong strokes (Err1 & Err2) do NOT reveal auto-help or choice chips!
      await page.locator('#g1rs-next-slide').click();
      await page.waitForTimeout(100);
      assert.equal((await page.locator('#g1rs-slide-badge').textContent()).trim(), '3 / 4');
      assert.equal(await page.locator('#g1rs-tracer-host .g1n-tracer-board').getAttribute('data-tier'), 'independent');

      const box3 = await page.locator('#g1rs-tracer-host .g1n-tracer-svg').boundingBox();
      for (const wrongOffset of [0, 1]) {
        // Draw short/off-track stroke on right bottom edge away from waypoints
        const sx = box3.x + box3.width * (0.82 - wrongOffset * 0.02);
        const sy = box3.y + box3.height * 0.84;
        await page.mouse.move(sx, sy);
        await page.mouse.down();
        await page.mouse.move(sx - 20, sy, { steps: 4 });
        await page.mouse.up();
        await page.waitForTimeout(80);
        await page.locator('#g1rs-primary-btn').click();
        await page.waitForTimeout(120);
        assert.equal(await page.locator('#g1rs-feedback').getAttribute('data-tone'), 'hint');
        const gOp = await page.evaluate(() => Number(getComputedStyle(document.querySelector('#g1rs-tracer-host .g1n-guide-layer')).opacity));
        assert.equal(gOp, 0, `noHints Slide 3 leaked guide after error ${wrongOffset + 1}`);
        assert.equal(await page.locator('#g1rs-visual-helper').count(), 0);
        assert.equal(await page.locator('.g1n-cards-row').count(), 0);
      }

      // Reload at Slide 3 -> confirms lastSlideIndex=2 & completed=2 resume cleanly
      await page.reload({ waitUntil: 'load' });
      await page.addScriptTag({ path: REF_SAMPLE_PATH });
      const resumed = await page.evaluate(() => {
        window.createGrade1ReferenceSampleLesson({ curriculumId: 'g1_u0_l6', storeKey: 'u0RefSample', viewMode: 'g1_ref_sample' });
        const st = window.getGrade1LessonStore('u0RefSample');
        window.openGrade1Lesson('u0RefSample', { fromUserGesture: true });
        return {
          lastIdx: st.lastSlideIndex,
          completedLen: st.completedSlides.length,
          badge: document.getElementById('g1rs-slide-badge').textContent.trim()
        };
      });
      assert.equal(resumed.lastIdx, 2);
      assert.equal(resumed.completedLen, 2);
      assert.equal(resumed.badge, '3 / 4');

      // Exit cleanly -> speech cancel & closed
      const cancelBeforeExit = await page.evaluate(() => {
        document.getElementById('g1rs-speak-btn').click();
        return window.__iCancelCount;
      });
      await page.locator('#g1rs-exit-btn').click();
      await page.waitForTimeout(100);
      assert.equal(await page.evaluate((prev) => window.__iCancelCount > prev, cancelBeforeExit), true);
      assert.equal(errors.length, 0, `Lifecycle errors: ${errors.join('; ')}`);
      report.checks.lifecycleAndScaffolding = { mountedInfo, err1Persisted, s1Done, afterNavChecks, resumed };
      passed.push('I.2: AGENTS.md 2-Level Error Scaffolding, Immediate Assist Resume, noHints Errors, Audio & Timer Cleanup');
      await ctx.close();
    }

    /* TEST 3: All 6 Viewports x 4 Slides (24 Matrix Rows) + Zoom 125% + Error-2 Narrow Layout + Tap/Space/Enter/Arrows/Esc + axe + Grade 5 Open */
    {
      const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);
      await installSpeechSpy(page);

      await page.goto(`${baseUrl}/index.html?view=g1_u0_sections`, { waitUntil: 'load' });
      await page.addScriptTag({ path: REF_SAMPLE_PATH });
      await page.evaluate(() => {
        window.__refInst = window.createGrade1ReferenceSampleLesson({
          curriculumId: 'g1_u0_l6',
          storeKey: 'u0RefSample',
          viewMode: 'g1_ref_sample'
        });
      });

      const matrix24 = await auditAuthoringContractOnLivePage(page, {
        storeKey: 'u0RefSample',
        hostId: 'g1-ref-sample-view',
        viewMode: 'g1_ref_sample',
        totalSlides: 4,
        primaryBtnId: 'g1rs-primary-btn'
      });
      assert.equal(matrix24.length, 24);

      // Actual touch Tap-then-Tap fallback + Error 2 compact 320px layout verification (overlap/44px/scroll check)
      await page.setViewportSize({ width: 320, height: 568 });
      await page.evaluate(() => window.openGrade1Lesson('u0RefSample', { slideIndex: 0, fromUserGesture: true }));
      await page.waitForTimeout(80);
      await page.locator('#g1rs-token-ball').tap();
      assert.equal(await page.locator('#g1rs-token-ball').getAttribute('data-selected'), 'true', 'Tap-then-tap select failed');
      await page.locator('#g1rs-drop-box').tap();
      await page.waitForTimeout(80);
      assert.equal(await page.locator('#g1rs-drop-box').getAttribute('data-collected'), 'true', 'Tap-then-tap drop failed');

      // Trigger Err1 (count=2) -> Err2 (count=3) on 320x568 and verify 4 chips + diag box have ZERO overflow/overlap/<44px
      await page.locator('#g1rs-count-plus').tap();
      await page.locator('#g1rs-count-plus').tap();
      await page.locator('#g1rs-primary-btn').tap();
      await page.waitForTimeout(160);
      await page.locator('#g1rs-count-plus').tap();
      await page.locator('#g1rs-primary-btn').tap();
      await page.waitForTimeout(160);
      const err2Compact320 = await page.evaluate(() => {
        const html = document.documentElement;
        const chips = Array.from(document.querySelectorAll('#g1rs-cards-slot [data-num-choice]'));
        const minChip = chips.length
          ? Math.min(...chips.map((c) => Math.min(c.getBoundingClientRect().width, c.getBoundingClientRect().height)))
          : 0;
        const btns = Array.from(document.querySelectorAll('#g1-ref-sample-view button')).filter((el) => {
          const st = getComputedStyle(el);
          return st.display !== 'none' && el.offsetParent !== null && el.getBoundingClientRect().width > 0.5;
        });
        let overlapCount = 0;
        for (let i = 0; i < btns.length; i += 1) {
          for (let j = i + 1; j < btns.length; j += 1) {
            const a = btns[i].getBoundingClientRect();
            const b = btns[j].getBoundingClientRect();
            const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            if (ox > 3 && oy > 3) overlapCount += 1;
          }
        }
        return {
          chipCount: chips.length,
          minChipPx: Math.round(minChip * 10) / 10,
          overlapCount,
          overflowPx: Math.max(0, html.scrollWidth - window.innerWidth),
          scrollRatio: Number((html.scrollHeight / window.innerHeight).toFixed(2))
        };
      });
      assert.equal(err2Compact320.chipCount, 4);
      assert.equal(err2Compact320.minChipPx >= 43.5, true, `Small Error 2 chip at 320px: ${err2Compact320.minChipPx}`);
      assert.equal(err2Compact320.overlapCount, 0);
      assert.equal(err2Compact320.overflowPx, 0);
      assert.equal(err2Compact320.scrollRatio <= 1.35, true);

      // Zoom 125% check at 320px (with Error 2 open AND on Slide 2 DigitTracer)
      const zoom125 = [];
      for (const slideIdx of [0, 1]) {
        if (slideIdx === 1) {
          await page.evaluate(() => window.openGrade1Lesson('u0RefSample', { slideIndex: 1, fromUserGesture: true }));
          await page.waitForTimeout(80);
        }
        const z = await page.evaluate((s) => {
          document.documentElement.style.fontSize = '125%';
          void document.documentElement.offsetHeight;
          const ov = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
          const clipped = Array.from(document.querySelectorAll('#g1-ref-sample-view button')).filter((b) => {
            const st = getComputedStyle(b);
            return st.display !== 'none' && b.offsetParent !== null && st.overflowX === 'hidden' && b.scrollWidth > b.clientWidth + 2;
          }).length;
          document.documentElement.style.fontSize = '';
          return { slide: s + 1, overflowPx: ov, clipped };
        }, slideIdx);
        assert.equal(z.overflowPx, 0, `Zoom 125% overflow on slide ${z.slide}`);
        assert.equal(z.clipped, 0, `Zoom 125% clipped buttons on slide ${z.slide}`);
        zoom125.push(z);
      }

      // Keyboard Tab :focus-visible + Space / Enter / ArrowLeft / ArrowRight / Escape
      await page.evaluate(() => {
        localStorage.removeItem('rihlat_almalayeen_state_v1');
        window.__refInst.facade.resetProgress();
        window.openGrade1Lesson('u0RefSample', { slideIndex: 0, fromUserGesture: true });
      });
      await page.waitForTimeout(80);
      const kbSeen = [];
      for (let t = 0; t < 12; t += 1) {
        await page.keyboard.press('Tab');
        await page.waitForTimeout(80);
        const f = await page.evaluate(() => {
          const el = document.activeElement;
          if (!el || el === document.body) return null;
          const st = getComputedStyle(el);
          const nat = (parseFloat(st.outlineWidth) > 0 && st.outlineStyle !== 'none') || (st.boxShadow && st.boxShadow !== 'none');
          const ring = el.querySelector('.g1n-hit-ring');
          const svgRing = ring && Number(getComputedStyle(ring).opacity) > 0 && getComputedStyle(ring).stroke !== 'rgba(0, 0, 0, 0)';
          return { id: el.id || el.tagName, ok: Boolean(nat || svgRing) };
        });
        if (f) {
          assert.equal(f.ok, true, `Missing focus-visible ring on ${f.id}`);
          kbSeen.push(f.id);
        }
      }
      assert.equal(kbSeen.includes('g1rs-token-ball'), true);
      assert.equal(kbSeen.includes('g1rs-drop-box'), true);

      // Space activation fallback on #g1rs-token-ball
      await page.locator('#g1rs-token-ball').focus();
      await page.keyboard.press('Space');
      await page.waitForTimeout(80);
      assert.equal(await page.locator('#g1rs-drop-box').getAttribute('data-collected'), 'true', 'Space keyboard fallback failed');

      // Reset & Enter activation fallback on #g1rs-token-ball + Arrow navigation + Escape exit
      await page.evaluate(() => {
        window.__refInst.facade.resetProgress();
        window.openGrade1Lesson('u0RefSample', { slideIndex: 0, fromUserGesture: true });
      });
      await page.waitForTimeout(80);
      await page.locator('#g1rs-token-ball').focus();
      await page.keyboard.press('Enter');
      await page.waitForTimeout(80);
      assert.equal(await page.locator('#g1rs-drop-box').getAttribute('data-collected'), 'true', 'Enter keyboard fallback failed');

      await page.keyboard.press('ArrowLeft');
      await page.waitForTimeout(80);
      assert.equal((await page.locator('#g1rs-slide-badge').textContent()).trim(), '2 / 4', 'ArrowLeft nav failed');
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(80);
      assert.equal((await page.locator('#g1rs-slide-badge').textContent()).trim(), '1 / 4', 'ArrowRight nav failed');

      // axe-core across all 4 slides
      await page.setViewportSize({ width: 390, height: 844 });
      await page.addScriptTag({ path: AXE_PATH });
      const axeViolations = [];
      for (let s = 0; s < 4; s += 1) {
        await page.evaluate((idx) => window.openGrade1Lesson('u0RefSample', { slideIndex: idx, fromUserGesture: true }), s);
        await page.waitForTimeout(80);
        const res = await page.evaluate(async () => {
          const r = await window.axe.run(document.getElementById('g1-ref-sample-view'), {
            runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }
          });
          return r.violations;
        });
        if (res.length) axeViolations.push({ slide: s + 1, violations: res });
      }
      assert.equal(axeViolations.length, 0, `axe violations: ${JSON.stringify(axeViolations)}`);

      // Keyboard Escape exit closes cleanly
      await page.keyboard.press('Escape');
      await page.waitForTimeout(80);
      assert.equal(await page.evaluate(() => window.__refInst.facade.isOpen()), false);
      assert.equal(await page.evaluate(() => document.body.dataset.view), 'map');

      // Zero-trace teardown + open L1 + ACTUALLY open Grade 5 Lesson 1 after teardown!
      const cleanAfter = await page.evaluate(() => {
        window.__refInst.teardown();
        window.openGrade1PositionLesson({ fromUserGesture: true });
        const l1Open = window.G1PositionLesson.isOpen();
        window.showDuolingoMap(false);
        return {
          regAfter: window.G1LessonRegistry.list().map((e) => e.storeKey),
          hasDigit6After: window.G1DigitDefinitions.has('6'),
          hasHostAfter: Boolean(document.getElementById('g1-ref-sample-view')),
          l1OpenWorked: l1Open
        };
      });
      assert.deepEqual(cleanAfter.regAfter, ['u0Lesson1', 'u0Lesson2', 'u0Lesson3', 'u0Lesson4', 'u0Lesson5']);
      assert.equal(cleanAfter.hasDigit6After, true);
      assert.equal(cleanAfter.hasHostAfter, false);
      assert.equal(cleanAfter.l1OpenWorked, true);

      // Navigate to & open Grade 5 Unit 1 Lesson 1 and verify it opens cleanly with 0 errors
      await page.locator('#duo-grade-btn-grade5').click();
      await page.locator('#duo-unit-btn-g5_u1').click();
      await page.locator('.duo-lesson-row[data-curriculum-id="lesson1"]').click();
      await page.locator('#duo-lesson-wrap').waitFor({ state: 'visible' });
      const g5Opened = await page.evaluate(() => {
        const wrap = document.getElementById('duo-lesson-wrap');
        return Boolean(wrap && !wrap.hidden && getComputedStyle(wrap).display !== 'none');
      });
      assert.equal(g5Opened, true, 'Grade 5 Lesson 1 failed to open after teardown');

      assert.equal(errors.length, 0, `Matrix/a11y/cleanup/G5 errors: ${errors.join('; ')}`);
      report.checks.matrixAndIsolation = {
        matrixCount: matrix24.length,
        matrix24,
        err2Compact320,
        zoom125,
        kbIds: kbSeen,
        axeViolations: 0,
        cleanAfter,
        g5Lesson1Opened: g5Opened
      };
      passed.push('I.3: 24-row (4x6) Matrix, Zoom 125%, Tap+Space+Enter+Arrows+Esc, axe-core 0, Zero-trace Teardown & Grade 5 Open');
      await ctx.close();
    }

    assert.equal(notFoundUrls.length, 0, `404 URLs: ${notFoundUrls.join(', ')}`);
  } finally {
    await browser.close();
    server.close();
  }

  const evidencePath = path.join(ARTIFACT_SCRATCH, 'authoring-contract-evidence.json');
  fs.writeFileSync(evidencePath, JSON.stringify(report, null, 2));
  passed.forEach((line) => console.log('PASS:', line));
  console.log(`\nStage I Contract Summary: ${passed.length} / ${passed.length} passed (matrix24=${report.checks.matrixAndIsolation.matrixCount} rows)`);
  console.log('Evidence file:', evidencePath);
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
