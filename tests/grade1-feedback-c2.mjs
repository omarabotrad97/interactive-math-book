import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const ROOT_DIR = process.cwd();
const ARTIFACT_SCRATCH =
  process.env.G1_C2_ARTIFACTS ||
  'C:\\Users\\user\\.gemini\\antigravity\\brain\\da0a4134-04e8-4e8d-952d-593827c49c34\\scratch\\c2-visual';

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

async function installSpeechSpy(ctx) {
  await ctx.addInitScript(() => {
    window.__c2SpeechLog = [];
    const fakeUtterance = function (text) {
      this.text = String(text || '');
      this.lang = 'ar';
      this.rate = 1;
      this.pitch = 1;
    };
    window.SpeechSynthesisUtterance = fakeUtterance;
    const fakeSynth = {
      speaking: false,
      pending: false,
      paused: false,
      getVoices() {
        return [{ name: 'Arabic Spy', lang: 'ar-SA', localService: true }];
      },
      addEventListener() {},
      removeEventListener() {},
      cancel() {
        this.speaking = false;
      },
      speak(utt) {
        const text = utt && utt.text ? String(utt.text) : '';
        window.__c2SpeechLog.push(text);
        this.speaking = true;
        setTimeout(() => {
          if (utt && typeof utt.onstart === 'function') utt.onstart();
          setTimeout(() => {
            this.speaking = false;
            if (utt && typeof utt.onend === 'function') utt.onend();
          }, 15);
        }, 5);
      }
    };
    try {
      Object.defineProperty(window, 'speechSynthesis', {
        configurable: true,
        value: fakeSynth
      });
    } catch (_) {
      window.speechSynthesis = fakeSynth;
    }
  });
}

async function readFeedbackDom(page, prefix) {
  return page.evaluate((p) => {
    const fb = document.getElementById(`${p}-feedback`);
    const textEl = document.getElementById(`${p}-feedback-text`);
    const iconEl = document.getElementById(`${p}-feedback-icon`);
    const actionRow = document.getElementById(`${p}-action-row`);
    const primaryBtn = document.getElementById(`${p}-primary-btn`);
    return {
      tone: fb ? fb.getAttribute('data-tone') : null,
      dataPop: fb ? fb.getAttribute('data-pop') : null,
      text: textEl ? textEl.textContent : null,
      iconHtml: iconEl ? iconEl.innerHTML.trim() : null,
      actionRowHidden: actionRow ? Boolean(actionRow.hidden) : null,
      primaryMode: primaryBtn ? primaryBtn.dataset.mode : null,
      primaryDisabled: primaryBtn ? Boolean(primaryBtn.disabled) : null
    };
  }, prefix);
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

async function captureFeedbackSnapshots(browser, baseUrl, modeLabel) {
  const outDir = path.join(ARTIFACT_SCRATCH, modeLabel);
  fs.mkdirSync(outDir, { recursive: true });
  const domSnaps = {};

  // L1 hint & correct
  {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errors = attachErrorCollectors(page);
    await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=1`, { waitUntil: 'networkidle' });
    await page.locator('#g1-monkey-ground').click();
    await settleAndShot(page, path.join(outDir, 'l1-hint-360.png'));
    domSnaps['l1-hint-360'] = await readFeedbackDom(page, 'g1');

    await page.locator('#g1-monkey-branch').click();
    await settleAndShot(page, path.join(outDir, 'l1-correct-360.png'));
    domSnaps['l1-correct-360'] = await readFeedbackDom(page, 'g1');
    assert.equal(errors.length, 0, `L1 shot errors: ${errors.join('; ')}`);
    await ctx.close();
  }

  // L2 hint & correct
  {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errors = attachErrorCollectors(page);
    await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=1`, { waitUntil: 'networkidle' });
    await page.locator('.g1n-butterfly-group[data-color="yellow"]').first().click();
    await page.locator('.g1n-flower-drop').first().click();
    await page.locator('#g1n-bf-cards-slot [data-num-choice="2"]').click();
    await page.locator('#g1n-primary-btn').click();
    await settleAndShot(page, path.join(outDir, 'l2-hint-360.png'));
    domSnaps['l2-hint-360'] = await readFeedbackDom(page, 'g1n');

    await page.locator('#g1n-primary-btn').click();
    await page.locator('#g1n-bf-cards-slot [data-num-choice="1"]').click();
    await page.locator('#g1n-primary-btn').click();
    await settleAndShot(page, path.join(outDir, 'l2-correct-360.png'));
    domSnaps['l2-correct-360'] = await readFeedbackDom(page, 'g1n');
    assert.equal(errors.length, 0, `L2 shot errors: ${errors.join('; ')}`);
    await ctx.close();
  }

  // L3 hint & correct
  {
    const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
    const page = await ctx.newPage();
    const errors = attachErrorCollectors(page);
    await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=1`, { waitUntil: 'networkidle' });
    for (let i = 0; i < 4; i++) {
      await page.locator('.g1n3-flower-item[data-flower-color="yellow"][data-picked="false"]').first().click();
    }
    await page.locator('#g1-numbers45-view [data-num-choice="5"]').click();
    await page.locator('#g1n3-primary-btn').click();
    await settleAndShot(page, path.join(outDir, 'l3-hint-360.png'));
    domSnaps['l3-hint-360'] = await readFeedbackDom(page, 'g1n3');

    await page.locator('#g1-numbers45-view [data-num-choice="4"]').click();
    await page.locator('#g1n3-primary-btn').click();
    await settleAndShot(page, path.join(outDir, 'l3-correct-360.png'));
    domSnaps['l3-correct-360'] = await readFeedbackDom(page, 'g1n3');
    assert.equal(errors.length, 0, `L3 shot errors: ${errors.join('; ')}`);
    await ctx.close();
  }

  fs.writeFileSync(path.join(outDir, 'feedback-dom.json'), JSON.stringify(domSnaps, null, 2));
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
    await testCase('C2 Visual & DOM/ARIA feedback snapshots', async () => {
      const snaps = await captureFeedbackSnapshots(browser, baseUrl, MODE);
      if (MODE === 'before') {
        return `Captured ${Object.keys(snaps).length} baseline feedback snapshots`;
      }
      const beforePath = path.join(ARTIFACT_SCRATCH, 'before', 'feedback-dom.json');
      assert.ok(fs.existsSync(beforePath), 'Missing before snapshots. Run --mode=before first.');
      const beforeDom = JSON.parse(fs.readFileSync(beforePath, 'utf8'));
      const diffs = [];
      for (const key of Object.keys(beforeDom)) {
        assert.deepEqual(snaps[key], beforeDom[key], `DOM feedback mismatch on ${key}`);
        const cmp = await comparePngFiles(
          browser,
          path.join(ARTIFACT_SCRATCH, 'before', `${key}.png`),
          path.join(ARTIFACT_SCRATCH, 'after', `${key}.png`)
        );
        assert.equal(cmp.sameSize, true, `${key} PNG dimension mismatch`);
        assert.ok(cmp.diffPct <= 0.5, `${key} visual diff=${cmp.diffPct}% (${cmp.diffPixels} px)`);
        diffs.push(`${key}=${cmp.diffPct}%`);
      }
      return `100% DOM/SVG icon parity + ${diffs.join(', ')}`;
    });

    await testCase('C2 L1 Feedback: data-pop, currentSpeakText update, strict speak===true, retry reset', async () => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      await installSpeechSpy(ctx);
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);

      await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=1`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(80);
      const initialPromptSpeak = await page.evaluate(() => window.__c2SpeechLog.slice());
      assert.ok(initialPromptSpeak.length >= 1, 'L1 should auto-speak prompt on open');

      // Wrong tap -> data-tone=hint, data-pop=play, currentSpeakText updated to hint
      await page.evaluate(() => { window.__c2SpeechLog.length = 0; });
      await page.locator('#g1-monkey-ground').click();
      await page.waitForTimeout(40);
      const hintDom = await readFeedbackDom(page, 'g1');
      assert.equal(hintDom.tone, 'hint');
      assert.equal(hintDom.dataPop, 'play');
      assert.ok(hintDom.text.length > 0);
      assert.ok(hintDom.iconHtml.includes('circle'), 'Hint SVG icon missing');
      assert.equal(hintDom.actionRowHidden, true);

      const hintSpoken = await page.evaluate(() => window.__c2SpeechLog.slice());
      assert.equal(hintSpoken[hintSpoken.length - 1], hintDom.text);

      // Clicking Speak re-speaks the updated feedback text in L1
      await page.evaluate(() => { window.__c2SpeechLog.length = 0; });
      await page.locator('#g1-speak-btn').click();
      await page.waitForTimeout(40);
      const respeakHint = await page.evaluate(() => window.__c2SpeechLog.slice());
      assert.equal(respeakHint[0], hintDom.text);

      // Correct tap -> data-tone=correct, data-pop=play, actionRow visible, currentSpeakText updated
      await page.evaluate(() => { window.__c2SpeechLog.length = 0; });
      await page.locator('#g1-monkey-branch').click();
      await page.waitForTimeout(40);
      const correctDom = await readFeedbackDom(page, 'g1');
      assert.equal(correctDom.tone, 'correct');
      assert.equal(correctDom.dataPop, 'play');
      assert.ok(correctDom.iconHtml.includes('path'), 'Success SVG icon missing');
      assert.equal(correctDom.actionRowHidden, false);

      // Clicking retry resets feedback tone & data-pop to idle
      await page.locator('#g1-retry-btn').click();
      const idleDom = await readFeedbackDom(page, 'g1');
      assert.equal(idleDom.tone, 'idle');
      assert.equal(idleDom.dataPop, 'idle');
      assert.equal(idleDom.text, '');
      assert.equal(idleDom.iconHtml, '');
      assert.equal(idleDom.actionRowHidden, true);

      assert.equal(errors.length, 0, `L1 errors: ${errors.join('; ')}`);
      await ctx.close();
      return 'data-pop, currentSpeakText update, speak button replay & retry reset OK';
    });

    await testCase('C2 L2 Feedback: no data-pop, prompt preserved for Speak button, primary CTA untouched', async () => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      await installSpeechSpy(ctx);
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);

      await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=1`, { waitUntil: 'networkidle' });
      const initDom = await readFeedbackDom(page, 'g1n');
      assert.equal(initDom.tone, 'idle');
      assert.equal(initDom.dataPop, null, 'L2 must not set data-pop');
      assert.ok(initDom.text.length > 0, 'L2 S1 initializes idle helper text');

      // Wrong answer -> hint spoken, data-pop remains null, CTA becomes retry
      await page.locator('.g1n-butterfly-group[data-color="yellow"]').first().click();
      await page.locator('.g1n-flower-drop').first().click();
      const step1PromptText = (await page.locator('#g1n-prompt').textContent()).trim();
      await page.locator('#g1n-bf-cards-slot [data-num-choice="2"]').click();
      await page.evaluate(() => { window.__c2SpeechLog.length = 0; });
      await page.locator('#g1n-primary-btn').click();
      await page.waitForTimeout(40);
      const hintDom = await readFeedbackDom(page, 'g1n');
      assert.equal(hintDom.tone, 'hint');
      assert.equal(hintDom.dataPop, null);
      assert.equal(hintDom.primaryMode, 'retry');
      assert.ok((await page.evaluate(() => window.__c2SpeechLog[0])) === hintDom.text);

      // Clicking Speak in L2 must speak step1PromptText (NOT feedback text)
      await page.evaluate(() => { window.__c2SpeechLog.length = 0; });
      await page.locator('#g1n-speak-btn').click();
      await page.waitForTimeout(40);
      const l2SpeakText = await page.evaluate(() => window.__c2SpeechLog[0]);
      assert.equal(l2SpeakText, step1PromptText, 'L2 speak button must preserve active prompt');
      assert.notEqual(l2SpeakText, hintDom.text);

      // Correct answer
      await page.locator('#g1n-primary-btn').click();
      await page.locator('#g1n-bf-cards-slot [data-num-choice="1"]').click();
      await page.locator('#g1n-primary-btn').click();
      const correctDom = await readFeedbackDom(page, 'g1n');
      assert.equal(correctDom.tone, 'correct');
      assert.equal(correctDom.dataPop, null);
      assert.equal(correctDom.primaryMode, 'continue');

      assert.equal(errors.length, 0, `L2 errors: ${errors.join('; ')}`);
      await ctx.close();
      return 'No data-pop, prompt preserved after feedback, CTA preserved OK';
    });

    await testCase('C2 L3 Feedback: no data-pop, prompt preserved, screen-change reset clears stale feedback', async () => {
      const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true });
      await installSpeechSpy(ctx);
      const page = await ctx.newPage();
      const errors = attachErrorCollectors(page);

      await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=1`, { waitUntil: 'networkidle' });
      for (let i = 0; i < 4; i++) {
        await page.locator('.g1n3-flower-item[data-flower-color="yellow"][data-picked="false"]').first().click();
      }
      const promptStep1 = (await page.locator('#g1n3-prompt').textContent()).trim();
      await page.locator('#g1-numbers45-view [data-num-choice="5"]').click();
      await page.locator('#g1n3-primary-btn').click();
      await page.waitForTimeout(40);
      const hintDom = await readFeedbackDom(page, 'g1n3');
      assert.equal(hintDom.tone, 'hint');
      assert.equal(hintDom.dataPop, null);
      assert.ok(hintDom.iconHtml.includes('line'), 'L3 uses numbers45 hint icon shape');

      // Speak button in L3 preserves active step prompt (not feedback text)
      await page.evaluate(() => { window.__c2SpeechLog.length = 0; });
      await page.locator('#g1n3-speak-btn').click();
      await page.waitForTimeout(40);
      const l3Spoken = await page.evaluate(() => window.__c2SpeechLog[0]);
      assert.equal(l3Spoken, promptStep1);
      assert.notEqual(l3Spoken, hintDom.text);

      // Correct on S1, then move to S5 (reading slide or S2) and verify stale tone/icon reset cleanly
      await page.locator('#g1-numbers45-view [data-num-choice="4"]').click();
      await page.locator('#g1n3-primary-btn').click();
      const correctDom = await readFeedbackDom(page, 'g1n3');
      assert.equal(correctDom.tone, 'correct');
      assert.ok(correctDom.iconHtml.includes('polyline'), 'L3 uses numbers45 success polyline icon');

      await page.locator('#g1n3-next-slide').click();
      const s2Dom = await readFeedbackDom(page, 'g1n3');
      assert.equal(s2Dom.tone, 'idle', 'Navigating in L3 resets previous correct tone');
      assert.equal(s2Dom.dataPop, null);
      assert.equal(s2Dom.iconHtml, '', 'Navigating in L3 clears previous success icon');

      assert.equal(errors.length, 0, `L3 errors: ${errors.join('; ')}`);
      await ctx.close();
      return 'No data-pop, numbers45 icons, prompt preserved, screen-change reset OK';
    });

    if (MODE === 'after') {
      await testCase('C2 G1FeedbackPresenter contract: animatePop, strictSpeak===true, updateSpeakText & reset', async () => {
        const ctx = await browser.newContext({ viewport: { width: 320, height: 568 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        const errors = attachErrorCollectors(page);
        await page.goto(`${baseUrl}/index.html?view=g1_u0_l1`, { waitUntil: 'networkidle' });

        const unit = await page.evaluate(() => {
          const FP = window.G1FeedbackPresenter;
          if (!FP || FP.__isSharedService !== true) return { missing: true };

          const makeDom = () => {
            const fb = document.createElement('div');
            const ic = document.createElement('span');
            const tx = document.createElement('p');
            fb.appendChild(ic);
            fb.appendChild(tx);
            document.body.appendChild(fb);
            return { fb, ic, tx };
          };

          const d1 = makeDom();
          const spoken1 = [];
          let currentPrompt1 = 'السؤال الأصلي';
          const pL1 = FP.createPresenter({
            feedbackEl: d1.fb,
            iconEl: d1.ic,
            textEl: d1.tx,
            icons: window.G1EngineChrome.getIcons('default'),
            animatePop: true,
            strictSpeak: true,
            updateSpeakText: true,
            onUpdateSpeakText: (t) => { currentPrompt1 = t; },
            onSpeak: (t) => { spoken1.push(t); }
          });

          // Truthy non-boolean 'yes' must NOT speak when strictSpeak=true
          pL1.setFeedback('hint', 'تلميح أول', { speak: 'yes' });
          const strictRejected = spoken1.length === 0 && currentPrompt1 === 'السؤال الأصلي';
          const popHint = d1.fb.getAttribute('data-pop');

          pL1.setFeedback('correct', 'أحسنت', { speak: true });
          const strictAccepted = spoken1.length === 1 && spoken1[0] === 'أحسنت' && currentPrompt1 === 'أحسنت';
          const toneCorrect = d1.fb.getAttribute('data-tone');

          pL1.reset();
          const resetL1 = {
            tone: d1.fb.getAttribute('data-tone'),
            pop: d1.fb.getAttribute('data-pop'),
            text: d1.tx.textContent,
            icon: d1.ic.innerHTML
          };
          d1.fb.remove();

          // L2/L3 style presenter: no animatePop, non-strict truthy speak, preserves prompt
          const d2 = makeDom();
          const spoken2 = [];
          let currentPrompt2 = 'سؤال الدرس الثاني';
          const pL23 = FP.createPresenter({
            feedbackEl: d2.fb,
            iconEl: d2.ic,
            textEl: d2.tx,
            icons: window.G1EngineChrome.getIcons('numbers45'),
            animatePop: false,
            strictSpeak: false,
            updateSpeakText: false,
            onUpdateSpeakText: (t) => { currentPrompt2 = t; },
            onSpeak: (t) => { spoken2.push(t); }
          });

          pL23.setFeedback('hint', 'حاول مجددا', { speak: 1 });
          const noPopOnHint = d2.fb.getAttribute('data-pop') === null;
          const truthySpoken = spoken2.length === 1 && spoken2[0] === 'حاول مجددا';
          const promptKept = currentPrompt2 === 'سؤال الدرس الثاني';
          const iconHasLine = d2.ic.innerHTML.includes('<line');

          pL23.reset();
          const resetL23 = {
            tone: d2.fb.getAttribute('data-tone'),
            popIsNull: d2.fb.getAttribute('data-pop') === null,
            text: d2.tx.textContent,
            icon: d2.ic.innerHTML
          };
          d2.fb.remove();

          return {
            missing: false,
            strictRejected,
            popHint,
            strictAccepted,
            toneCorrect,
            resetL1,
            noPopOnHint,
            truthySpoken,
            promptKept,
            iconHasLine,
            resetL23
          };
        });

        assert.equal(unit.missing, false);
        assert.equal(unit.strictRejected, true, 'strictSpeak=true must ignore non-boolean truthy speak');
        assert.equal(unit.popHint, 'play');
        assert.equal(unit.strictAccepted, true);
        assert.equal(unit.toneCorrect, 'correct');
        assert.deepEqual(unit.resetL1, { tone: 'idle', pop: 'idle', text: '', icon: '' });
        assert.equal(unit.noPopOnHint, true);
        assert.equal(unit.truthySpoken, true);
        assert.equal(unit.promptKept, true);
        assert.equal(unit.iconHasLine, true);
        assert.deepEqual(unit.resetL23, { tone: 'idle', popIsNull: true, text: '', icon: '' });
        assert.equal(errors.length, 0, `Unit errors: ${errors.join('; ')}`);
        await ctx.close();
        return 'strictSpeak, animatePop, updateSpeakText, reset & icon presets OK';
      });
    }

    assert.equal(notFoundUrls.length, 0, `Unexpected 404 URLs: ${notFoundUrls.join(', ')}`);
  } finally {
    await browser.close();
    server.close();
  }

  const passed = results.filter((r) => r.status === 'PASS').length;
  console.log(`\nC2 Summary (${MODE}): ${passed} / ${results.length} passed`);
  if (passed !== results.length) {
    process.exitCode = 1;
  }
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
