import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const AXE_PATH = path.join(ROOT, 'node_modules', 'axe-core', 'axe.js');
const OUT_DIR = process.env.PREVIEW_AUDIT_DIR
  ? path.resolve(process.env.PREVIEW_AUDIT_DIR)
  : path.join(
      os.tmpdir(),
      'book-cars-preview-audit'
    );
const SHOTS_DIR = path.join(OUT_DIR, 'shots');
const VIDEO_DIR = path.join(OUT_DIR, 'video');

const EXPECTED_ROWS = [
  ['red', 'red', 'blue', 'red', 'green', 'blue', 'blue'],
  ['blue', 'red', 'green', 'green', 'green', 'blue', 'red'],
  ['red', 'blue', 'blue', 'green', 'blue', 'green', 'green']
];
const EXPECTED_FLAT = EXPECTED_ROWS.flat();

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf'
};

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const notFoundUrls = [];
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (urlPath === '/api/ai/health') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: true, configured: false, localStatic: true }));
        return;
      }
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      const fp = path.resolve(ROOT, rel);
      if (!fp.startsWith(ROOT)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
      }
      fs.readFile(fp, (err, buf) => {
        if (err) {
          if (rel === 'favicon.ico') {
            res.writeHead(204);
            res.end();
            return;
          }
          notFoundUrls.push(urlPath);
          res.writeHead(404);
          res.end('Not found');
          return;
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

async function auditLayoutAndTargets(page, label, vpName) {
  const audit = await page.evaluate(() => {
    const host = document.getElementById('g1-l5-cars-preview-view');
    const stage = document.getElementById('g1p-stage');
    const html = document.documentElement;
    const isVis = (el) => {
      if (!el) return false;
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden' || Number(st.opacity) === 0) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0.5 && r.height > 0.5;
    };

    const buttons = host ? Array.from(host.querySelectorAll('button')) : [];
    const smallTargets = [];
    const targetSizes = [];
    const visibleRects = [];

    for (const el of buttons) {
      if (!isVis(el)) continue;
      const r = el.getBoundingClientRect();
      const w = Number(r.width.toFixed(1));
      const h = Number(r.height.toFixed(1));
      const id = el.id || el.getAttribute('data-car-id') || el.getAttribute('data-num-choice') || el.textContent.trim().slice(0, 16);
      targetSizes.push({ id, w, h });
      if (w < 43.5 || h < 43.5) {
        smallTargets.push({ id, w, h });
      }
      visibleRects.push({ el, id, rect: r });
    }

    const overlaps = [];
    for (let i = 0; i < visibleRects.length; i += 1) {
      for (let j = i + 1; j < visibleRects.length; j += 1) {
        const a = visibleRects[i];
        const b = visibleRects[j];
        if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
        const ox = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
        const oy = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
        if (ox > 2.5 && oy > 2.5) {
          overlaps.push({ a: a.id, b: b.id, ox: Math.round(ox), oy: Math.round(oy) });
        }
      }
    }

    /* Check counted badge never overlaps any OTHER car tile */
    const badgeOverlaps = [];
    const tiles = host ? Array.from(host.querySelectorAll('.g1p-car-tile')) : [];
    for (const tile of tiles) {
      const badge = tile.querySelector('[data-count-badge="true"][data-visible="true"]');
      if (!badge) continue;
      const br = badge.getBoundingClientRect();
      for (const other of tiles) {
        if (other === tile) continue;
        const or = other.getBoundingClientRect();
        const ox = Math.min(br.right, or.right) - Math.max(br.left, or.left);
        const oy = Math.min(br.bottom, or.bottom) - Math.max(br.top, or.top);
        if (ox > 1 && oy > 1) {
          badgeOverlaps.push({
            from: tile.getAttribute('data-car-id'),
            onto: other.getAttribute('data-car-id'),
            ox: Math.round(ox),
            oy: Math.round(oy)
          });
        }
      }
    }

    /* Check SVG gradient stops & car fills do NOT fall back to black */
    const blackStops = [];
    if (host) {
      host.querySelectorAll('linearGradient stop').forEach((stop) => {
        const sc = getComputedStyle(stop).stopColor;
        if (!sc || sc === 'rgb(0, 0, 0)' || sc === 'rgba(0, 0, 0, 0)') {
          blackStops.push({ gradId: stop.parentElement?.id || '', computed: sc });
        }
      });
    }

    /* Check unique gradient IDs */
    const gradIds = host ? Array.from(host.querySelectorAll('linearGradient')).map((g) => g.id) : [];
    const uniqueGradIds = new Set(gradIds);

    /* Text clipping */
    const clipped = [];
    if (host) {
      host.querySelectorAll('button, h2, p, span').forEach((el) => {
        if (!isVis(el)) return;
        const st = getComputedStyle(el);
        if ((st.overflowX === 'hidden' || st.overflowX === 'clip') && el.scrollWidth > el.clientWidth + 2) {
          clipped.push(el.id || el.textContent.trim().slice(0, 20));
        }
      });
    }

    const cta = document.getElementById('g1p-primary-btn');
    let ctaOk = false;
    let ctaRect = null;
    if (cta && isVis(cta)) {
      const savedScrollY = window.scrollY;
      cta.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      const cr = cta.getBoundingClientRect();
      ctaRect = { w: Math.round(cr.width), h: Math.round(cr.height), bottom: Math.round(cr.bottom) };
      const inVp = cr.top >= 0 && cr.bottom <= window.innerHeight + 2 && cr.left >= 0 && cr.right <= window.innerWidth + 2;
      const hit = document.elementFromPoint(cr.left + cr.width / 2, cr.top + cr.height / 2);
      ctaOk = Boolean(inVp && cr.height >= 47.5 && hit && (cta === hit || cta.contains(hit) || hit.contains(cta)));
      window.scrollTo({ top: savedScrollY, behavior: 'instant' });
      document.documentElement.scrollTop = savedScrollY;
    }

    const minW = targetSizes.length ? Math.min(...targetSizes.map((t) => t.w)) : 0;
    const minH = targetSizes.length ? Math.min(...targetSizes.map((t) => t.h)) : 0;

    return {
      dir: html.getAttribute('dir') || getComputedStyle(html).direction,
      overflowPx: Math.max(0, html.scrollWidth - window.innerWidth),
      stageScrollH: stage ? stage.scrollHeight : 0,
      stageClientH: stage ? stage.clientHeight : 0,
      smallTargets,
      minTargetW: minW,
      minTargetH: minH,
      overlaps,
      badgeOverlaps,
      blackStops,
      gradCount: gradIds.length,
      uniqueGradCount: uniqueGradIds.size,
      clipped,
      ctaOk,
      ctaRect
    };
  });

  assert.equal(audit.dir, 'rtl', `[${vpName}/${label}] dir must be rtl`);
  assert.equal(audit.overflowPx, 0, `[${vpName}/${label}] horizontal overflow=${audit.overflowPx}`);
  assert.equal(audit.smallTargets.length, 0, `[${vpName}/${label}] small targets: ${JSON.stringify(audit.smallTargets)}`);
  assert.equal(audit.overlaps.length, 0, `[${vpName}/${label}] button overlaps: ${JSON.stringify(audit.overlaps)}`);
  assert.equal(audit.badgeOverlaps.length, 0, `[${vpName}/${label}] badge overlaps: ${JSON.stringify(audit.badgeOverlaps)}`);
  assert.equal(audit.blackStops.length, 0, `[${vpName}/${label}] black gradient stops: ${JSON.stringify(audit.blackStops)}`);
  assert.equal(audit.gradCount, audit.uniqueGradCount, `[${vpName}/${label}] duplicate gradient IDs (${audit.gradCount} vs ${audit.uniqueGradCount})`);
  assert.equal(audit.clipped.length, 0, `[${vpName}/${label}] clipped elements: ${JSON.stringify(audit.clipped)}`);
  assert.equal(audit.ctaOk, true, `[${vpName}/${label}] CTA invalid: ${JSON.stringify(audit.ctaRect)}`);

  return Object.assign({ viewport: vpName, state: label }, audit);
}

async function runViewportFullJourney(browser, baseUrl, vp) {
  const ctx = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    isMobile: vp.mobile,
    hasTouch: vp.mobile
  });
  const page = await ctx.newPage();
  const errors = attachErrorCollectors(page);
  const axeSource = fs.readFileSync(AXE_PATH, 'utf8');
  const audits = [];

  const tapTile = async (locator) => {
    if (vp.mobile) await locator.tap();
    else await locator.click();
  };

  try {
    await page.goto(`${baseUrl}/index.html?view=g1_u0_l5_cars_preview&fresh=1`, { waitUntil: 'networkidle' });
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
    });
    await page.locator('#g1-l5-cars-preview-view').waitFor({ state: 'visible' });

    /* 0. Verify simplified Worked Warm-Up first (2 red + 1 blue between them) */
    const warmupInit = await page.evaluate(() => ({
      stepIdx: window.G1L5CarsPreview.getState().stepIdx,
      colors: Array.from(document.querySelectorAll('#g1p-warmup-card [data-warmup-car]')).map((el) =>
        el.getAttribute('data-car-color')
      ),
      narration: document.getElementById('g1p-warmup-narration')?.textContent?.trim() || ''
    }));
    assert.equal(warmupInit.stepIdx, -1, 'Default preview must open on simplified worked warmup');
    assert.deepEqual(warmupInit.colors, ['red', 'blue', 'red'], 'Warmup must show 2 red cars with 1 blue between');
    assert.ok(warmupInit.narration.includes('أَبْحَثُ عَنِ السَّيّاراتِ الْحَمْراءِ'));
    audits.push(await auditLayoutAndTargets(page, 'warmup_0', vp.name));

    await tapTile(page.locator('#g1p-primary-btn')); // 'واحدة' (1)
    assert.equal(
      await page.locator('[data-warmup-car="warm_1"] [data-count-badge-text]').textContent(),
      '1'
    );
    await tapTile(page.locator('#g1p-primary-btn')); // 'اثنتان' (2)
    assert.equal(
      await page.locator('[data-warmup-car="warm_3"] [data-count-badge-text]').textContent(),
      '2'
    );
    audits.push(await auditLayoutAndTargets(page, 'warmup_done', vp.name));
    await page.screenshot({ path: path.join(SHOTS_DIR, `${vp.name}-00-warmup-done.png`) });

    await tapTile(page.locator('#g1p-primary-btn')); // 'أبدأ أستكشف' -> enters 21-car textbook scene

    /* Wait for entry wheel animation to finish cleanly */
    await page.waitForFunction(() => window.G1L5CarsPreview?.getState()?.entrySettled === true, { timeout: 3000 });
    await page.waitForTimeout(80);

    /* 1. Verify actual DOM cars: 21 cars (6 red, 7 green, 8 blue) in exact Page 16 sequence */
    const domCars = await page.evaluate(() => {
      const tiles = Array.from(document.querySelectorAll('#g1p-cars-grid .g1p-car-tile'));
      return tiles.map((t) => ({
        id: t.getAttribute('data-car-id'),
        color: t.getAttribute('data-car-color'),
        aria: t.getAttribute('aria-label'),
        box: t.getBoundingClientRect().toJSON()
      }));
    });
    assert.equal(domCars.length, 21, 'Must render 21 cars');
    assert.deepEqual(domCars.map((c) => c.color), EXPECTED_FLAT, 'Car sequence must match Page 16');
    const countByColor = domCars.reduce((acc, c) => {
      acc[c.color] = (acc[c.color] || 0) + 1;
      return acc;
    }, {});
    assert.deepEqual(countByColor, { red: 6, green: 7, blue: 8 }, 'Color counts must be 6/7/8');
    assert.ok(domCars.every((c) => c.aria && c.aria.includes('سيارة ')), 'Every car needs Arabic aria-label');

    /* Verify dial starts at 0 and tapped counter starts at 0 */
    assert.equal((await page.locator('#g1p-cars-tapped-num').textContent()).trim(), '0');
    assert.equal((await page.locator('#g1z-dial-readout-q_red').textContent()).trim(), '0');

    audits.push(await auditLayoutAndTargets(page, 'settled', vp.name));
    await page.screenshot({ path: path.join(SHOTS_DIR, `${vp.name}-01-settled.png`) });

    /* 2. On phone, test vertical touch scroll starting ON TOP OF a car without triggering an accidental count */
    if (vp.mobile) {
      const canScroll = await page.evaluate(() => {
        const s = document.getElementById('g1p-stage');
        const docScroll = document.documentElement.scrollHeight - window.innerHeight;
        const stageScroll = s ? s.scrollHeight - s.clientHeight : 0;
        return Math.max(docScroll, stageScroll) > 8;
      });
      if (vp.name === 'phone-320x568') {
        assert.equal(canScroll, true, '320x568 must have natural vertical scroll room to verify swipe gesture');
      }
      if (canScroll) {
        const carBox = await page.locator('#g1p-cars-grid .g1p-car-tile[data-car-color="red"]').first().boundingBox();
        const cdp = await ctx.newCDPSession(page);
        const startX = Math.round(carBox.x + carBox.width / 2);
        const startY = Math.round(carBox.y + carBox.height / 2);
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchStart',
          touchPoints: [{ x: startX, y: startY, radiusX: 6, radiusY: 6, force: 1 }]
        });
        for (let step = 1; step <= 6; step += 1) {
          await cdp.send('Input.dispatchTouchEvent', {
            type: 'touchMove',
            touchPoints: [{ x: startX, y: startY - step * 18, radiusX: 6, radiusY: 6, force: 1 }]
          });
          await page.waitForTimeout(18);
        }
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchEnd',
          touchPoints: []
        });
        await page.waitForTimeout(120);
        const afterScrollState = await page.evaluate(() => ({
          scrollTop: Math.max(window.scrollY, document.documentElement.scrollTop, document.getElementById('g1p-stage').scrollTop),
          tappedCount: window.G1L5CarsPreview.getState().tappedIds.length
        }));
        assert.ok(afterScrollState.scrollTop > 10, `${vp.name} vertical swipe inside scene must scroll view`);
        assert.equal(afterScrollState.tappedCount, 0, `${vp.name} vertical swipe on car must NOT register a tap count`);
        await page.evaluate(() => {
          window.scrollTo(0, 0);
          document.getElementById('g1p-stage').scrollTop = 0;
        });
        await page.waitForTimeout(40);
      }
    }

    /* 3. Question 1 (Red -> 6): repeated tap on same car + fast consecutive taps on 2 cars + 2 wrong-color taps */
    const redTiles = page.locator('#g1p-cars-grid .g1p-car-tile[data-car-color="red"]');
    const beforeBoxes = await page.evaluate(() =>
      Array.from(document.querySelectorAll('#g1p-cars-grid .g1p-car-tile')).map((t) => {
        const art = t.querySelector('.g1p-car-art')?.getBoundingClientRect();
        return art ? `${Math.round(art.x)},${Math.round(art.y + window.scrollY)}` : '';
      })
    );

    /* Tap Red #1 once -> 1, repeat tap TWICE -> stays 1! */
    await tapTile(redTiles.nth(0));
    await tapTile(redTiles.nth(0));
    await tapTile(redTiles.nth(0));
    assert.equal(await redTiles.nth(0).locator('[data-count-badge-text]').textContent(), '1');
    assert.equal((await page.locator('#g1p-cars-tapped-num').textContent()).trim(), '1');
    assert.equal((await page.locator('#g1z-dial-readout-q_red').textContent()).trim(), '1');

    /* Fast consecutive taps on two different red cars */
    await tapTile(redTiles.nth(1));
    await tapTile(redTiles.nth(2));
    assert.equal(await redTiles.nth(1).locator('[data-count-badge-text]').textContent(), '2');
    assert.equal(await redTiles.nth(2).locator('[data-count-badge-text]').textContent(), '3');
    assert.equal((await page.locator('#g1p-cars-tapped-num').textContent()).trim(), '3');
    assert.equal((await page.locator('#g1z-dial-readout-q_red').textContent()).trim(), '3');

    /* Verify cars stay stationary while counting */
    const afterBoxes = await page.evaluate(() =>
      Array.from(document.querySelectorAll('#g1p-cars-grid .g1p-car-tile')).map((t) => {
        const art = t.querySelector('.g1p-car-art')?.getBoundingClientRect();
        return art ? `${Math.round(art.x)},${Math.round(art.y + window.scrollY)}` : '';
      })
    );
    assert.deepEqual(afterBoxes, beforeBoxes, `${vp.name} cars must remain stationary during counting`);

    audits.push(await auditLayoutAndTargets(page, 'counting', vp.name));
    await page.screenshot({ path: path.join(SHOTS_DIR, `${vp.name}-02-counting.png`) });

    /* Wrong-color tap #1 (blue) & #2 (green): must preserve progress (3) and show hint */
    await tapTile(page.locator('#g1p-cars-grid .g1p-car-tile[data-car-color="blue"]').first());
    assert.equal((await page.locator('#g1p-feedback').getAttribute('data-tone')), 'hint');
    assert.equal((await page.locator('#g1p-cars-tapped-num').textContent()).trim(), '3');
    await tapTile(page.locator('#g1p-cars-grid .g1p-car-tile[data-car-color="green"]').first());
    assert.equal((await page.locator('#g1p-feedback').getAttribute('data-tone')), 'hint');
    assert.equal((await page.locator('#g1p-cars-tapped-num').textContent()).trim(), '3');

    /* Numeric Error 1 -> opens visual helper without spoiling target answer */
    await tapTile(page.locator('#g1p-primary-btn'));
    await page.locator('#g1z-helper-q_red').waitFor({ state: 'visible' });
    const err1Text = (await page.locator('#g1z-helper-q_red').textContent()) + ' ' + (await page.locator('#g1p-feedback-text').textContent());
    assert.equal(err1Text.includes('6'), false, 'Error 1 helper/feedback must never leak target answer 6');
    await page.locator('#g1z-helper-q_red').scrollIntoViewIfNeeded();
    await page.waitForTimeout(80);
    audits.push(await auditLayoutAndTargets(page, 'error1_helper', vp.name));
    await page.screenshot({ path: path.join(SHOTS_DIR, `${vp.name}-03-error1-helper.png`) });

    /* Numeric Error 2 -> opens reasonable choices [5, 6, 7] without spoiling answer */
    await tapTile(page.locator('#g1p-primary-btn'));
    await page.locator('#g1z-guided-cards-q_red .g1n-num-card').first().waitFor({ state: 'visible' });
    const err2CardChoices = await page.evaluate(() =>
      Array.from(document.querySelectorAll('#g1z-guided-cards-q_red .g1n-num-card')).map((b) =>
        Number(b.getAttribute('data-num-choice'))
      )
    );
    assert.deepEqual(err2CardChoices, [5, 6, 7], 'Error 2 choices for red cars should be [5, 6, 7]');
    const err2Fb = (await page.locator('#g1p-feedback-text').textContent()) || '';
    assert.equal(err2Fb.includes('6'), false, 'Error 2 feedback must never reveal the answer 6');
    await page.locator('#g1p-primary-btn').scrollIntoViewIfNeeded();
    await page.waitForTimeout(80);
    audits.push(await auditLayoutAndTargets(page, 'error2_cards', vp.name));
    await page.screenshot({ path: path.join(SHOTS_DIR, `${vp.name}-04-error2-cards.png`) });

    /* Run axe-core on error2 + helper state (most crowded state) */
    await page.evaluate(axeSource);
    const axeRes = await page.evaluate(async () => await window.axe.run(document.getElementById('g1-l5-cars-preview-view')));
    assert.equal(axeRes.violations.length, 0, `[${vp.name}] axe violations: ${JSON.stringify(axeRes.violations)}`);

    /* Complete counting remaining 3 red cars (total 6) & submit */
    await tapTile(redTiles.nth(3));
    await tapTile(redTiles.nth(4));
    await tapTile(redTiles.nth(5));
    assert.equal((await page.locator('#g1p-cars-tapped-num').textContent()).trim(), '6');
    await tapTile(page.locator('#g1p-primary-btn'));
    assert.equal(await page.locator('#g1p-feedback').getAttribute('data-tone'), 'correct');

    /* Transition -> Question 2 (Green -> 7), verify resets to 0 and scaffolding withdrawn */
    await tapTile(page.locator('#g1p-primary-btn'));
    await page.waitForTimeout(60);
    assert.equal((await page.locator('#g1p-cars-tapped-num').textContent()).trim(), '0');
    assert.equal((await page.locator('#g1z-dial-readout-q_green').textContent()).trim(), '0');
    assert.equal(await page.locator('#g1z-helper-q_green').count(), 0, 'Scaffolding must be withdrawn for next color');
    assert.equal(await page.locator('#g1z-guided-cards-q_green').count(), 0, 'Guided cards must be withdrawn for next color');
    audits.push(await auditLayoutAndTargets(page, 'transition_green', vp.name));
    await page.screenshot({ path: path.join(SHOTS_DIR, `${vp.name}-05-green-question.png`) });

    const greenTiles = page.locator('#g1p-cars-grid .g1p-car-tile[data-car-color="green"]');
    for (let i = 0; i < 7; i += 1) {
      await tapTile(greenTiles.nth(i));
    }
    assert.equal((await page.locator('#g1p-cars-tapped-num').textContent()).trim(), '7');
    await tapTile(page.locator('#g1p-primary-btn'));
    assert.equal(await page.locator('#g1p-feedback').getAttribute('data-tone'), 'correct');

    /* Transition -> Question 3 (Blue -> 8), verify resets to 0 */
    await tapTile(page.locator('#g1p-primary-btn'));
    await page.waitForTimeout(60);
    assert.equal((await page.locator('#g1p-cars-tapped-num').textContent()).trim(), '0');
    assert.equal((await page.locator('#g1z-dial-readout-q_blue').textContent()).trim(), '0');
    const blueTiles = page.locator('#g1p-cars-grid .g1p-car-tile[data-car-color="blue"]');
    for (let i = 0; i < 8; i += 1) {
      await tapTile(blueTiles.nth(i));
    }
    assert.equal((await page.locator('#g1p-cars-tapped-num').textContent()).trim(), '8');
    await tapTile(page.locator('#g1p-primary-btn'));
    assert.equal(await page.locator('#g1p-feedback').getAttribute('data-tone'), 'correct');

    /* Completion screen -> audit & screenshot -> Replay */
    await tapTile(page.locator('#g1p-primary-btn'));
    await page.locator('.g1p-summary-card').waitFor({ state: 'visible' });
    audits.push(await auditLayoutAndTargets(page, 'completion', vp.name));
    await page.screenshot({ path: path.join(SHOTS_DIR, `${vp.name}-06-completion.png`) });

    await tapTile(page.locator('#g1p-summary-replay'));
    await page.waitForFunction(() => window.G1L5CarsPreview?.getState()?.stepIdx === -1, { timeout: 3000 });
    assert.equal(await page.evaluate(() => window.G1L5CarsPreview.getState().stepIdx), -1);
    assert.equal(await page.evaluate(() => window.G1L5CarsPreview.getState().warmupSub), 0);

    assert.deepEqual(errors, [], `[${vp.name}] runtime errors: ${errors.join('; ')}`);
    return { vp: vp.name, audits };
  } finally {
    await ctx.close();
  }
}

async function runKeyboardLeaveAndReducedMotionChecks(browser, baseUrl) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: false, hasTouch: false });
  const page = await ctx.newPage();
  const errors = attachErrorCollectors(page);

  try {
    /* 1. Leave mid-entry (~140ms) and return */
    await page.goto(`${baseUrl}/index.html?view=g1_u0_l5_cars_preview&fresh=1&step=cars`, { waitUntil: 'domcontentloaded' });
    await page.locator('#g1-l5-cars-preview-view').waitFor({ state: 'visible' });
    await page.waitForTimeout(140);
    await page.locator('#g1p-exit-btn').click();
    await page.waitForTimeout(150);
    const leftCleanly = await page.evaluate(() => ({
      isOpen: window.G1L5CarsPreview.isOpen(),
      bodyView: document.body.dataset.view
    }));
    assert.equal(leftCleanly.isOpen, false);
    assert.equal(leftCleanly.bodyView, 'map');

    /* Re-open cleanly on explore stage and wait for entry settle */
    await page.evaluate(() => window.G1L5CarsPreview.open({ fresh: true, skipWarmup: true }));
    await page.waitForFunction(() => window.G1L5CarsPreview?.getState()?.entrySettled === true, { timeout: 3000 });

    /* 2. Keyboard focus ring + Enter/Space counting */
    const firstRed = page.locator('#g1p-cars-grid .g1p-car-tile[data-car-color="red"]').nth(0);
    const secondRed = page.locator('#g1p-cars-grid .g1p-car-tile[data-car-color="red"]').nth(1);
    await firstRed.focus();
    const hasVisibleFocus = await page.evaluate(() => {
      const el = document.activeElement;
      const st = getComputedStyle(el);
      return st.outlineStyle !== 'none' || (st.boxShadow && st.boxShadow !== 'none');
    });
    assert.equal(hasVisibleFocus, true, 'Keyboard-focused car tile must have visible focus style');
    await page.keyboard.press('Enter');
    await secondRed.focus();
    await page.keyboard.press(' ');
    assert.equal((await page.locator('#g1p-cars-tapped-num').textContent()).trim(), '2');

    /* 3. Desktop 1280x800 3x7 check & screenshot */
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.waitForTimeout(80);
    const deskAudit = await auditLayoutAndTargets(page, 'desktop_3x7', 'desktop-1280');
    await page.screenshot({ path: path.join(SHOTS_DIR, 'desktop-1280-01-3x7.png') });

    assert.deepEqual(errors, [], `Keyboard/mid-exit runtime errors: ${errors.join('; ')}`);
  } finally {
    await ctx.close();
  }

  /* 4. Reduced motion check */
  const rmCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce'
  });
  const rmPage = await rmCtx.newPage();
  const rmErrors = attachErrorCollectors(rmPage);
  try {
    await rmPage.goto(`${baseUrl}/index.html?view=g1_u0_l5_cars_preview&fresh=1&step=cars`, { waitUntil: 'load' });
    const immediateSettled = await rmPage.evaluate(() => window.G1L5CarsPreview?.getState()?.entrySettled === true);
    assert.equal(immediateSettled, true, 'With prefers-reduced-motion: reduce, cars must settle immediately');
    await rmPage.locator('#g1p-cars-grid .g1p-car-tile[data-car-color="red"]').first().tap();
    assert.equal((await rmPage.locator('#g1p-cars-tapped-num').textContent()).trim(), '1');
    assert.deepEqual(rmErrors, [], `Reduced motion runtime errors: ${rmErrors.join('; ')}`);
  } finally {
    await rmCtx.close();
  }
}

async function recordShortDemoClip(browser, baseUrl) {
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    recordVideo: { dir: VIDEO_DIR, size: { width: 390, height: 844 } }
  });
  const page = await ctx.newPage();
  const errors = attachErrorCollectors(page);
  let savedVideoPath = '';

  try {
    await page.goto(`${baseUrl}/index.html?view=g1_u0_l5_cars_preview&fresh=1&step=cars`, { waitUntil: 'load' });
    /* Capture ~850ms covering cars rolling in & stopping cleanly */
    await page.waitForFunction(() => window.G1L5CarsPreview?.getState()?.entrySettled === true, { timeout: 3000 });
    await page.waitForTimeout(350);
    /* Count 2 consecutive red cars with clear pauses for visual review */
    const redTiles = page.locator('#g1p-cars-grid .g1p-car-tile[data-car-color="red"]');
    await redTiles.nth(0).tap();
    await page.waitForTimeout(480);
    await redTiles.nth(1).tap();
    await page.waitForTimeout(550);
    assert.equal((await page.locator('#g1p-cars-tapped-num').textContent()).trim(), '2');
    assert.deepEqual(errors, [], `Video clip runtime errors: ${errors.join('; ')}`);
  } finally {
    const vid = page.video();
    await ctx.close();
    if (vid) {
      savedVideoPath = path.join(OUT_DIR, 'cars-entry-and-two-taps.webm');
      await vid.saveAs(savedVideoPath);
    }
  }
  return savedVideoPath;
}

async function main() {
  fs.mkdirSync(SHOTS_DIR, { recursive: true });
  fs.mkdirSync(VIDEO_DIR, { recursive: true });
  const { server, baseUrl, notFoundUrls } = await startStaticServer();
  const browser = await chromium.launch({ headless: true });

  try {
    const phone320 = await runViewportFullJourney(browser, baseUrl, { name: 'phone-320x568', width: 320, height: 568, mobile: true });
    const phone390 = await runViewportFullJourney(browser, baseUrl, { name: 'phone-390x844', width: 390, height: 844, mobile: true });
    await runKeyboardLeaveAndReducedMotionChecks(browser, baseUrl);
    const videoPath = await recordShortDemoClip(browser, baseUrl);

    assert.deepEqual(notFoundUrls, [], `404 URLs: ${notFoundUrls.join(', ')}`);

    const summary = {
      timestamp: new Date().toISOString(),
      outDir: OUT_DIR,
      videoPath,
      minTouchTargetCssPx: {
        '320x568': {
          w: Math.min(...phone320.audits.map((a) => a.minTargetW)),
          h: Math.min(...phone320.audits.map((a) => a.minTargetH))
        },
        '390x844': {
          w: Math.min(...phone390.audits.map((a) => a.minTargetW)),
          h: Math.min(...phone390.audits.map((a) => a.minTargetH))
        }
      },
      auditsCount: phone320.audits.length + phone390.audits.length,
      audits: [...phone320.audits, ...phone390.audits]
    };
    const jsonPath = path.join(OUT_DIR, 'cars-preview-report.json');
    fs.writeFileSync(jsonPath, JSON.stringify(summary, null, 2), 'utf8');

    console.log('CARS_PREVIEW_ALL_PASSED=1');
    console.log(`REPORT_JSON=${jsonPath}`);
    console.log(`VIDEO_PATH=${videoPath}`);
    console.log(`MIN_TARGET_320=${summary.minTouchTargetCssPx['320x568'].w}x${summary.minTouchTargetCssPx['320x568'].h}`);
    console.log(`MIN_TARGET_390=${summary.minTouchTargetCssPx['390x844'].w}x${summary.minTouchTargetCssPx['390x844'].h}`);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
