import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const ARTIFACT_SCRATCH =
  'C:\\Users\\user\\.gemini\\antigravity\\brain\\da0a4134-04e8-4e8d-952d-593827c49c34\\scratch';
const VISUAL_DIR = path.join(ARTIFACT_SCRATCH, 'g-visual');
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
      if (urlPath === '/solo-audio-test.html') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        return res.end('<!doctype html><html><head><meta charset="utf-8"></head><body><script src="/js/grade1/core/audio-voice.js"></script></body></html>');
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

async function captureCardsRow(page, name) {
  await page.evaluate(async () => {
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
  });
  await page.waitForTimeout(350);
  const outPng = path.join(MODE === 'before' ? BEFORE_DIR : AFTER_DIR, `${name}.png`);
  await page.screenshot({ path: outPng, animations: 'disabled' });
  const domSnap = await page.evaluate(() => {
    const row = document.querySelector('.g1n-cards-row[role="group"]');
    return {
      overflowPx: Math.max(0, document.documentElement.scrollWidth - window.innerWidth),
      cardsHtml: row ? row.outerHTML : '',
      ariaLabel: row ? row.getAttribute('aria-label') : '',
      buttons: row
        ? Array.from(row.querySelectorAll('button')).map((b) => ({
            choice: b.getAttribute('data-num-choice'),
            selected: b.getAttribute('data-selected'),
            pressed: b.getAttribute('aria-pressed'),
            invalid: b.getAttribute('aria-invalid') || '',
            state: b.getAttribute('data-state') || '',
            ariaLabel: b.getAttribute('aria-label')
          }))
        : []
    };
  });
  fs.writeFileSync(path.join(MODE === 'before' ? BEFORE_DIR : AFTER_DIR, `${name}.json`), JSON.stringify(domSnap, null, 2));
  return { outPng, domSnap };
}

async function installVoiceTestMock(page) {
  await page.addInitScript(() => {
    window.__gVoiceUsed = [];
    const mockVoices = [
      { lang: 'ar-SA', name: 'Local Arabic Saudi', voiceURI: 'sa-local', localService: true },
      { lang: 'ar-JO', name: 'Google Arabic Jordan Natural', voiceURI: 'jo-nat', localService: false },
      { lang: 'en-US', name: 'English US', voiceURI: 'en', localService: true }
    ];
    const mockSynth = {
      speaking: false,
      pending: false,
      paused: false,
      getVoices() {
        return mockVoices;
      },
      cancel() {},
      speak(u) {
        window.__gVoiceUsed.push(u && u.voice ? u.voice.name : null);
        setTimeout(() => {
          if (u && typeof u.onend === 'function') u.onend();
        }, 10);
      },
      addEventListener() {},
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
      this.voice = null;
    };
  });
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
    await testCase('G NumberCards Visual & DOM/ARIA snapshot parity (L2 S1 wrong, L3 S5 selected, L2 S7 compact)', async () => {
      const report = [];

      // 1) L2 S1 wrong state on card choice
      {
        const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        const errors = attachErrorCollectors(page);
        await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=1`, { waitUntil: 'networkidle' });
        await page.locator('.g1n-butterfly-group[data-color="yellow"]').first().click();
        await page.locator('.g1n-flower-drop').first().click();
        await page.locator('#g1n-bf-cards-slot [data-num-choice="2"]').click();
        await page.locator('#g1n-primary-btn').click();
        const snap = await captureCardsRow(page, 'g-l2-s1-wrong-360');
        assert.equal(snap.domSnap.overflowPx, 0);
        assert.ok(snap.domSnap.cardsHtml.includes('data-num-choice="1"'));
        assert.equal(errors.length, 0);
        if (MODE === 'after') {
          const prev = JSON.parse(fs.readFileSync(path.join(BEFORE_DIR, 'g-l2-s1-wrong-360.json'), 'utf8'));
          assert.equal(snap.domSnap.cardsHtml, prev.cardsHtml);
          assert.deepEqual(snap.domSnap.buttons, prev.buttons);
          const cmp = await comparePngs(browser, path.join(BEFORE_DIR, 'g-l2-s1-wrong-360.png'), snap.outPng);
          assert.ok(cmp.ratio <= 0.5, `g-l2-s1-wrong-360 pixel diff=${cmp.ratio}%`);
          report.push(`g-l2-s1-wrong-360=${cmp.ratio}%`);
        } else {
          report.push('g-l2-s1-wrong-360=captured');
        }
        await ctx.close();
      }

      // 2) L3 S5 listening cards
      {
        const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        const errors = attachErrorCollectors(page);
        await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=5`, { waitUntil: 'networkidle' });
        await page.locator('#g1n3-primary-btn').click();
        await page.locator('.g1n-cards-row [data-num-choice="4"]').click();
        const snap = await captureCardsRow(page, 'g-l3-s5-selected-390');
        assert.equal(snap.domSnap.overflowPx, 0);
        assert.ok(snap.domSnap.cardsHtml.includes('data-num-choice="4"'));
        assert.equal(errors.length, 0);
        if (MODE === 'after') {
          const prev = JSON.parse(fs.readFileSync(path.join(BEFORE_DIR, 'g-l3-s5-selected-390.json'), 'utf8'));
          assert.equal(snap.domSnap.cardsHtml, prev.cardsHtml);
          assert.deepEqual(snap.domSnap.buttons, prev.buttons);
          const cmp = await comparePngs(browser, path.join(BEFORE_DIR, 'g-l3-s5-selected-390.png'), snap.outPng);
          assert.ok(cmp.ratio <= 0.5, `g-l3-s5-selected-390 pixel diff=${cmp.ratio}%`);
          report.push(`g-l3-s5-selected-390=${cmp.ratio}%`);
        } else {
          report.push('g-l3-s5-selected-390=captured');
        }
        await ctx.close();
      }

      // 3) L2 S7 compact 320px cards
      {
        const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        const errors = attachErrorCollectors(page);
        await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=7`, { waitUntil: 'networkidle' });
        for (let i = 0; i < 3; i += 1) {
          await page.waitForTimeout(160);
          await page.locator('#g1n-primary-btn').click();
        }
        await page.locator('#g1n-ant-choices [data-num-choice]').first().waitFor({ state: 'visible' });
        const snap = await captureCardsRow(page, 'g-l2-s7-cards-320');
        assert.equal(snap.domSnap.overflowPx, 0);
        assert.equal(errors.length, 0);
        if (MODE === 'after') {
          const prev = JSON.parse(fs.readFileSync(path.join(BEFORE_DIR, 'g-l2-s7-cards-320.json'), 'utf8'));
          assert.equal(snap.domSnap.cardsHtml, prev.cardsHtml);
          assert.deepEqual(snap.domSnap.buttons, prev.buttons);
          const cmp = await comparePngs(browser, path.join(BEFORE_DIR, 'g-l2-s7-cards-320.png'), snap.outPng);
          assert.ok(cmp.ratio <= 0.5, `g-l2-s7-cards-320 pixel diff=${cmp.ratio}%`);
          report.push(`g-l2-s7-cards-320=${cmp.ratio}%`);
        } else {
          report.push('g-l2-s7-cards-320=captured');
        }
        await ctx.close();
      }

      return report.join(', ');
    });

    await testCase('G Arabic Voice Selection Parity (Grade 1 Natural ar-JO/SA vs Grade 5 Local Score)', async () => {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);
      await installVoiceTestMock(page);
      await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });

      const vRes = await page.evaluate(() => {
        const g5Voice = window.pickArabicVoice();
        window.__gVoiceUsed = [];
        window.G1Audio.setMuted(false);
        window.G1Audio.speakArabic('واحد');
        const g1Voice = window.__gVoiceUsed[window.__gVoiceUsed.length - 1] || '';
        return {
          g5Name: g5Voice ? g5Voice.name : null,
          g1Voice
        };
      });
      assert.equal(vRes.g5Name, 'Local Arabic Saudi', 'Grade 5 default pickArabicVoice must preserve local ar-SA score priority');
      assert.equal(vRes.g1Voice, 'Google Arabic Jordan Natural', 'Grade 1 audio must preserve Natural ar-JO/ar-SA priority');
      assert.equal(errors.length, 0);
      await ctx.close();
      return 'Grade 1 & Grade 5 Arabic voice priorities preserved OK';
    });

    if (MODE === 'after') {
      await testCase('G Shared G1NumberCards Contract, Template Delegation & Shared getArabicVoices()', async () => {
        const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        const errors = attachErrorCollectors(page);
        await installVoiceTestMock(page);
        await page.goto(`${baseUrl}/index.html?view=g1_u0_sections`, { waitUntil: 'networkidle' });

        const check = await page.evaluate(() => {
          const NC = window.G1NumberCards;
          const htmlL2 = window.G1N123Templates1.renderNumCardsHtml([1, 2, 3], 2, { 1: 'wrong', 2: 'correct' });
          const htmlSharedL2 = NC.renderHtml([1, 2, 3], 2, { 1: 'wrong', 2: 'correct' });
          const htmlL3 = window.G1N45Templates1.renderNumCardsHtml3([3, 4, 5], 4, { 3: 'wrong' });
          const htmlSharedL3 = NC.renderHtml([3, 4, 5], 4, { 3: 'wrong' });
          const expectedExactL2 =
            '<div class="g1n-cards-row" role="group" aria-label="اختر العدد المناسب">' +
            '<button type="button" class="g1n-num-card g1n-interactive" data-num-choice="1" aria-pressed="false" data-selected="false" aria-invalid="true" data-state="wrong" aria-label="العدد 1 (واحد)"><bdi dir="ltr">1</bdi></button>' +
            '<button type="button" class="g1n-num-card g1n-interactive" data-num-choice="2" aria-pressed="true" data-selected="true" data-state="correct" aria-label="العدد 2 (اثنان)"><bdi dir="ltr">2</bdi></button>' +
            '<button type="button" class="g1n-num-card g1n-interactive" data-num-choice="3" aria-pressed="false" data-selected="false" aria-label="العدد 3 (ثلاثة)"><bdi dir="ltr">3</bdi></button>' +
            '</div>';
          const htmlFuture = NC.renderHtml([0, 6, 10, 12], 6, {});
          const arVoices = typeof window.getArabicVoices === 'function' ? window.getArabicVoices() : [];

          // Adversarial escaping check on custom options & special characters
          const maliciousHtml = NC.renderHtml(
            ['4" onclick="alert(1)', '<b>5</b>'],
            '<b>5</b>',
            { '<b>5</b>': 'ok"<tag>' },
            {
              ariaLabel: 'اختر "العدد" <1&2>',
              btnClass: 'extra-cls bad"onclick="alert(1)',
              words: { '<b>5</b>': { plain: 'خمسة "معدّل" & <اختبار>' } }
            }
          );
          const box = document.createElement('div');
          box.innerHTML = maliciousHtml;
          const rowEl = box.querySelector('.g1n-cards-row');
          const btns = Array.from(box.querySelectorAll('button'));

          // Standalone fallback inside live context with global pickArabicVoice & getArabicVoices deleted
          const savedPick = window.pickArabicVoice;
          const savedGetAr = window.getArabicVoices;
          delete window.pickArabicVoice;
          delete window.getArabicVoices;
          window.__gVoiceUsed = [];
          window.G1Audio.setMuted(false);
          window.G1Audio.speakArabic('تجربة مستقلة');
          const liveFallbackVoice = window.__gVoiceUsed[window.__gVoiceUsed.length - 1] || '';
          window.pickArabicVoice = savedPick;
          window.getArabicVoices = savedGetAr;

          return {
            isShared: Boolean(NC && NC.__isSharedService === true),
            l2Eq: htmlL2 === htmlSharedL2,
            exactLegacyMatch: htmlL2 === expectedExactL2,
            l3Eq: htmlL3 === htmlSharedL3,
            htmlFuture,
            arVoiceCount: arVoices.length,
            prefVoice: window.pickArabicVoice({ preferNatural: true })?.name || null,
            liveFallbackVoice,
            maliciousResult: {
              btnCount: btns.length,
              injectedElements: box.querySelectorAll('script, img, b').length,
              groupAria: rowEl ? rowEl.getAttribute('aria-label') : null,
              btn0Choice: btns[0] ? btns[0].getAttribute('data-num-choice') : null,
              btn0Onclick: btns[0] ? btns[0].getAttribute('onclick') : 'unexpected',
              btn0HasExtraCls: btns[0] ? btns[0].classList.contains('extra-cls') : false,
              btn1State: btns[1] ? btns[1].getAttribute('data-state') : null,
              btn1Aria: btns[1] ? btns[1].getAttribute('aria-label') : null,
              btn1Text: btns[1] ? btns[1].textContent : null
            }
          };
        });
        assert.equal(check.isShared, true);
        assert.equal(check.l2Eq, true);
        assert.equal(check.exactLegacyMatch, true, 'Legacy L2 card HTML must match character-for-character');
        assert.equal(check.l3Eq, true);
        assert.ok(check.htmlFuture.includes('العدد 0 (صفر)'));
        assert.ok(check.htmlFuture.includes('العدد 6 (ستة)'));
        assert.ok(check.htmlFuture.includes('العدد 10 (عشرة)'));
        assert.ok(check.htmlFuture.includes('العدد 12 (12)'));
        assert.equal(check.arVoiceCount, 2);
        assert.equal(check.prefVoice, 'Google Arabic Jordan Natural');
        assert.equal(check.liveFallbackVoice, 'Google Arabic Jordan Natural', 'Deleting global.pickArabicVoice must preserve Natural ar-JO/SA priority');
        assert.equal(check.maliciousResult.btnCount, 2);
        assert.equal(check.maliciousResult.injectedElements, 0, 'Escaping must prevent any injected DOM tags');
        assert.equal(check.maliciousResult.groupAria, 'اختر "العدد" <1&2>');
        assert.equal(check.maliciousResult.btn0Choice, '4" onclick="alert(1)');
        assert.equal(check.maliciousResult.btn0Onclick, null);
        assert.equal(check.maliciousResult.btn0HasExtraCls, true);
        assert.equal(check.maliciousResult.btn1State, 'ok"<tag>');
        assert.equal(check.maliciousResult.btn1Aria, 'العدد <b>5</b> (خمسة "معدّل" & <اختبار>)');
        assert.equal(check.maliciousResult.btn1Text, '<b>5</b>');
        assert.equal(errors.length, 0);
        await ctx.close();

        // Isolated standalone G1Audio load WITHOUT utils.js at all
        const ctxSolo = await browser.newContext();
        const pageSolo = await ctxSolo.newPage();
        const soloErrors = attachErrorCollectors(pageSolo);
        await pageSolo.addInitScript(() => {
          window.__soloSpoken = [];
          window.__soloVoices = [
            { lang: 'ar-EG', name: 'Plain Egyptian', localService: true },
            { lang: 'ar-SA', name: 'Local Arabic Saudi', localService: true },
            { lang: 'ar-JO', name: 'Google Arabic Jordan Natural', localService: false },
            { lang: 'en-US', name: 'English US', localService: true }
          ];
          const soloSynth = {
            speaking: false,
            pending: false,
            paused: false,
            getVoices: () => window.__soloVoices,
            cancel() {},
            speak(u) {
              window.__soloSpoken.push(u && u.voice ? u.voice.name : null);
              if (u && typeof u.onend === 'function') u.onend();
            },
            addEventListener() {},
            removeEventListener() {}
          };
          Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: soloSynth });
          window.SpeechSynthesisUtterance = function SoloUtt(t) {
            this.text = t;
            this.lang = 'ar-SA';
            this.voice = null;
          };
        });
        await pageSolo.goto(`${baseUrl}/solo-audio-test.html`, { waitUntil: 'networkidle' });
        const soloCheck = await pageSolo.evaluate(() => {
          const hasGlobalPick = typeof window.pickArabicVoice === 'function';
          window.G1Audio.setMuted(false);
          window.G1Audio.speakArabic('واحد');
          const tier1Voice = window.__soloSpoken[window.__soloSpoken.length - 1];

          window.__soloVoices = [
            { lang: 'ar-EG', name: 'Plain Egyptian', localService: true },
            { lang: 'ar-SA', name: 'Local Arabic Saudi', localService: true },
            { lang: 'ar-JO', name: 'Regular Arabic Jordan', localService: false }
          ];
          window.G1Audio.speakArabic('اثنان');
          const tier2Voice = window.__soloSpoken[window.__soloSpoken.length - 1];

          window.__soloVoices = [
            { lang: 'ar-EG', name: 'Plain Egyptian', localService: true },
            { lang: 'ar-SA', name: 'Local Arabic Saudi', localService: true }
          ];
          window.G1Audio.speakArabic('ثلاثة');
          const tier3Voice = window.__soloSpoken[window.__soloSpoken.length - 1];

          return { hasGlobalPick, tier1Voice, tier2Voice, tier3Voice };
        });
        assert.equal(soloCheck.hasGlobalPick, false, 'Standalone test must run without utils.js loaded');
        assert.equal(soloCheck.tier1Voice, 'Google Arabic Jordan Natural');
        assert.equal(soloCheck.tier2Voice, 'Regular Arabic Jordan');
        assert.equal(soloCheck.tier3Voice, 'Local Arabic Saudi');
        assert.equal(soloErrors.length, 0);
        await ctxSolo.close();

        return 'G1NumberCards escaping + legacy parity & standalone G1Audio fallback priority verified OK';
      });
    }

    assert.equal(notFoundUrls.length, 0, `Unexpected 404 URLs: ${notFoundUrls.join(', ')}`);
  } finally {
    await browser.close();
    server.close();
  }

  const passed = results.filter((r) => r.status === 'PASS').length;
  console.log(`\nG Summary (${MODE}): ${passed} / ${results.length} passed`);
  if (passed !== results.length) {
    process.exitCode = 1;
  }
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
