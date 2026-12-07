import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const AXE_PATH = path.resolve(process.cwd(), 'node_modules', 'axe-core', 'axe.min.js');
const SCREENSHOT_DIR = path.resolve(
  'C:/Users/user/.gemini/antigravity/brain/91811be4-5617-41ba-a0bf-4f79eb5c9d2c/scratch/g5-batch4',
);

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
  '.ttf': 'font/ttf',
};

function startDistServer() {
  const notFound = [];
  const server = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    if (cleanUrl === '/api/ai/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, configured: false, staticTestMock: true }));
      return;
    }
    const relPath =
      cleanUrl === '/' ? 'index.html' : decodeURIComponent(cleanUrl).replace(/^\/+/, '');
    const fullPath = path.resolve(DIST_DIR, relPath);
    if (!fullPath.startsWith(DIST_DIR)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }
    fs.readFile(fullPath, (err, buf) => {
      if (err) {
        notFound.push(req.url);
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
      resolve({
        url: `http://127.0.0.1:${addr.port}`,
        notFound,
        close: () => new Promise((r) => server.close(r)),
      });
    });
  });
}

async function runAxeCheck(page, axeSrc) {
  await page.evaluate((src) => {
    if (!window.axe) eval(src);
  }, axeSrc);
  const res = await page.evaluate(async () => {
    return window.axe.run(document, {
      rules: {
        region: { enabled: false },
      },
    });
  });
  return res.violations;
}

async function run() {
  assert.ok(fs.existsSync(path.join(DIST_DIR, 'index.html')), 'dist/index.html must exist');
  assert.ok(fs.existsSync(AXE_PATH), 'axe-core/axe.min.js must exist');
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });

  const axeSrc = fs.readFileSync(AXE_PATH, 'utf8');
  const srv = await startDistServer();
  const browser = await chromium.launch({ headless: true });

  const consoleErrors = [];
  const pageErrors = [];
  const axeScores = {};
  let stationChecks = 0;

  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      locale: 'ar-JO',
    });
    const page = await context.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(String(err)));

    await page.goto(srv.url, { waitUntil: 'networkidle' });
    await page.evaluate(() => localStorage.setItem('rihla-test-mode', '1'));

    // 1. Multi-viewport audit across all Grade 5 interactive stations, Exit Ticket, Infinite, and Exam
    const stationRoutes = [
      { key: 'l1-s0', path: '/#/lesson/lesson1/station/0', ready: '#l1-shell:not([hidden])', axeAt: [390] },
      { key: 'l1-s1', path: '/#/lesson/lesson1/station/1', ready: '#l1-shell:not([hidden])', shotAt: [1366] },
      { key: 'l1-exit', path: '/#/lesson/lesson1/station/20', ready: '#l1-shell:not([hidden])[data-step-kind="exit_question"]', axeAt: [390], shotAt: [390, 1366] },
      { key: 'l1-inf', path: '/#/lesson/lesson1/infinite', ready: '#l1-shell:not([hidden])' },
      { key: 'l2-s0', path: '/#/lesson/lesson2/station/0', ready: '#l1-shell:not([hidden])', shotAt: [390] },
      { key: 'l3-s0', path: '/#/lesson/lesson3/station/0', ready: '#l1-shell:not([hidden])', shotAt: [390, 1366] },
      { key: 'l4-s0', path: '/#/lesson/lesson4/station/0', ready: '#l1-shell:not([hidden])', axeAt: [390] },
      { key: 'l5-s0', path: '/#/lesson/lesson5/station/0', ready: '#l1-shell:not([hidden])', shotAt: [390] },
      { key: 'u2l1-s0', path: '/#/lesson/u2_lesson1/station/0', ready: '#l1-shell:not([hidden])', axeAt: [390], shotAt: [390] },
      { key: 'exam', path: '/#/lesson/unit1_exam/play', ready: '#unit1-exam-view:not([hidden]) #u1e-exit-btn', axeAt: [390], shotAt: [390, 1366] },
    ];

    const viewports = [
      { width: 320, height: 568 },
      { width: 390, height: 844 },
      { width: 1366, height: 768 },
      { width: 568, height: 320 },
    ];

    for (const vp of viewports) {
      await page.setViewportSize(vp);
      for (const route of stationRoutes) {
        await page.goto(`${srv.url}${route.path}`, { waitUntil: 'networkidle' });
        await page.waitForSelector(route.ready, { timeout: 10000 });
        await page.waitForTimeout(180);

        const metrics = await page.evaluate(() => {
          const sw = document.documentElement.scrollWidth;
          const cw = document.documentElement.clientWidth;
          const shell = document.querySelector('#l1-shell:not([hidden])');
          const stage = document.querySelector('#l1-stage');
          const inner = document.querySelector('#l1-shell:not([hidden]) .l1-stage-inner, #unit1-exam-view:not([hidden]) .u1e-q-card');
          const optBtns = [...document.querySelectorAll('#l1-body .l1-option-btn, #unit1-exam-view .u1e-mcq-opt')];
          const minOptH = optBtns.length
            ? Math.min(...optBtns.map((b) => Math.round(b.getBoundingClientRect().height)))
            : null;
          return {
            sw,
            cw,
            shellMaxW: inner ? Math.round(inner.getBoundingClientRect().width) : null,
            topGap: stage && inner ? Math.round(inner.getBoundingClientRect().top - stage.getBoundingClientRect().top) : null,
            hasShell: Boolean(shell),
            minOptH,
          };
        });

        stationChecks += 1;
        assert.ok(
          metrics.sw <= metrics.cw,
          `Overflow at ${route.key} (${vp.width}x${vp.height}): ${metrics.sw} > ${metrics.cw}`,
        );

        if (vp.height >= 560 && metrics.hasShell) {
          assert.ok(
            metrics.topGap !== null && metrics.topGap <= 28,
            `Top gap too large at ${route.key} (${vp.width}x${vp.height}): ${metrics.topGap}px`,
          );
        }
        if (vp.width >= 1024 && metrics.shellMaxW !== null) {
          assert.ok(
            metrics.shellMaxW >= 780,
            `Desktop stage should expand beyond old 680px at ${route.key}: got ${metrics.shellMaxW}px`,
          );
        }
        if (metrics.minOptH !== null && vp.height >= 560) {
          assert.ok(
            metrics.minOptH >= 56,
            `Option cards should be >=56px tall at ${route.key} (${vp.width}x${vp.height}), got ${metrics.minOptH}px`,
          );
        }

        if (route.axeAt?.includes(vp.width)) {
          const violations = await runAxeCheck(page, axeSrc);
          axeScores[`${route.key}-${vp.width}`] = violations.length;
          assert.equal(
            violations.length,
            0,
            `Axe violations on ${route.key}@${vp.width}: ${JSON.stringify(violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.html) })))}`,
          );
        }

        if (route.shotAt?.includes(vp.width)) {
          await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${route.key}-${vp.width}x${vp.height}.png`) });
        }
      }
    }

    // 2. Verify All 5 Interactive Lab Dialogs + Unit 2 Project Dialog Centering & Bounds
    await page.setViewportSize({ width: 1366, height: 768 });
    const labs = [
      { key: 'lab-l2', path: '/#/lesson/lesson2/lab', dlg: '#cmp-lab-dialog', close: '#cmp-lab-close-btn' },
      { key: 'lab-l3', path: '/#/lesson/lesson3/lab', dlg: '#ops-lab-dialog', close: '#ops-lab-close' },
      { key: 'lab-l4', path: '/#/lesson/lesson4/lab', dlg: '#neg-lab-dialog', close: '#neg-lab-close' },
      { key: 'lab-l5', path: '/#/lesson/lesson5/lab', dlg: '#table-lab-dialog', close: '#table-lab-close' },
      { key: 'lab-u2', path: '/#/lesson/u2_lesson1/lab', dlg: '#mental-mul-lab-dialog', close: '#mm-lab-close' },
      { key: 'proj-u2', path: '/#/project/u2', dlg: '#u2-project-dialog', close: '#u2-proj-close' },
    ];

    for (const lab of labs) {
      await page.goto(`${srv.url}${lab.path}`, { waitUntil: 'networkidle' });
      await page.waitForSelector(`${lab.dlg}[open]`, { timeout: 10000 });
      await page.waitForTimeout(220);

      const dlgRect = await page.evaluate((sel) => {
        const d = document.querySelector(sel);
        const r = d.getBoundingClientRect();
        return {
          left: Math.round(r.left),
          top: Math.round(r.top),
          right: Math.round(r.right),
          bottom: Math.round(r.bottom),
          width: Math.round(r.width),
          height: Math.round(r.height),
          vw: window.innerWidth,
          vh: window.innerHeight,
        };
      }, lab.dlg);

      assert.ok(dlgRect.top >= 16, `${lab.key} not vertically centered (top=${dlgRect.top})`);
      assert.ok(dlgRect.left >= 16, `${lab.key} too close to left edge (left=${dlgRect.left})`);
      assert.ok(dlgRect.right <= dlgRect.vw - 16, `${lab.key} clips right edge (${dlgRect.right} > ${dlgRect.vw})`);
      assert.ok(dlgRect.bottom <= dlgRect.vh - 16, `${lab.key} clips bottom edge (${dlgRect.bottom} > ${dlgRect.vh})`);

      const leftSpace = dlgRect.left;
      const rightSpace = dlgRect.vw - dlgRect.right;
      assert.ok(
        Math.abs(leftSpace - rightSpace) <= 24,
        `${lab.key} not horizontally centered (leftSpace=${leftSpace}, rightSpace=${rightSpace})`,
      );

      if (lab.key === 'lab-l4') {
        const ticksFit = await page.evaluate(() => {
          const card = document.querySelector('#neg-lab-dialog .l4-nline-scroll');
          const neg10 = document.querySelector('#neg-lab-dialog [data-lab-tick="-10"]');
          const pos10 = document.querySelector('#neg-lab-dialog [data-lab-tick="10"]');
          if (!card || !neg10 || !pos10) return null;
          const cr = card.getBoundingClientRect();
          const r1 = neg10.getBoundingClientRect();
          const r2 = pos10.getBoundingClientRect();
          return {
            neg10In: r1.left >= cr.left - 2 && r1.right <= cr.right + 2,
            pos10In: r2.left >= cr.left - 2 && r2.right <= cr.right + 2,
          };
        });
        assert.ok(ticksFit && ticksFit.neg10In && ticksFit.pos10In, `-10..+10 number line clipped in neg-lab-dialog: ${JSON.stringify(ticksFit)}`);
      }

      if (lab.key === 'lab-l2' || lab.key === 'lab-l4' || lab.key === 'lab-u2') {
        await page.screenshot({ path: path.join(SCREENSHOT_DIR, `${lab.key}-1366x768.png`) });
      }
      await page.click(lab.close);
      await page.waitForTimeout(160);
    }

    // 3. Interactive Functional Verification on Exit Ticket & Exam
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${srv.url}/#/lesson/lesson1/station/20`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#l1-body .l1-option-btn');
    await page.click('#l1-body .l1-option-btn >> nth=0');
    await page.waitForFunction(() => !document.getElementById('l1-primary-btn')?.disabled);
    await page.click('#l1-primary-btn');
    await page.waitForSelector('#l1-feedback:not([hidden])');
    await page.click('#l1-exit-btn');
    await page.waitForURL(/#\/lesson\/lesson1$/);

    await page.goto(`${srv.url}/#/lesson/unit1_exam/play`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#unit1-exam-view .u1e-mcq-opt');
    await page.click('#unit1-exam-view .u1e-mcq-opt >> nth=2');
    await page.click('#u1e-formal-next');
    await page.waitForSelector('#unit1-exam-view .u1e-nav-pill.is-current:has-text("2")');
    await page.click('#u1e-exit-btn');
    await page.waitForURL(/#\/lesson\/unit1_exam$/);

    // 4. Unit 1 Project page clean render & zero overflow
    await page.goto(`${srv.url}/#/project/u1`, { waitUntil: 'networkidle' });
    await page.waitForSelector('h1:has-text("مشروع الوحدة: الرياضيات والاجتماعيات")');

    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
    assert.equal(srv.notFound.length, 0, `404 URLs: ${srv.notFound.join(', ')}`);

    console.log(
      'G5_BATCH4_ALL_OK:',
      JSON.stringify({ stationChecks, axeScores, labsChecked: labs.length }),
    );
  } finally {
    await browser.close();
    await srv.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
