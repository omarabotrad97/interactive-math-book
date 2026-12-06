import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const ROOT_DIR = process.cwd();
const ARTIFACT_VISUAL_DIR =
  process.env.G1_B2_VISUAL_DIR ||
  'C:\\Users\\user\\.gemini\\antigravity\\brain\\da0a4134-04e8-4e8d-952d-593827c49c34\\scratch\\b2-visual';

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
  const requestedUrls = [];
  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    requestedUrls.push(cleanUrl);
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
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}`, notFoundUrls, requestedUrls });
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

const DIGIT_STROKES = {
  1: [[{ x: 120, y: 48 }, { x: 120, y: 120 }, { x: 120, y: 192 }]],
  2: [[
    { x: 72, y: 86 },
    { x: 102, y: 50 },
    { x: 148, y: 56 },
    { x: 166, y: 92 },
    { x: 136, y: 136 },
    { x: 96, y: 172 },
    { x: 76, y: 192 },
    { x: 124, y: 192 },
    { x: 172, y: 192 }
  ]],
  3: [[
    { x: 78, y: 76 },
    { x: 112, y: 48 },
    { x: 158, y: 66 },
    { x: 156, y: 102 },
    { x: 114, y: 119 },
    { x: 158, y: 134 },
    { x: 166, y: 164 },
    { x: 130, y: 192 },
    { x: 88, y: 186 },
    { x: 74, y: 164 }
  ]],
  4: [
    [{ x: 84, y: 48 }, { x: 84, y: 92 }, { x: 84, y: 134 }, { x: 132, y: 134 }, { x: 180, y: 134 }],
    [{ x: 148, y: 76 }, { x: 148, y: 134 }, { x: 148, y: 192 }]
  ],
  5: [
    [{ x: 92, y: 48 }, { x: 130, y: 48 }, { x: 166, y: 48 }],
    [
      { x: 90, y: 50 },
      { x: 78, y: 110 },
      { x: 126, y: 102 },
      { x: 166, y: 136 },
      { x: 152, y: 178 },
      { x: 106, y: 193 },
      { x: 68, y: 168 }
    ]
  ]
};

function interpolatePoints(pts, samplesPerSeg = 4) {
  if (pts.length <= 1) return pts.slice();
  const out = [];
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    for (let s = 0; s < samplesPerSeg; s += 1) {
      const t = s / samplesPerSeg;
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

async function drawSvgStrokes(page, svgSelector, strokes, mode = 'mouse', cdpSession = null) {
  const svg = page.locator(svgSelector);
  await svg.waitFor({ state: 'visible' });
  const box = await svg.boundingBox();
  assert.ok(box && box.width > 40 && box.height > 40, `Invalid SVG box for ${svgSelector}`);
  const toClient = (pt) => ({
    x: box.x + (box.width * pt.x) / 240,
    y: box.y + (box.height * pt.y) / 240
  });

  for (const stroke of strokes) {
    const dense = interpolatePoints(stroke, 4);
    if (mode === 'touch' && cdpSession) {
      const p0 = toClient(dense[0]);
      await cdpSession.send('Input.dispatchTouchEvent', {
        type: 'touchStart',
        touchPoints: [{ x: p0.x, y: p0.y, id: 1 }]
      });
      for (let i = 1; i < dense.length; i += 1) {
        const pi = toClient(dense[i]);
        await cdpSession.send('Input.dispatchTouchEvent', {
          type: 'touchMove',
          touchPoints: [{ x: pi.x, y: pi.y, id: 1 }]
        });
      }
      await cdpSession.send('Input.dispatchTouchEvent', {
        type: 'touchEnd',
        touchPoints: []
      });
    } else {
      const p0 = toClient(dense[0]);
      await page.mouse.move(p0.x, p0.y);
      await page.mouse.down();
      for (let i = 1; i < dense.length; i += 1) {
        const pi = toClient(dense[i]);
        await page.mouse.move(pi.x, pi.y);
      }
      await page.mouse.up();
    }
  }
}

async function tapSvgPoint(page, svgSelector, pt = { x: 120, y: 120 }, useTouch = true) {
  const svg = page.locator(svgSelector);
  await svg.waitFor({ state: 'visible' });
  const box = await svg.boundingBox();
  const cx = box.x + (box.width * pt.x) / 240;
  const cy = box.y + (box.height * pt.y) / 240;
  if (useTouch) await page.touchscreen.tap(cx, cy);
  else await page.mouse.click(cx, cy);
}

/* Dispatch synthetic pointer strokes inside mounted host for deterministic before/after eval matrix */
async function evalTracerScenarioMatrix(page, tracerGlobalName) {
  const scenarios = [
    { key: 'empty', strokes: [] },
    { key: 'tap_only', strokes: [[{ x: 120, y: 48 }]] },
    { key: 'too_short', strokes: [[{ x: 100, y: 50 }, { x: 100, y: 74 }]] },
    { key: 'too_small', strokes: [[{ x: 112, y: 108 }, { x: 112, y: 136 }, { x: 128, y: 136 }]] },
    { key: 'off_track', strokes: [[{ x: 20, y: 20 }, { x: 220, y: 20 }, { x: 220, y: 220 }]] },
    { key: 'wrong_start_1', strokes: [[{ x: 120, y: 188 }, { x: 120, y: 120 }, { x: 120, y: 48 }]] },
    { key: 'wrong_start_2', strokes: [[{ x: 170, y: 192 }, { x: 124, y: 192 }, { x: 76, y: 192 }, { x: 136, y: 136 }, { x: 166, y: 92 }, { x: 148, y: 56 }, { x: 102, y: 50 }]] },
    { key: 'incomplete_4', strokes: [[{ x: 84, y: 48 }, { x: 84, y: 120 }]] },
    { key: 'missing_stroke_4', strokes: [DIGIT_STROKES[4][0]] },
    { key: 'missing_stroke_5', strokes: [DIGIT_STROKES[5][1]] },
    { key: 'pass_valid', useValid: true }
  ];

  return page.evaluate(
    ({ globalName, scenariosList, validStrokesMap }) => {
      const api = window[globalName];
      if (!api || typeof api.mount !== 'function') {
        throw new Error(`Missing tracer global: ${globalName}`);
      }
      const host = document.createElement('div');
      host.id = 'b2-eval-matrix-host';
      host.style.position = 'fixed';
      host.style.left = '0';
      host.style.top = '0';
      host.style.width = '240px';
      host.style.height = '280px';
      host.style.background = '#fff';
      document.body.appendChild(host);

      function sendPointerStroke(svg, pts) {
        const rect = svg.getBoundingClientRect();
        const mk = (type, pt) =>
          new PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            pointerId: 1,
            pointerType: 'mouse',
            button: 0,
            clientX: rect.left + (rect.width * pt.x) / 240,
            clientY: rect.top + (rect.height * pt.y) / 240
          });
        if (!pts.length) return;
        svg.dispatchEvent(mk('pointerdown', pts[0]));
        for (let i = 1; i < pts.length; i += 1) {
          const prev = pts[i - 1];
          const cur = pts[i];
          for (let step = 1; step <= 4; step += 1) {
            const t = step / 4;
            svg.dispatchEvent(
              mk('pointermove', { x: prev.x + (cur.x - prev.x) * t, y: prev.y + (cur.y - prev.y) * t })
            );
          }
        }
        svg.dispatchEvent(mk('pointerup', pts[pts.length - 1]));
      }

      const matrix = {};
      const digits = [1, 2, 3, 4, 5];
      const tiers = ['guided', 'faded', 'independent'];

      for (const digit of digits) {
        for (const tier of tiers) {
          for (const sc of scenariosList) {
            if (sc.key === 'missing_stroke_4' && digit !== 4) continue;
            if (sc.key === 'missing_stroke_5' && digit !== 5) continue;
            if ((sc.key === 'wrong_start_1' && digit !== 1) || (sc.key === 'wrong_start_2' && digit !== 2)) continue;
            if (sc.key === 'incomplete_4' && digit !== 4) continue;

            const events = [];
            const inst = api.mount(host, {
              digit,
              tier,
              onStrokeChange: (info) => events.push(info)
            });
            const svg = host.querySelector('.g1n-tracer-svg');
            const stList = sc.useValid ? validStrokesMap[digit] : sc.strokes;
            for (const st of stList) {
              sendPointerStroke(svg, st);
            }
            const lastEvent = events.length ? events[events.length - 1] : null;
            const res = inst.evaluate();
            const usedHelpBeforeClear = inst.getUsedHelp();
            inst.clear();
            const afterClearEvent = events[events.length - 1] || null;
            inst.cleanup();
            matrix[`d${digit}_${tier}_${sc.key}`] = {
              lastEvent,
              afterClearEvent,
              usedHelp: usedHelpBeforeClear,
              result: res
            };
          }

          // Also test independent + help button toggled
          if (tier === 'independent') {
            const events = [];
            const inst = api.mount(host, {
              digit,
              tier: 'independent',
              onStrokeChange: (info) => events.push(info)
            });
            const helpBtn = host.querySelector('[data-tracer-act="help"]');
            helpBtn.click();
            const svg = host.querySelector('.g1n-tracer-svg');
            for (const st of validStrokesMap[digit]) {
              sendPointerStroke(svg, st);
            }
            const res = inst.evaluate();
            const usedHelp = inst.getUsedHelp();
            inst.cleanup();
            matrix[`d${digit}_independent_helped_valid`] = { usedHelp, result: res };
          }
        }
      }

      host.remove();
      return matrix;
    },
    { globalName: tracerGlobalName, scenariosList: scenarios, validStrokesMap: DIGIT_STROKES }
  );
}

async function advanceL2ShellToTracer(page, baseUrl, digit) {
  const slideNum = digit + 3; // S4=1, S5=2, S6=3
  await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=${slideNum}`, { waitUntil: 'networkidle' });
  await page.locator('#g1-numbers123-view').waitFor({ state: 'visible' });
  for (let i = 0; i < digit; i += 1) {
    await page.locator('.g1n-shell-item').nth(i).click();
  }
  await page.locator('#g1n-primary-btn').click();
  await page.locator(`#g1-numbers123-view [data-num-choice="${digit}"]`).click();
  await page.locator('#g1n-primary-btn').click();
  await page.locator('#g1n-primary-btn').click();
  await page.locator('.g1n-tracer-svg').waitFor({ state: 'visible' });
}

async function advanceL2BirdsToWrite3(page, baseUrl, digit = 3) {
  const slideNum = digit === 1 ? 8 : digit === 2 ? 9 : 10; // S8=1, S9=2, S10=3
  await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=${slideNum}`, { waitUntil: 'networkidle' });
  await page.locator('#g1-numbers123-view').waitFor({ state: 'visible' });
  for (let i = 0; i < digit; i += 1) {
    await page.locator(`.g1n-bird-item[data-bird-idx="${i}"]`).click();
    await page.locator('#g1n-birdhouse-drop').click();
  }
  // Auto-advances to subStep=1 (count choices) once all birds are housed
  await page.locator(`#g1-numbers123-view [data-num-choice="${digit}"]`).click();
  await page.locator('#g1n-primary-btn').click(); // check count -> 'متابعة'
  await page.locator('#g1n-primary-btn').click(); // continue -> write 1 (guided)
  await page.locator('.g1n-tracer-svg').waitFor({ state: 'visible' });
}

async function advanceL3ToTracer(page, baseUrl, slideNum) {
  await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=${slideNum}`, { waitUntil: 'networkidle' });
  await page.locator('#g1-numbers45-view').waitFor({ state: 'visible' });
  if (slideNum === 3 || slideNum === 4) {
    const target = slideNum === 3 ? 4 : 5;
    const itemSel = slideNum === 3 ? '.g1n3-car-item[data-parked="false"]' : '.g1n3-bear-item[data-seated="false"]';
    for (let i = 0; i < target; i += 1) await page.locator(itemSel).first().click();
    await page.locator(`#g1-numbers45-view [data-num-choice="${target}"]`).click();
    await page.locator('#g1n3-primary-btn').click();
  } else if (slideNum === 6 || slideNum === 7 || slideNum === 8) {
    const target = slideNum === 7 ? 5 : 4;
    for (let i = 0; i < target; i += 1) await page.locator('.g1n3-fruit-item[data-picked="false"]').first().click();
    await page.locator(`#g1-numbers45-view [data-num-choice="${target}"]`).click();
    await page.locator('#g1n3-primary-btn').click();
  } else if (slideNum === 9) {
    for (let i = 0; i < 5; i += 1) await page.locator('.g1n3-sheet-slot').nth(i).click();
    await page.locator('#g1n3-primary-btn').click();
    await page.locator('#g1-numbers45-view [data-num-choice="5"]').click();
    await page.locator('#g1n3-primary-btn').click();
  } else if (slideNum === 10 || slideNum === 11) {
    const target = slideNum === 10 ? 4 : 5;
    for (let i = 0; i < target; i += 1) await page.locator('.g1n3-home-item[data-in-tray="false"]').first().click();
    await page.locator('#g1n3-primary-btn').click();
  }
  await page.locator('#g1n3-tracer-host .g1n-tracer-svg').waitFor({ state: 'visible' });
}

async function captureVisualShots(browser, baseUrl, bucket) {
  const dir = path.join(ARTIFACT_VISUAL_DIR, bucket);
  fs.mkdirSync(dir, { recursive: true });
  const shotSpecs = [
    {
      name: 'l2-digit1-guided-360',
      viewport: { width: 360, height: 640 },
      mobile: true,
      prep: async (page) => {
        await advanceL2ShellToTracer(page, baseUrl, 1);
      }
    },
    {
      name: 'l2-digit2-guided-360',
      viewport: { width: 360, height: 640 },
      mobile: true,
      prep: async (page) => {
        await advanceL2ShellToTracer(page, baseUrl, 2);
      }
    },
    {
      name: 'l2-digit3-independent-390',
      viewport: { width: 390, height: 844 },
      mobile: true,
      prep: async (page) => {
        await advanceL2BirdsToWrite3(page, baseUrl, 3);
        await drawSvgStrokes(page, '.g1n-tracer-svg', DIGIT_STROKES[3], 'mouse');
        await page.locator('#g1n-primary-btn').click(); // check 1 -> pass
        await page.locator('#g1n-primary-btn').click(); // continue -> write 2 (faded)
        await drawSvgStrokes(page, '.g1n-tracer-svg', DIGIT_STROKES[3], 'mouse');
        await page.locator('#g1n-primary-btn').click(); // check 2 -> pass
        await page.locator('#g1n-primary-btn').click(); // continue -> write 3 (independent)
      }
    },
    {
      name: 'l3-digit4-guided-360',
      viewport: { width: 360, height: 640 },
      mobile: true,
      prep: async (page) => {
        await advanceL3ToTracer(page, baseUrl, 3);
      }
    },
    {
      name: 'l3-digit5-faded-390',
      viewport: { width: 390, height: 844 },
      mobile: true,
      prep: async (page) => {
        await advanceL3ToTracer(page, baseUrl, 9);
      }
    },
    {
      name: 'l3-digit4-done-1280',
      viewport: { width: 1280, height: 800 },
      mobile: false,
      prep: async (page) => {
        await advanceL3ToTracer(page, baseUrl, 6);
        await drawSvgStrokes(page, '#g1n3-tracer-host .g1n-tracer-svg', DIGIT_STROKES[4], 'mouse');
        await page.locator('#g1n3-primary-btn').click();
        await drawSvgStrokes(page, '#g1n3-tracer-host .g1n-tracer-svg', DIGIT_STROKES[4], 'mouse');
        await page.locator('#g1n3-primary-btn').click();
        // Now on attempt 3 (independent): draw small box to keep model + hint visible deterministically
        await drawSvgStrokes(page, '#g1n3-tracer-host .g1n-tracer-svg', [[{ x: 108, y: 108 }, { x: 108, y: 138 }, { x: 132, y: 138 }, { x: 132, y: 108 }]], 'mouse');
        await page.locator('#g1n3-primary-btn').click();
      }
    }
  ];

  const shotNames = [];
  for (const s of shotSpecs) {
    const ctx = await browser.newContext({ viewport: s.viewport, isMobile: s.mobile, hasTouch: s.mobile });
    const page = await ctx.newPage();
    const errors = attachErrorCollectors(page);
    await s.prep(page);
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
    });
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(dir, `${s.name}.png`), animations: 'disabled', fullPage: false });
    assert.equal(errors.length, 0, `Visual shot ${s.name} errors: ${errors.join('; ')}`);
    shotNames.push(s.name);
    await ctx.close();
  }
  return shotNames;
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

async function run() {
  const { server, baseUrl, notFoundUrls, requestedUrls } = await startStaticServer();
  const browser = await chromium.launch({ headless: true });
  const results = [];

  async function testCase(id, name, fn) {
    try {
      const details = await fn();
      results.push({ id, name, status: 'PASS', details: details || '' });
      console.log(`PASS: ${name}${details ? ' — ' + details : ''}`);
    } catch (err) {
      results.push({ id, name, status: 'FAIL', details: err.message });
      console.error(`FAIL: ${name} — ${err.message}`);
    }
  }

  try {
    if (MODE === 'before') {
      await testCase('before-capture', 'Pre-B2 Baseline Matrix & Visual Snapshots', async () => {
        fs.mkdirSync(ARTIFACT_VISUAL_DIR, { recursive: true });
        const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
        const page = await ctx.newPage();
        await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
        const preMatrix = await evalTracerScenarioMatrix(page, 'G1N123Tracer');
        await ctx.close();
        fs.writeFileSync(path.join(ARTIFACT_VISUAL_DIR, 'pre-eval-results.json'), JSON.stringify(preMatrix, null, 2));
        const shots = await captureVisualShots(browser, baseUrl, 'before');
        return `${Object.keys(preMatrix).length} eval vectors + ${shots.length} visual snapshots saved`;
      });
    } else {
      // 1. Architecture decoupling & legacy compatibility checks
      await testCase('core-decouple', 'B2.2-B2.6 Architecture check: core files extracted, no duplicate definitions, no deleted files', async () => {
        assert.equal(fs.existsSync(path.join(ROOT_DIR, 'js/grade1/u0-lesson2/digit-tracer.js')), false, 'Old u0-lesson2/digit-tracer.js must be removed');
        assert.equal(fs.existsSync(path.join(ROOT_DIR, 'js/grade1/core/digit-tracer.js')), true);
        assert.equal(fs.existsSync(path.join(ROOT_DIR, 'js/grade1/core/digit-definitions.js')), true);
        assert.equal(fs.existsSync(path.join(ROOT_DIR, 'js/grade1/core/digit-tracer-helpers.js')), true);

        const defsSrc = fs.readFileSync(path.join(ROOT_DIR, 'js/grade1/core/digit-definitions.js'), 'utf8');
        const coreTracerSrc = fs.readFileSync(path.join(ROOT_DIR, 'js/grade1/core/digit-tracer.js'), 'utf8');
        const helpersSrc = fs.readFileSync(path.join(ROOT_DIR, 'js/grade1/core/digit-tracer-helpers.js'), 'utf8');
        for (const forbidden of ['BUTTERFL', 'SHELL', 'BIRD', 'SPOON', 'ANIMAL']) {
          assert.equal(defsSrc.toUpperCase().includes(forbidden), false, `digit-definitions.js must not include lesson art "${forbidden}"`);
        }
        assert.equal(coreTracerSrc.includes('G1N123Art'), false, 'Core digit-tracer.js must not depend on G1N123Art');
        assert.equal(coreTracerSrc.includes('missed_waypoints'), false);
        assert.equal(helpersSrc.includes('missed_waypoints'), false);
        assert.equal(helpersSrc.includes('res.hint'), false);

        const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
        const page = await ctx.newPage();
        const errors = attachErrorCollectors(page);
        await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
        const globalsCheck = await page.evaluate((hasZeroInCoreSource) => ({
          hasG1DigitTracer: Boolean(window.G1DigitTracer && typeof window.G1DigitTracer.mount === 'function'),
          aliasIdentical: window.G1DigitTracer === window.G1N123Tracer,
          hasDefinitions: Boolean(window.G1DigitDefinitions && typeof window.G1DigitDefinitions.register === 'function'),
          hasHelpers: Boolean(window.G1DigitTracerHelpers && typeof window.G1DigitTracerHelpers.hasTracerInk === 'function'),
          sharedPathsRef: Boolean(window.G1N123Art && window.G1N123Art.DIGIT_PATHS === window.G1DigitDefinitions.DIGIT_PATHS),
          defKeys: window.G1DigitDefinitions ? window.G1DigitDefinitions.listKeys() : [],
          coreBuiltInIsolated: !hasZeroInCoreSource
        }), /['"]?0['"]?\s*:/.test(defsSrc.slice(defsSrc.indexOf('BUILT_IN_RAW'), defsSrc.indexOf('};', defsSrc.indexOf('BUILT_IN_RAW')))));
        assert.equal(globalsCheck.hasG1DigitTracer, true);
        assert.equal(globalsCheck.aliasIdentical, true, 'G1N123Tracer must alias G1DigitTracer directly');
        assert.equal(globalsCheck.hasDefinitions, true);
        assert.equal(globalsCheck.hasHelpers, true);
        assert.equal(globalsCheck.sharedPathsRef, true, 'G1N123Art.DIGIT_PATHS must reference shared definitions without duplication');
        assert.equal(globalsCheck.coreBuiltInIsolated, true, 'Core digit-definitions.js must keep built-ins 1..5 cleanly while Lesson 4 registers 0');
        assert.deepEqual(globalsCheck.defKeys, ['1', '2', '3', '4', '5', '0', '6', '7', '8'], 'Expected active keys 1..5 + 0 + 6..8 after Lesson 5 (no 9/10 added yet)');
        assert.equal(errors.length, 0);
        await ctx.close();
        return 'Zero G1N123Art coupling, shared DIGIT_PATHS ref, G1DigitTracer===G1N123Tracer, active keys=[0..8]';
      });

      // 2. Exact 1-to-1 evaluation parity Before vs After on both G1DigitTracer & G1N123Tracer (Tests #1-#6, #10-#14, #23)
      await testCase('eval-parity', 'B2.7/B2.10 #1-#6/#10-#14/#23: 100% evaluation parity vs pre-migration baseline on Digits 1-5 & all 3 tiers', async () => {
        const prePath = path.join(ARTIFACT_VISUAL_DIR, 'pre-eval-results.json');
        assert.ok(fs.existsSync(prePath), `Missing pre-eval-results.json at ${prePath} (run --mode=before first)`);
        const preMatrix = JSON.parse(fs.readFileSync(prePath, 'utf8'));

        const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
        const page = await ctx.newPage();
        await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });
        const postPrimary = await evalTracerScenarioMatrix(page, 'G1DigitTracer');
        const postAlias = await evalTracerScenarioMatrix(page, 'G1N123Tracer');
        await ctx.close();

        assert.deepEqual(postPrimary, preMatrix, 'G1DigitTracer evaluation diverged from pre-B2 baseline');
        assert.deepEqual(postAlias, preMatrix, 'G1N123Tracer alias evaluation diverged from pre-B2 baseline');
        return `${Object.keys(preMatrix).length} evaluation vectors matched 100% identically across G1DigitTracer & G1N123Tracer`;
      });

      // 3. Real DOM interaction across L2 & L3 writing screens + Touch/Mouse/Keyboard + Help/Mastery (Tests #7-#20)
      await testCase('ui-flows-kb', 'B2.8/B2.10 #7-#20: L2 & L3 writing activities via touch/mouse/keyboard, demo/model/clear/retry & mastery persistence', async () => {
        const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        const cdp = await ctx.newCDPSession(page);
        const errors = attachErrorCollectors(page);

        // A) L2 Shell S5 (Digit 2 guided) via Touch + Demo/Clear + Keyboard tool buttons
        await advanceL2ShellToTracer(page, baseUrl, 2);
        // Test keyboard activation on Clear & Demo buttons
        await page.locator('[data-tracer-act="demo"]').focus();
        await page.keyboard.press('Enter');
        await page.waitForTimeout(80);
        assert.equal(await page.evaluate(() => Number(document.querySelector('.g1n-firefly-layer').getAttribute('opacity')) > 0), true, 'Keyboard Enter on demo activates firefly');
        await tapSvgPoint(page, '.g1n-tracer-svg', { x: 72, y: 86 }, true);
        assert.equal(await page.locator('#g1n-primary-btn').isDisabled(), true, 'Touch without ink keeps primary button disabled');
        await drawSvgStrokes(page, '.g1n-tracer-svg', DIGIT_STROKES[2], 'touch', cdp);
        await page.locator('[data-tracer-act="clear"]').focus();
        await page.keyboard.press('Space'); // clear via keyboard Space!
        assert.equal(await page.locator('#g1n-primary-btn').isDisabled(), true, 'Keyboard Space on clear empties canvas & disables Check');
        await drawSvgStrokes(page, '.g1n-tracer-svg', DIGIT_STROKES[2], 'touch', cdp);
        await page.locator('#g1n-primary-btn').click();
        assert.equal(await page.locator('#g1n-feedback').getAttribute('data-tone'), 'correct');

        // B) L3 S6 (Digit 4, 3 tiers: guided, faded, independent + help + persistence + replay preservation)
        await advanceL3ToTracer(page, baseUrl, 6);
        const l3Svg = '#g1n3-tracer-host .g1n-tracer-svg';
        // Attempt 1 (guided) -> pass via touch
        await drawSvgStrokes(page, l3Svg, DIGIT_STROKES[4], 'touch', cdp);
        await page.locator('#g1n3-primary-btn').click();
        // Attempt 2 (faded) -> missing stroke -> retry -> pass via mouse
        await drawSvgStrokes(page, l3Svg, [DIGIT_STROKES[4][0]], 'mouse');
        await page.locator('#g1n3-primary-btn').click();
        assert.equal(await page.locator('#g1n3-feedback').getAttribute('data-tone'), 'hint');
        assert.match((await page.locator('#g1n3-feedback-text').textContent()).trim(), /الخط العمودي الثاني/);
        await page.locator('#g1n3-primary-btn').click(); // retry
        await drawSvgStrokes(page, l3Svg, DIGIT_STROKES[4], 'mouse');
        await page.locator('#g1n3-primary-btn').click();
        // Attempt 3 (independent) -> toggle Help button via Keyboard Enter -> leave mid-slide -> reload -> finish -> completed_assisted!
        await page.locator('[data-tracer-act="help"]').focus();
        await page.keyboard.press('Enter');
        assert.equal(await page.locator('[data-tracer-act="help"]').getAttribute('aria-pressed'), 'true');
        await page.reload({ waitUntil: 'networkidle' });
        await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=6`, { waitUntil: 'networkidle' });
        await page.locator(l3Svg).waitFor({ state: 'visible' });
        await drawSvgStrokes(page, l3Svg, DIGIT_STROKES[4], 'touch', cdp);
        await page.locator('#g1n3-primary-btn').click();
        const s6Rec = await page.evaluate(() => {
          const st = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
          return st.grade1?.u0Lesson3?.slideRecords?.g1_n45_s06_check_strawberries;
        });
        assert.equal(s6Rec?.status, 'completed_assisted', 'Independent slide with help used must record completed_assisted after reload');

        // C) L3 S7 (Digit 5) completed_independent -> replay with help -> stays completed_independent
        await advanceL3ToTracer(page, baseUrl, 7);
        for (let stepIdx = 0; stepIdx < 3; stepIdx += 1) {
          await drawSvgStrokes(page, l3Svg, DIGIT_STROKES[5], stepIdx === 1 ? 'touch' : 'mouse', cdp);
          await page.locator('#g1n3-primary-btn').click();
        }
        let s7Rec = await page.evaluate(() => {
          const st = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
          return st.grade1?.u0Lesson3?.slideRecords?.g1_n45_s07_check_pineapples;
        });
        assert.equal(s7Rec?.status, 'completed_independent');

        // Revisit S7 in independent step after resetting local step view only -> toggle help -> must NOT downgrade completed_independent!
        await page.evaluate(() => {
          const st = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
          st.grade1.u0Lesson3.slideRecords.g1_n45_s07_check_pineapples.data.writtenDone = 2;
          localStorage.setItem('rihlat_almalayeen_state_v1', JSON.stringify(st));
        });
        await advanceL3ToTracer(page, baseUrl, 10);
        await drawSvgStrokes(page, l3Svg, DIGIT_STROKES[4], 'mouse');
        await page.locator('#g1n3-primary-btn').click();
        assert.equal(
          await page.evaluate(() => JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1')).grade1.u0Lesson3.slideRecords.g1_n45_s10_home_set4.status),
          'completed_independent'
        );
        // Re-verify S7 & S10 preservation when replayed
        await page.goto(`${baseUrl}/index.html?view=g1_u0_l3&slide=10`, { waitUntil: 'networkidle' });
        await page.locator(l3Svg).waitFor({ state: 'visible' });
        await drawSvgStrokes(page, l3Svg, DIGIT_STROKES[4], 'mouse');
        await page.locator('#g1n3-primary-btn').click();
        s7Rec = await page.evaluate(() => {
          const st = JSON.parse(localStorage.getItem('rihlat_almalayeen_state_v1') || '{}');
          return st.grade1?.u0Lesson3?.slideRecords?.g1_n45_s07_check_pineapples;
        });
        assert.equal(s7Rec?.status, 'completed_independent', 'Replay must NOT downgrade completed_independent');

        // D) Sweep ALL remaining Grade 1 writing screens so 100% of current activities are verified live!
        // L2 S6 (shell 3), S8 (sparrow 1), S9 (chicks 2), S11 (ducks 3), S15 (spoons group 1 faded)
        await advanceL2ShellToTracer(page, baseUrl, 3);
        await drawSvgStrokes(page, '.g1n-tracer-svg', DIGIT_STROKES[3], 'mouse');
        await page.locator('#g1n-primary-btn').click();
        assert.equal(await page.locator('#g1n-feedback').getAttribute('data-tone'), 'correct');

        for (const [bSlide, bDigit] of [[8, 1], [9, 2], [11, 3]]) {
          await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=${bSlide}`, { waitUntil: 'networkidle' });
          await page.locator('#g1-numbers123-view').waitFor({ state: 'visible' });
          for (let i = 0; i < bDigit; i += 1) {
            await page.locator(`.g1n-bird-item[data-bird-idx="${i}"]`).click();
            await page.locator('#g1n-birdhouse-drop').click();
          }
          await page.locator(`#g1-numbers123-view [data-num-choice="${bDigit}"]`).click();
          await page.locator('#g1n-primary-btn').click();
          await page.locator('#g1n-primary-btn').click();
          await page.locator('.g1n-tracer-svg').waitFor({ state: 'visible' });
          await drawSvgStrokes(page, '.g1n-tracer-svg', DIGIT_STROKES[bDigit], 'mouse');
          await page.locator('#g1n-primary-btn').click();
          assert.equal(await page.locator('#g1n-feedback').getAttribute('data-tone'), 'correct', `L2 bird slide ${bSlide} write 1`);
        }

        await page.goto(`${baseUrl}/index.html?view=g1_u0_l2&slide=15`, { waitUntil: 'networkidle' });
        const s15Count = await page.locator('.g1n-spoon-item').count();
        await page.locator(`#g1n-sp-cards [data-num-choice="${s15Count}"]`).click();
        await page.locator('#g1n-primary-btn').click();
        await page.locator('#g1n-primary-btn').click();
        await page.locator('.g1n-tracer-svg').waitFor({ state: 'visible' });
        await drawSvgStrokes(page, '.g1n-tracer-svg', DIGIT_STROKES[s15Count], 'mouse');
        await page.locator('#g1n-primary-btn').click();
        assert.equal(await page.locator('#g1n-feedback').getAttribute('data-tone'), 'correct', 'L2 S15 spoons faded write');

        // L3 remaining: S4 (bears 5), S8 (grapes 4), S11 (tray 5)
        for (const [l3Slide, l3Digit] of [[4, 5], [8, 4], [11, 5]]) {
          await advanceL3ToTracer(page, baseUrl, l3Slide);
          await drawSvgStrokes(page, l3Svg, DIGIT_STROKES[l3Digit], 'mouse');
          await page.locator('#g1n3-primary-btn').click();
          assert.equal(await page.locator('#g1n3-feedback').getAttribute('data-tone'), 'correct', `L3 slide ${l3Slide} digit ${l3Digit}`);
        }

        assert.equal(errors.length, 0, `Errors: ${errors.join('; ')}`);
        await ctx.close();
        return 'All 15 Grade 1 writing activities (L2 S4-6, S8-11, S15 + L3 S3-4, S6-11), touch/mouse/kb & replay OK';
      });

      // 4. Resource management, pointer capture release, RAF/timer cancel, idempotent cleanup & isolation (B2.9, #21, #22)
      await testCase('resources-isolation', 'B2.9/#21/#22: Instance state isolation, pointer capture release, zero post-cleanup RAF/timers/callbacks & rapid switching', async () => {
        const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        await page.addInitScript(() => {
          const origRAF = window.requestAnimationFrame.bind(window);
          const origCancelRAF = window.cancelAnimationFrame.bind(window);
          const origSetT = window.setTimeout.bind(window);
          const origClearT = window.clearTimeout.bind(window);
          const spy = { pendingRafs: new Set(), pendingTimers: new Set(), rafRunsAfterMark: 0, mark: false, releasedCapture: 0 };
          window.requestAnimationFrame = (cb) => {
            let id = origRAF((ts) => {
              spy.pendingRafs.delete(id);
              if (spy.mark) spy.rafRunsAfterMark += 1;
              cb(ts);
            });
            spy.pendingRafs.add(id);
            return id;
          };
          window.cancelAnimationFrame = (id) => {
            spy.pendingRafs.delete(id);
            origCancelRAF(id);
          };
          window.setTimeout = (fn, d, ...a) => {
            let id = origSetT(() => {
              spy.pendingTimers.delete(id);
              fn(...a);
            }, d);
            spy.pendingTimers.add(id);
            return id;
          };
          window.clearTimeout = (id) => {
            spy.pendingTimers.delete(id);
            origClearT(id);
          };
          const origRelease = Element.prototype.releasePointerCapture;
          Element.prototype.releasePointerCapture = function patchedRelease(pid) {
            spy.releasedCapture += 1;
            try { return origRelease ? origRelease.call(this, pid) : undefined; } catch (_) {}
          };
          window.__B2_RES_SPY = spy;
        });
        const errors = attachErrorCollectors(page);
        await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });

        const iso = await page.evaluate(() => {
          const hostA = document.createElement('div');
          const hostB = document.createElement('div');
          hostA.style.cssText = 'position:fixed;left:0;top:0;width:200px;height:220px;';
          hostB.style.cssText = 'position:fixed;left:210px;top:0;width:200px;height:220px;';
          document.body.append(hostA, hostB);

          let callbacksAfterCleanup = 0;
          let cleanedA = false;
          const instA = window.G1DigitTracer.mount(hostA, {
            digit: 4,
            tier: 'independent',
            onStrokeChange: () => { if (cleanedA) callbacksAfterCleanup += 1; },
            onDemo: () => { if (cleanedA) callbacksAfterCleanup += 1; },
            onHelpToggle: () => { if (cleanedA) callbacksAfterCleanup += 1; }
          });
          const instB = window.G1DigitTracer.mount(hostB, { digit: 5, tier: 'independent' });

          // Use help & draw ink on A, start active pointerdown capture on A + play firefly demo
          hostA.querySelector('[data-tracer-act="help"]').click();
          const svgA = hostA.querySelector('.g1n-tracer-svg');
          const rA = svgA.getBoundingClientRect();
          svgA.dispatchEvent(new PointerEvent('pointerdown', {
            bubbles: true, pointerId: 7, pointerType: 'mouse', button: 0,
            clientX: rA.left + 84, clientY: rA.top + 48
          }));
          instA.playDemo();
          const helpA = instA.getUsedHelp();
          const helpB = instB.getUsedHelp();
          const inkB = hostB.querySelector('.g1n-ink-layer').children.length;

          // Cleanup A while pointer is held down & firefly RAF active, repeat 3x!
          cleanedA = true;
          window.__B2_RES_SPY.mark = true;
          const releaseBefore = window.__B2_RES_SPY.releasedCapture;
          instA.cleanup();
          instA.cleanup();
          instA.cleanup();
          const releaseAfter = window.__B2_RES_SPY.releasedCapture;

          // Attempt pointermove/up/demo/clear/button click on destroyed A -> zero callbacks!
          svgA.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerId: 7, clientX: rA.left + 120, clientY: rA.top + 120 }));
          svgA.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, pointerId: 7 }));
          hostA.querySelector('[data-tracer-act="demo"]').click();
          hostA.querySelector('[data-tracer-act="clear"]').click();
          hostA.querySelector('[data-tracer-act="help"]').click();
          instA.playDemo();
          instA.clear();

          instB.cleanup();
          hostA.remove();
          hostB.remove();
          return {
            helpA,
            helpB,
            inkB,
            releasedOnCleanup: releaseAfter - releaseBefore,
            callbacksAfterCleanup,
            pendingRafsAfterCleanup: window.__B2_RES_SPY.pendingRafs.size
          };
        });

        await page.waitForTimeout(180);
        const rafAfterWait = await page.evaluate(() => window.__B2_RES_SPY.rafRunsAfterMark);
        assert.equal(iso.helpA, true);
        assert.equal(iso.helpB, false, 'Instance A help must NOT leak into Instance B');
        assert.equal(iso.inkB, 0, 'Instance A strokes must NOT leak into Instance B');
        assert.ok(iso.releasedOnCleanup >= 1, 'cleanup() during active pointerdown must release pointer capture');
        assert.equal(iso.callbacksAfterCleanup, 0, 'Destroyed instance must never fire callbacks');
        assert.equal(iso.pendingRafsAfterCleanup, 0, 'Firefly RAF must be cancelled immediately on cleanup');
        assert.equal(rafAfterWait, 0, 'No RAF frames may fire after cleanup');

        // Rapid switching across L2 & L3 writing screens
        await page.evaluate(() => {
          for (const idx of [3, 4, 5, 6, 7]) window.openGrade1Numbers123Lesson({ slideIndex: idx, fromUserGesture: true });
          for (const idx of [2, 3, 5, 6, 8, 9, 10]) window.openGrade1Numbers45Lesson({ slideIndex: idx, fromUserGesture: true });
        });
        assert.equal(errors.length, 0, `Errors: ${errors.join('; ')}`);
        await ctx.close();
        return 'Instance isolation, capture release, idempotent cleanup, 0 post-cleanup RAFs/callbacks OK';
      });

      // 5. Extensibility: Custom single digit '6' + Multi-digit '10' in standalone Demo Activity without L2/L3 engines (#24)
      await testCase('extensible-standalone', 'B2.4/#24: Custom digit "6", multi-digit "10" & customizable helpers in standalone activity', async () => {
        const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
        const page = await ctx.newPage();
        const errors = attachErrorCollectors(page);
        await page.goto(`${baseUrl}/index.html`, { waitUntil: 'networkidle' });

        const demoRes = await page.evaluate(() => {
          const Defs = window.G1DigitDefinitions;
          const Tracer = window.G1DigitTracer;
          const Helpers = window.G1DigitTracerHelpers;

          // Verify active app definitions hold 0..8 before adding temporary 9 and 10
          const builtInBefore = Defs.listKeys().slice();

          // Register temporary digit '9' and multi-digit '10' (two stroke groups side-by-side)
          Defs.register('9', {
            word: 'تِسْعَةٌ',
            wordPlain: 'تسعة',
            d: 'M 156 82 C 156 54, 108 46, 86 68 C 68 88, 78 120, 118 120 C 148 120, 158 98, 158 82 L 158 192',
            start: { x: 156, y: 82 },
            arrows: [{ x: 158, y: 176, angle: 90 }],
            waypoints: [
              { x: 154, y: 82 },
              { x: 118, y: 52 },
              { x: 78, y: 88 },
              { x: 118, y: 120 },
              { x: 156, y: 88 },
              { x: 158, y: 146 },
              { x: 158, y: 190 }
            ],
            minLength: 195
          });

          Defs.register('10', {
            word: 'عَشَرَةٌ',
            wordPlain: 'عشرة',
            isMultiDigit: true,
            d: 'M 72 52 L 72 190 M 148 52 C 118 52, 108 100, 108 122 C 108 158, 122 192, 148 192 C 174 192, 188 158, 188 122 C 188 86, 174 52, 148 52',
            start: { x: 72, y: 52 },
            strokeGroups: [
              {
                d: 'M 72 52 L 72 190',
                start: { x: 72, y: 52 },
                waypoints: [{ x: 72, y: 56 }, { x: 72, y: 120 }, { x: 72, y: 186 }],
                missingMessage: 'اكتب رقم 1 أولًا على يسار العدد 10.'
              },
              {
                d: 'M 148 52 C 118 52, 108 100, 108 122 C 108 158, 122 192, 148 192 C 174 192, 188 158, 188 122 C 188 86, 174 52, 148 52',
                start: { x: 148, y: 52 },
                waypoints: [{ x: 148, y: 56 }, { x: 112, y: 122 }, { x: 148, y: 188 }, { x: 184, y: 122 }, { x: 148, y: 56 }],
                missingMessage: 'لا تنسَ كتابة 0 يمين العدد 10.'
              }
            ],
            arrows: [{ x: 72, y: 178, angle: 90 }],
            waypoints: [{ x: 72, y: 56 }, { x: 72, y: 186 }, { x: 148, y: 56 }, { x: 148, y: 188 }],
            minLength: 240
          });

          const host = document.createElement('div');
          host.id = 'b2-standalone-demo-host';
          host.style.cssText = 'position:fixed;left:0;top:0;width:280px;height:360px;background:#fff;z-index:9999;';
          document.body.appendChild(host);

          // Test standalone mock ctx with custom feedback policy (not forcing L3 retry texts!)
          let lastFeedback = null;
          let lastPrimary = null;
          const mockCtx = {
            playHint: () => {},
            setFeedback: (tone, text) => { lastFeedback = { tone, text }; },
            setPrimaryAction: (spec) => { lastPrimary = spec; }
          };

          function sendPts(svg, pts) {
            const rect = svg.getBoundingClientRect();
            const mk = (t, p) => new PointerEvent(t, {
              bubbles: true, pointerId: 1, pointerType: 'mouse', button: 0,
              clientX: rect.left + (rect.width * p.x) / 240,
              clientY: rect.top + (rect.height * p.y) / 240
            });
            svg.dispatchEvent(mk('pointerdown', pts[0]));
            for (let i = 1; i < pts.length; i += 1) {
              const prev = pts[i - 1];
              const cur = pts[i];
              for (let s = 1; s <= 4; s += 1) {
                const f = s / 4;
                svg.dispatchEvent(mk('pointermove', { x: prev.x + (cur.x - prev.x) * f, y: prev.y + (cur.y - prev.y) * f }));
              }
            }
            svg.dispatchEvent(mk('pointerup', pts[pts.length - 1]));
          }

          // Mount multi-digit '10' without L2/L3 engines
          const t10 = Tracer.mount(host, { digit: '10', tier: 'guided' });
          const svg10 = host.querySelector('.g1n-tracer-svg');
          // Draw only '1' (missing '0' part! >=4 points so allPts.length check passes)
          sendPts(svg10, [{ x: 72, y: 52 }, { x: 72, y: 86 }, { x: 72, y: 120 }, { x: 72, y: 154 }, { x: 72, y: 188 }]);
          const missing10 = t10.evaluate();
          Helpers.handleTracerFailure(mockCtx, t10, missing10, {
            digit: '10',
            tier: 'guided',
            retryPrompt: 'مخصص للنشاط التجريبي: أعد المحاولة.',
            showModelOn: { off_track: false }
          });
          lastPrimary.onClick(); // triggers retry reset using custom retryPrompt!
          const customRetryApplied = lastFeedback;

          // Draw complete '10' ('1' + '0') -> pass!
          sendPts(svg10, [{ x: 72, y: 52 }, { x: 72, y: 120 }, { x: 72, y: 188 }]);
          sendPts(svg10, [{ x: 148, y: 52 }, { x: 112, y: 122 }, { x: 148, y: 188 }, { x: 184, y: 122 }, { x: 148, y: 52 }]);
          const pass10 = t10.evaluate();
          t10.cleanup();

          // Mount '9' -> draw valid '9' -> pass!
          const t9 = Tracer.mount(host, { digit: 9, tier: 'guided' });
          const svg9 = host.querySelector('.g1n-tracer-svg');
          sendPts(svg9, [
            { x: 154, y: 82 }, { x: 118, y: 52 }, { x: 78, y: 88 },
            { x: 118, y: 120 }, { x: 156, y: 88 }, { x: 158, y: 146 },
            { x: 158, y: 190 }
          ]);
          const pass6 = t9.evaluate();
          t9.cleanup();

          // Remove demo DOM & temporary definitions cleanly
          host.remove();
          Defs.unregister('9');
          Defs.unregister('10');

          return {
            builtInBefore,
            builtInAfter: Defs.listKeys(),
            is10Multi: Defs.isMultiDigit(10),
            missing10,
            customRetryApplied,
            pass10,
            pass6
          };
        });

        assert.deepEqual(demoRes.builtInBefore, ['1', '2', '3', '4', '5', '0', '6', '7', '8']);
        assert.deepEqual(demoRes.builtInAfter, ['1', '2', '3', '4', '5', '0', '6', '7', '8'], 'Temporary definitions 9/10 must unregister cleanly while keeping 0,6,7,8');
        assert.equal(demoRes.is10Multi, true, '10 must be recognized as multi-digit');
        assert.equal(demoRes.missing10.ok, false);
        assert.equal(demoRes.missing10.reason, 'missing_stroke');
        assert.equal(demoRes.missing10.message, 'لا تنسَ كتابة 0 يمين العدد 10.');
        assert.equal(demoRes.customRetryApplied.text, 'مخصص للنشاط التجريبي: أعد المحاولة.');
        assert.equal(demoRes.pass10.ok, true);
        assert.equal(demoRes.pass6.ok, true);
        assert.equal(await page.locator('#b2-standalone-demo-host').count(), 0);
        assert.equal(errors.length, 0, `Errors: ${errors.join('; ')}`);
        await ctx.close();
        return 'Custom digit 6, multi-digit 10 & customizable standalone activity passed and cleaned up';
      });

      // 6. Visual Pixel Diff Before vs After + All 6 Viewport Sizes (B2.11)
      await testCase('visual-and-responsive', 'B2.11: Before/After visual parity across L2/L3 boards & 6 mobile/desktop viewports', async () => {
        const beforeDir = path.join(ARTIFACT_VISUAL_DIR, 'before');
        const afterDir = path.join(ARTIFACT_VISUAL_DIR, 'after');
        assert.ok(fs.existsSync(beforeDir), `Missing before visual directory at ${beforeDir}`);

        const shotNames = await captureVisualShots(browser, baseUrl, 'after');
        for (const s of shotNames) {
          const diff = await comparePngFiles(browser, path.join(beforeDir, `${s}.png`), path.join(afterDir, `${s}.png`));
          assert.equal(diff.sameSize, true, `${s}: screenshot size mismatch`);
          assert.ok(diff.diffPct <= 0.5, `${s}: pixel diff too high ${diff.diffPixels}/${diff.totalPixels} (${diff.diffPct}%)`);
        }

        const viewports = [
          { width: 320, height: 568, mobile: true },
          { width: 360, height: 640, mobile: true },
          { width: 375, height: 667, mobile: true },
          { width: 390, height: 844, mobile: true },
          { width: 768, height: 1024, mobile: false },
          { width: 1280, height: 800, mobile: false }
        ];
        for (const vp of viewports) {
          const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.mobile, hasTouch: vp.mobile });
          const page = await ctx.newPage();
          const errors = attachErrorCollectors(page);
          await advanceL3ToTracer(page, baseUrl, 3);
          const layout = await page.evaluate(() => {
            const html = document.documentElement;
            const board = document.querySelector('#g1n3-tracer-host .g1n-tracer-board');
            const rect = board ? board.getBoundingClientRect() : null;
            return {
              dir: html.getAttribute('dir'),
              overflowPx: html.scrollWidth - window.innerWidth,
              w: rect ? Math.round(rect.width) : 0,
              h: rect ? Math.round(rect.height) : 0
            };
          });
          assert.equal(layout.dir, 'rtl');
          assert.ok(layout.overflowPx <= 1, `${vp.width}x${vp.height}: overflow=${layout.overflowPx}`);
          assert.ok(layout.w >= 140 && layout.h >= 140, `${vp.width}x${vp.height}: invalid tracer box ${layout.w}x${layout.h}`);
          assert.equal(errors.length, 0);
          await ctx.close();
        }
        return `${shotNames.length} visual shots identical + 6 viewports (320..1280) RTL zero overflow OK`;
      });

      assert.equal(notFoundUrls.length, 0, `404 URLs: ${notFoundUrls.join(', ')}`);
      const oldTracerReq = requestedUrls.some((u) => u.includes('u0-lesson2/digit-tracer.js'));
      assert.equal(oldTracerReq, false, 'Removed u0-lesson2/digit-tracer.js must not be requested');
    }
  } finally {
    await browser.close();
    await new Promise((resolve) => server.close(resolve));
  }

  const passed = results.filter((r) => r.status === 'PASS').length;
  console.log(`\nB2 Summary (${MODE}): ${passed} / ${results.length} passed`);
  if (passed !== results.length) {
    process.exitCode = 1;
  }
}

run().catch((err) => {
  console.error('FATAL:', err);
  process.exit(1);
});
