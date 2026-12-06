import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const ROOT_DIR = process.cwd();
const ARTIFACT_SCRATCH =
  process.env.G1_A1_ARTIFACTS ||
  'C:\\Users\\user\\.gemini\\antigravity\\brain\\e07e2112-281b-4ec8-bbc1-ecab2c79c15b\\scratch\\a1-visual';

const MODE_ARG = process.argv.find((a) => a.startsWith('--mode=')) || '--mode=after';
const MODE = MODE_ARG.split('=')[1]; // 'before' | 'after' | 'l2-only' | 'l3-only'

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
  await page.waitForTimeout(1450);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await page.screenshot({ path: outPath, animations: 'disabled', fullPage: false });
}

async function checkLayout(page, label) {
  const m = await page.evaluate(() => {
    const html = document.documentElement;
    return {
      dir: html.getAttribute('dir') || getComputedStyle(html).direction,
      lang: html.getAttribute('lang') || '',
      scrollWidth: html.scrollWidth,
      innerWidth: window.innerWidth,
      overflowPx: html.scrollWidth - window.innerWidth
    };
  });
  assert.equal(m.dir, 'rtl', `${label}: dir should be rtl`);
  assert.equal(m.lang, 'ar', `${label}: lang should be ar`);
  assert.ok(m.overflowPx <= 1, `${label}: horizontal overflow ${m.overflowPx}px`);
  return m;
}

async function collectLessonDomSnap(page, cfg) {
  return page.evaluate((c) => {
    const muteBtn = document.getElementById(c.muteBtn);
    const muteIcon = document.getElementById(c.muteIcon);
    const speakBtn = document.getElementById(c.speakBtn);
    const fb = document.getElementById(c.feedback);
    const fbIcon = document.getElementById(c.feedbackIcon);
    return {
      muteIconHtml: muteIcon ? muteIcon.innerHTML : null,
      muteAriaPressed: muteBtn ? muteBtn.getAttribute('aria-pressed') : null,
      muteAriaLabel: muteBtn ? muteBtn.getAttribute('aria-label') : null,
      muteTitle: muteBtn ? muteBtn.getAttribute('title') : null,
      speakAriaBusy: speakBtn ? speakBtn.getAttribute('aria-busy') : null,
      speakDataSpeaking: speakBtn ? speakBtn.getAttribute('data-speaking') : null,
      speakHasIsSpeaking: speakBtn ? speakBtn.classList.contains('is-speaking') : null,
      feedbackTone: fb ? fb.getAttribute('data-tone') : null,
      feedbackIconHtml: fbIcon ? fbIcon.innerHTML : null
    };
  }, cfg);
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
          Math.abs(dA[i] - dB[i]) > 2 ||
          Math.abs(dA[i + 1] - dB[i + 1]) > 2 ||
          Math.abs(dA[i + 2] - dB[i + 2]) > 2 ||
          Math.abs(dA[i + 3] - dB[i + 3]) > 2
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

async function captureAndVerifySnapshots(browser, baseUrl, bucket, results) {
  const outDir = path.join(ARTIFACT_SCRATCH, bucket);
  const domSnapshots = {};
  const shotFiles = [];

  async function runSnap(name, viewport, mobile, fn) {
    const ctx = await browser.newContext({ viewport, isMobile: mobile, hasTouch: mobile });
    const page = await ctx.newPage();
    const errors = attachErrorCollectors(page);
    const snapData = await fn(page);
    await checkLayout(page, `${bucket}:${name}`);
    assert.equal(errors.length, 0, `${name} console/page errors: ${errors.join('; ')}`);
    const shotPath = path.join(outDir, `${name}.png`);
    await settleAndShot(page, shotPath);
    shotFiles.push(name);
    domSnapshots[name] = snapData;
    await ctx.close();
  }

  // Lesson 1: Slide 1 correct + muted across 360x640, plus 320x568, 390x844, 1280x800
  await runSnap('l1-s1-correct-360', { width: 360, height: 640 }, true, async (page) => {
    await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=1`, { waitUntil: 'networkidle' });
    await page.locator('#g1-monkey-branch').click();
    const s1 = await collectLessonDomSnap(page, {
      muteBtn: 'g1-mute-btn',
      muteIcon: 'g1-mute-icon',
      speakBtn: 'g1-speak-btn',
      feedback: 'g1-feedback',
      feedbackIcon: 'g1-feedback-icon'
    });
    await page.locator('#g1-mute-btn').click();
    const s2 = await collectLessonDomSnap(page, {
      muteBtn: 'g1-mute-btn',
      muteIcon: 'g1-mute-icon',
      speakBtn: 'g1-speak-btn',
      feedback: 'g1-feedback',
      feedbackIcon: 'g1-feedback-icon'
    });
    return { unmutedCorrect: s1, mutedCorrect: s2 };
  });

  await runSnap('l1-s1-idle-320', { width: 320, height: 568 }, true, async (page) => {
    await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=1`, { waitUntil: 'networkidle' });
    return {};
  });

  await runSnap('l1-s1-idle-1280', { width: 1280, height: 800 }, false, async (page) => {
    await page.goto(`${baseUrl}/index.html?view=g1_u0_l1&slide=1`, { waitUntil: 'networkidle' });
    return {};
  });

  // Lesson 2: Screen 1 correct + SVG pointer interaction across 360x640 & 390x844
  await runSnap('l2-s1-correct-360', { width: 360, height: 640 }, true, async (page) => {
    await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=1`, { waitUntil: 'networkidle' });
    // Drag yellow butterfly toward flower using pointer events (tests SVG coords) then fallback tap
    const bf = page.locator('.g1n-butterfly-group[data-color="yellow"]').first();
    const fl = page.locator('.g1n-flower-drop').first();
    const bfBox = await bf.boundingBox();
    const flBox = await fl.boundingBox();
    await page.mouse.move(bfBox.x + bfBox.width / 2, bfBox.y + bfBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(flBox.x + flBox.width / 2, flBox.y + flBox.height / 2, { steps: 6 });
    await page.mouse.up();
    if (await page.locator('#g1n-bf-cards-slot [data-num-choice="1"]').count() === 0) {
      await bf.click();
      await fl.click();
    }
    await page.locator('#g1n-bf-cards-slot [data-num-choice="1"]').click();
    await page.locator('#g1n-primary-btn').click();
    const s1 = await collectLessonDomSnap(page, {
      muteBtn: 'g1n-mute-btn',
      muteIcon: 'g1n-mute-icon',
      speakBtn: 'g1n-speak-btn',
      feedback: 'g1n-feedback',
      feedbackIcon: 'g1n-feedback-icon'
    });
    await page.locator('#g1n-mute-btn').click();
    const s2 = await collectLessonDomSnap(page, {
      muteBtn: 'g1n-mute-btn',
      muteIcon: 'g1n-mute-icon',
      speakBtn: 'g1n-speak-btn',
      feedback: 'g1n-feedback',
      feedbackIcon: 'g1n-feedback-icon'
    });
    return { unmutedCorrect: s1, mutedCorrect: s2 };
  });

  await runSnap('l2-s1-idle-390', { width: 390, height: 844 }, true, async (page) => {
    await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=1`, { waitUntil: 'networkidle' });
    return {};
  });

  // Lesson 3: Screen 1 correct + muted (tests L3 distinct ICONS + .is-speaking / unmuted/muted)
  await runSnap('l3-s1-correct-360', { width: 360, height: 640 }, true, async (page) => {
    await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=1`, { waitUntil: 'networkidle' });
    for (let i = 0; i < 4; i++) {
      await page.locator('.g1n3-flower-item[data-flower-color="yellow"][data-picked="false"]').first().click();
    }
    await page.locator('#g1-numbers45-view [data-num-choice="4"]').click();
    await page.locator('#g1n3-primary-btn').click();
    const s1 = await collectLessonDomSnap(page, {
      muteBtn: 'g1n3-mute-btn',
      muteIcon: 'g1n3-mute-icon',
      speakBtn: 'g1n3-speak-btn',
      feedback: 'g1n3-feedback',
      feedbackIcon: 'g1n3-feedback-icon'
    });
    await page.locator('#g1n3-mute-btn').click();
    const s2 = await collectLessonDomSnap(page, {
      muteBtn: 'g1n3-mute-btn',
      muteIcon: 'g1n3-mute-icon',
      speakBtn: 'g1n3-speak-btn',
      feedback: 'g1n3-feedback',
      feedbackIcon: 'g1n3-feedback-icon'
    });
    return { unmutedCorrect: s1, mutedCorrect: s2 };
  });

  await runSnap('l3-s1-idle-320', { width: 320, height: 568 }, true, async (page) => {
    await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=1`, { waitUntil: 'networkidle' });
    return {};
  });

  // Grade 5 Map + Lesson 1 non-regression snapshot
  await runSnap('g5-lesson1-390', { width: 390, height: 844 }, true, async (page) => {
    await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
    await page.locator('#duo-grade-btn-grade5').click();
    await page.locator('#duo-unit-btn-g5_u1').click();
    await page.locator('.duo-lesson-row[data-curriculum-id="lesson1"]').click();
    await page.locator('#duo-lesson-wrap').waitFor({ state: 'visible' });
    return { bodyView: await page.evaluate(() => document.body.dataset.view) };
  });

  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'dom-snapshots.json'), JSON.stringify(domSnapshots, null, 2));
  results.push({ name: `Snapshots captured (${bucket})`, status: 'PASS', details: `${shotFiles.length} screens across 320/360/390/1280` });
  return { outDir, domSnapshots, shotFiles };
}

async function runChromeUnitAndBehaviorTests(browser, baseUrl, mode) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errors = attachErrorCollectors(page);
  await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });

  // 1. Unit tests on window.G1EngineChrome
  const unit = await page.evaluate(() => {
    const C = window.G1EngineChrome;
    if (!C) return { exists: false };

    // byId
    const el = C.byId('duolingo-map');
    const missing = C.byId('nonexistent-g1-id-999');

    // ICONS presets & shape checks
    const defIcons = C.getIcons ? C.getIcons('default') : C.ICONS;
    const l3Icons = C.getIcons ? C.getIcons('numbers45') : null;

    // getSvgPoint fallback rect math test
    const fakeSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    fakeSvg.setAttribute('viewBox', '0 0 400 200');
    fakeSvg.style.position = 'fixed';
    fakeSvg.style.left = '0px';
    fakeSvg.style.top = '0px';
    fakeSvg.style.width = '200px';
    fakeSvg.style.height = '100px';
    document.body.appendChild(fakeSvg);
    const pt = C.getSvgPoint(fakeSvg, 100, 50);
    fakeSvg.remove();

    // setSpeakingIndicator customizable attributes & class
    const b1 = document.createElement('button');
    C.setSpeakingIndicator(b1, true, { clearAttentionWhenActive: true });
    const b1StateOn = {
      ariaBusy: b1.getAttribute('aria-busy'),
      dataSpeaking: b1.getAttribute('data-speaking'),
      dataAttention: b1.getAttribute('data-attention'),
      hasCls: b1.classList.contains('is-speaking')
    };
    C.setSpeakingIndicator(b1, false);
    const b1StateOff = {
      ariaBusy: b1.getAttribute('aria-busy'),
      dataSpeaking: b1.getAttribute('data-speaking')
    };

    const b3 = document.createElement('button');
    C.setSpeakingIndicator(b3, true, { useAttributes: false, activeClass: 'is-speaking' });
    const b3StateOn = {
      ariaBusy: b3.getAttribute('aria-busy'),
      dataSpeaking: b3.getAttribute('data-speaking'),
      hasCls: b3.classList.contains('is-speaking')
    };
    C.setSpeakingIndicator(b3, false, { useAttributes: false, activeClass: 'is-speaking' });
    const b3StateOff = { hasCls: b3.classList.contains('is-speaking') };

    // syncMuteUI customizable targets + optional label
    const mBtn = document.createElement('button');
    const mIcon = document.createElement('span');
    const mLabel = document.createElement('span');
    const sBtn = document.createElement('button');
    sBtn.setAttribute('data-speaking', 'true');
    sBtn.setAttribute('data-attention', 'true');
    C.syncMuteUI({
      muteBtn: mBtn,
      iconEl: mIcon,
      labelEl: mLabel,
      speakBtn: sBtn,
      muted: true,
      icons: defIcons,
      speakIndicatorOpts: { clearAttentionOnMute: true }
    });
    const muteResult = {
      pressed: mBtn.getAttribute('aria-pressed'),
      label: mBtn.getAttribute('aria-label'),
      title: mBtn.getAttribute('title'),
      labelText: mLabel.textContent,
      iconHasLine: mIcon.innerHTML.includes('<line'),
      speakCleared: sBtn.getAttribute('data-speaking'),
      attentionCleared: sBtn.getAttribute('data-attention')
    };

    return {
      exists: true,
      byIdFound: Boolean(el && el.id === 'duolingo-map'),
      byIdMissingNull: missing === null,
      defSuccessHasPath: Boolean(defIcons && defIcons.success && defIcons.success.includes('g1-feedback-icon')),
      l3SuccessHasPolyline: Boolean(l3Icons && l3Icons.success && l3Icons.success.includes('<polyline')),
      svgPtOk: Math.abs(pt.x - 200) < 2 && Math.abs(pt.y - 100) < 2,
      pt,
      b1StateOn,
      b1StateOff,
      b3StateOn,
      b3StateOff,
      muteResult
    };
  });

  assert.equal(unit.exists, true, 'window.G1EngineChrome missing');
  assert.equal(unit.byIdFound, true);
  assert.equal(unit.byIdMissingNull, true);
  assert.equal(unit.defSuccessHasPath, true);
  assert.equal(unit.l3SuccessHasPolyline, true);
  assert.equal(unit.svgPtOk, true, `getSvgPoint center expected ~(200,100), got ${JSON.stringify(unit.pt)}`);
  assert.equal(unit.b1StateOn.ariaBusy, 'true');
  assert.equal(unit.b1StateOn.dataSpeaking, 'true');
  assert.equal(unit.b1StateOn.dataAttention, 'false');
  assert.equal(unit.b1StateOn.hasCls, false);
  assert.equal(unit.b1StateOff.ariaBusy, 'false');
  assert.equal(unit.b3StateOn.ariaBusy, null);
  assert.equal(unit.b3StateOn.hasCls, true);
  assert.equal(unit.b3StateOff.hasCls, false);
  assert.equal(unit.muteResult.pressed, 'true');
  assert.equal(unit.muteResult.labelText, 'الصوت مكتوم');
  assert.equal(unit.muteResult.iconHasLine, true);
  assert.equal(unit.muteResult.speakCleared, 'false');
  assert.equal(unit.muteResult.attentionCleared, 'false');

  // 2. Repeated open -> close -> open does NOT duplicate navigation/mute listeners + preserves progress
  const lessonsToCheck =
    mode === 'l2-only'
      ? [{ cid: 'g1_u0_l2', badge: '#g1n-slide-badge', next: '#g1n-next-slide', exit: '#g1n-exit-btn', total: 15 }]
      : mode === 'l3-only'
        ? [{ cid: 'g1_u0_l3', badge: '#g1n3-slide-badge', next: '#g1n3-next-slide', exit: '#g1n3-exit-btn', total: 11 }]
        : [
            { cid: 'g1_u0_l1', badge: '#g1-slide-badge', next: '#g1-next-slide', exit: '#g1-exit-btn', total: 16 },
            { cid: 'g1_u0_l2', badge: '#g1n-slide-badge', next: '#g1n-next-slide', exit: '#g1n-exit-btn', total: 15 },
            { cid: 'g1_u0_l3', badge: '#g1n3-slide-badge', next: '#g1n3-next-slide', exit: '#g1n3-exit-btn', total: 11 }
          ];

  await page.locator('#duo-grade-btn-grade1').click();
  await page.locator('#duo-unit-btn-g1_u0').click();
  for (const l of lessonsToCheck) {
    // Open 1 -> Close -> Open 2 -> click Next once -> must show "2 / total" (not 3!)
    await page.locator(`.duo-lesson-row[data-curriculum-id="${l.cid}"]`).click();
    await page.locator(l.exit).click();
    await page.locator(`.duo-lesson-row[data-curriculum-id="${l.cid}"]`).click();
    await page.locator(l.next).click();
    const badgeTxt = (await page.locator(l.badge).textContent()).trim();
    assert.equal(badgeTxt, `2 / ${l.total}`, `${l.cid} listener duplication check: expected "2 / ${l.total}", got "${badgeTxt}"`);
    await page.locator(l.exit).click();
  }

  assert.equal(errors.length, 0, `Chrome unit/listener errors: ${errors.join('; ')}`);
  await ctx.close();
}

async function main() {
  const { server, baseUrl, notFoundUrls } = await startStaticServer();
  const browser = await chromium.launch({ headless: true });
  const results = [];

  try {
    if (MODE === 'before') {
      await captureAndVerifySnapshots(browser, baseUrl, 'before', results);
    } else if (MODE === 'l2-only' || MODE === 'l3-only') {
      await runChromeUnitAndBehaviorTests(browser, baseUrl, MODE);
      results.push({ name: `Chrome targeted check (${MODE})`, status: 'PASS', details: 'G1EngineChrome unit & listener idempotence OK' });
    } else {
      await runChromeUnitAndBehaviorTests(browser, baseUrl, 'after');
      results.push({ name: 'Chrome unit tests & listener idempotence', status: 'PASS', details: 'byId, ICONS, getSvgPoint, indicators, syncMuteUI, zero dup listeners' });

      const afterRes = await captureAndVerifySnapshots(browser, baseUrl, 'after', results);
      const beforeDir = path.join(ARTIFACT_SCRATCH, 'before');
      const beforeDomPath = path.join(beforeDir, 'dom-snapshots.json');
      if (fs.existsSync(beforeDomPath)) {
        const beforeDom = JSON.parse(fs.readFileSync(beforeDomPath, 'utf8'));
        assert.deepEqual(afterRes.domSnapshots, beforeDom, 'DOM icons/ARIA/attributes differ between before and after!');
        results.push({ name: 'DOM SVG & ARIA equality check (before vs after)', status: 'PASS', details: '100% identical SVG strings & ARIA/data attributes' });

        for (const name of afterRes.shotFiles) {
          const bPng = path.join(beforeDir, `${name}.png`);
          const aPng = path.join(afterRes.outDir, `${name}.png`);
          const diff = await comparePngFiles(browser, bPng, aPng);
          assert.equal(diff.sameSize, true, `${name}: dimension mismatch`);
          assert.ok(diff.diffPct <= 0.1, `${name}: visual diff ${diff.diffPct}% (${diff.diffPixels}/${diff.totalPixels} px)`);
          results.push({ name: `Visual pixel diff: ${name}`, status: 'PASS', details: `${diff.diffPixels}/${diff.totalPixels} px (${diff.diffPct}%)` });
        }
      }
    }
    if (notFoundUrls.length) {
      throw new Error(`Unexpected 404 URLs: ${[...new Set(notFoundUrls)].join(', ')}`);
    }
  } finally {
    await browser.close();
    server.close();
  }

  for (const r of results) {
    console.log(`${r.status}: ${r.name} — ${r.details}`);
  }
}

main().catch((err) => {
  console.error('FAIL:', err);
  process.exit(1);
});
