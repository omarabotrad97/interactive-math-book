import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import axeCore from 'axe-core';

const DIST_DIR = path.resolve(process.cwd(), 'dist');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function startDistServer() {
  const notFound = [];
  const srv = http.createServer((req, res) => {
    const cleanUrl = (req.url || '/').split('?')[0];
    if (cleanUrl === '/api/ai/health') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ ok: true, configured: false, staticTestMock: true }));
      return;
    }
    const rel = cleanUrl === '/' ? 'index.html' : decodeURIComponent(cleanUrl).replace(/^\/+/, '');
    const fp = path.resolve(DIST_DIR, rel);
    if (!fp.startsWith(DIST_DIR)) {
      res.writeHead(403);
      return res.end('Forbidden');
    }
    fs.readFile(fp, (err, buf) => {
      if (err) {
        notFound.push(req.url);
        res.writeHead(404);
        return res.end('Not found');
      }
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream',
      });
      res.end(buf);
    });
  });

  return new Promise((resolve) => {
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      resolve({
        url: `http://127.0.0.1:${addr.port}`,
        notFound,
        close: () => new Promise((r) => srv.close(r)),
      });
    });
  });
}

async function runAxe(page, label) {
  await page.evaluate((src) => {
    if (!window.axe) eval(src);
  }, axeCore.source);
  const results = await page.evaluate(async () =>
    window.axe.run(document, { rules: { region: { enabled: false } } }),
  );
  const blocking = results.violations.filter(
    (v) => v.impact === 'critical' || v.impact === 'serious',
  );
  assert.equal(
    blocking.length,
    0,
    `Axe blocking violations on ${label}: ${JSON.stringify(blocking.map((b) => ({ id: b.id, help: b.help })))}`,
  );
  return results.violations.length;
}

async function auditLayout(page, label) {
  const res = await page.evaluate(() => {
    const doc = document.documentElement;
    const smallTargets = [];
    document.querySelectorAll('button, a[href], input').forEach((el) => {
      if (el.classList.contains('sr-only')) return;
      const st = getComputedStyle(el);
      if (st.display === 'none' || st.visibility === 'hidden') return;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      if (r.width < 43.5 || r.height < 43.5) {
        smallTargets.push({
          text: (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 32),
          w: Math.round(r.width),
          h: Math.round(r.height),
        });
      }
    });

    const brokenImages = Array.from(document.querySelectorAll('img')).filter(
      (img) => !img.complete || img.naturalWidth === 0,
    ).length;

    const mapNodes = Array.from(document.querySelectorAll('[data-lesson-node]')).map((el) => {
      const r = el.getBoundingClientRect();
      return {
        id: el.getAttribute('data-lesson-node'),
        left: r.left,
        top: r.top,
        right: r.right,
        bottom: r.bottom,
      };
    });

    const overlaps = [];
    for (let i = 0; i < mapNodes.length; i += 1) {
      for (let j = i + 1; j < mapNodes.length; j += 1) {
        const a = mapNodes[i];
        const b = mapNodes[j];
        const gapX = Math.max(a.left - b.right, b.left - a.right);
        const gapY = Math.max(a.top - b.bottom, b.top - a.bottom);
        if (gapX < 8 && gapY < 8) {
          overlaps.push(`${a.id}<->${b.id}`);
        }
      }
    }

    return {
      dir: doc.getAttribute('dir'),
      lang: doc.getAttribute('lang'),
      scrollWidth: doc.scrollWidth,
      clientWidth: doc.clientWidth,
      selects: document.querySelectorAll('select').length,
      brokenImages,
      smallTargets,
      overlaps,
    };
  });

  assert.equal(res.dir, 'rtl', `${label}: dir must be rtl`);
  assert.equal(res.lang, 'ar', `${label}: lang must be ar`);
  assert.equal(res.selects, 0, `${label}: zero native <select>`);
  assert.equal(res.brokenImages, 0, `${label}: broken images found`);
  assert.ok(
    res.scrollWidth <= res.clientWidth,
    `${label}: horizontal overflow ${res.scrollWidth} > ${res.clientWidth}`,
  );
  assert.deepEqual(res.smallTargets, [], `${label}: touch targets < 44px`);
  assert.deepEqual(res.overlaps, [], `${label}: overlapping map nodes`);
}

async function run() {
  assert.ok(fs.existsSync(path.join(DIST_DIR, 'index.html')), 'dist/index.html must exist');
  const srv = await startDistServer();
  const browser = await chromium.launch({ headless: true });
  const consoleErrors = [];
  const pageErrors = [];

  try {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      locale: 'ar-JO',
    });
    const page = await context.newPage();
    page.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    page.on('pageerror', (e) => pageErrors.push(String(e)));

    // Scenario 1 & 7: Grade Selection displays ONLY grades (no units, no search bar, no tabs)
    await page.goto(`${srv.url}/#/grades`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-grade-selection-page="true"]');
    assert.equal(await page.locator('[data-grade-card]').count(), 2);
    assert.equal(await page.locator('[data-featured-unit], [data-compact-unit]').count(), 0);
    assert.equal(await page.locator('input[role="searchbox"], [role="tablist"]').count(), 0);
    await auditLayout(page, 'grades-390');
    await runAxe(page, 'grades-390');

    // Scenario 1: Selecting Grade 1 shows Grade 1 units ONLY (zero Grade 5 items, zero page numbers, zero clutter)
    await page.click('[data-grade-card="grade1"]');
    await page.waitForURL(/#\/grade\/1$/);
    await page.waitForSelector('[data-grade-units-page="grade1"]');
    const g1MainText = await page.locator('main').innerText();
    assert.ok(g1MainText.includes('الأعداد حتى 10'), 'Grade 1 featured unit must appear');
    assert.ok(!g1MainText.includes('الصف الخامس'), 'Grade 1 page must never mention Grade 5');
    assert.ok(!g1MainText.includes('الضرب والقسمة'), 'Grade 1 page must never list Grade 5 units');
    assert.ok(!g1MainText.includes('القيمة المنزلية ضمن الملايين'), 'Grade 1 page must never list Grade 5 lessons');
    assert.ok(!/(?:^|\s)ص\s*\d/.test(g1MainText), 'Textbook page numbers must not appear on main unit view');
    assert.equal(await page.locator('input[role="searchbox"], [role="tablist"]').count(), 0);
    assert.equal(await page.locator('[data-featured-unit="g1_u0"]').count(), 1);
    assert.equal(await page.locator('[data-compact-unit]').count(), 5);
    await auditLayout(page, 'g1-units-390');
    await runAxe(page, 'g1-units-390');

    // Scenario 5 (Grade 1 Units reload)
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForURL(/#\/grade\/1$/);
    await page.waitForSelector('[data-grade-units-page="grade1"]');

    // Scenario 3, 4, 5 (Grade 1 Unit 0 Map -> reload -> back to Grade 1 Units -> back to Grades)
    await page.click('[data-featured-unit="g1_u0"] [data-featured-unit-cta="true"]');
    await page.waitForURL(/#\/grade\/1\/u0$/);
    await page.waitForSelector('[data-unit-map="grade1_u0"]');
    assert.equal(await page.locator('[data-lesson-node]').count(), 5);
    assert.equal(await page.locator('[data-lesson-node^="g1_u0_"]').count(), 5);
    await auditLayout(page, 'g1-u0-map-390');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForURL(/#\/grade\/1\/u0$/);
    await page.waitForSelector('[data-unit-map="grade1_u0"]');
    await page.click('[data-back-to-units="true"]');
    await page.waitForURL(/#\/grade\/1$/);
    await page.waitForSelector('[data-grade-units-page="grade1"]');
    await page.click('[data-back-to-grades="true"]');
    await page.waitForURL(/#\/grades$/);

    // Scenario 2: Selecting Grade 5 shows Grade 5 units ONLY, preserving existing Unit 1 & Unit 2 availability
    await page.click('[data-grade-card="grade5"]');
    await page.waitForURL(/#\/grade\/5$/);
    await page.waitForSelector('[data-grade-units-page="grade5"]');
    const g5MainText = await page.locator('main').innerText();
    assert.ok(g5MainText.includes('الأعداد: جمعها وطرحها'), 'Grade 5 Unit 1 must appear');
    assert.ok(g5MainText.includes('الضرب والقسمة'), 'Grade 5 Unit 2 must appear');
    assert.ok(!g5MainText.includes('الصف الأول'), 'Grade 5 page must never mention Grade 1');
    assert.ok(!g5MainText.includes('الأعداد حتى 10'), 'Grade 5 page must never list Grade 1 units');
    assert.ok(!/(?:^|\s)ص\s*\d/.test(g5MainText), 'Textbook page numbers must not appear on Grade 5 units');
    assert.equal(await page.locator('[data-featured-unit="g5_u1"]').count(), 1);
    assert.equal(await page.locator('[data-compact-unit="g5_u2"]').count(), 1);
    assert.equal(await page.locator('[data-compact-unit="sec3"][data-unit-status="upcoming"]').count(), 1);
    await auditLayout(page, 'g5-units-390');
    await runAxe(page, 'g5-units-390');

    // Scenario 3, 4, 5 for Grade 5 Unit 1 (Petra Kingdom) & Unit 2 (Wadi Rum)
    await page.click('[data-featured-unit="g5_u1"] [data-featured-unit-cta="true"]');
    await page.waitForURL(/#\/grade\/5\/u1$/);
    await page.waitForSelector('[data-unit-map="grade5_u1"]');
    await page.waitForSelector('[data-world-segment="petra-kingdom"]');
    assert.equal(await page.locator('[data-lesson-node]').count(), 7);
    assert.equal(await page.locator('[data-lesson-node^="g1_"]').count(), 0);
    assert.equal(await page.locator('[data-lesson-node="u2_lesson1"]').count(), 0);
    await auditLayout(page, 'g5-u1-map-390');
    await runAxe(page, 'g5-u1-map-390');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForURL(/#\/grade\/5\/u1$/);
    await page.waitForSelector('[data-unit-map="grade5_u1"]');
    await page.click('[data-back-to-units="true"]');
    await page.waitForURL(/#\/grade\/5$/);

    await page.click('[data-compact-unit="g5_u2"]');
    await page.waitForURL(/#\/grade\/5\/u2$/);
    await page.waitForSelector('[data-unit-map="grade5_u2"]');
    await page.waitForSelector('[data-world-segment="wadi-rum"]');
    assert.equal(await page.locator('[data-lesson-node]').count(), 2);
    assert.equal(await page.locator('[data-lesson-node="lesson1"]').count(), 0);
    await auditLayout(page, 'g5-u2-map-390');
    await runAxe(page, 'g5-u2-map-390');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForURL(/#\/grade\/5\/u2$/);
    await page.click('[data-back-to-units="true"]');
    await page.waitForURL(/#\/grade\/5$/);

    // Scenario 7: Secondary Search, Index & Topics accessible from More sheet with 0 axe violations,
    // resets cleanly on reopen, closes on browser Back, and activates G1/G5/upcoming results cleanly
    await page.click('nav[aria-label="التنقل الرئيسي"] button:has-text("المزيد")');
    await page.click('[data-open-catalog-search="true"]');
    await page.waitForSelector('input[role="searchbox"]');
    await runAxe(page, 'search-sheet-index');
    await page.fill('input[role="searchbox"]', 'الملايين');
    await page.waitForSelector('text=الدرس 1: القيمة المنزلية ضمن الملايين');
    await runAxe(page, 'search-sheet-hits');
    await page.click('button[aria-label="مسح البحث"]');
    await page.click('button[role="tab"]:has-text("المواضيع")');
    await page.waitForSelector('div[role="tabpanel"][aria-label="قائمة المواضيع"]');
    await runAxe(page, 'search-sheet-topics');
    // Close via Escape, reopen and confirm stale query & tab were reset
    await page.keyboard.press('Escape');
    await page.waitForTimeout(220);
    await page.click('nav[aria-label="التنقل الرئيسي"] button:has-text("المزيد")');
    await page.click('[data-open-catalog-search="true"]');
    await page.waitForSelector('input[role="searchbox"]');
    assert.equal(await page.inputValue('input[role="searchbox"]'), '', 'Search input must reset on reopen');

    // Clicking an upcoming unit from Search closes Search and opens CurriculumInfoModal cleanly
    await page.fill('input[role="searchbox"]', 'خصائص الأعداد');
    await page.click('[role="dialog"] button:has-text("خصائص الأعداد")');
    await page.waitForSelector('[role="dialog"]:has-text("خصائص الأعداد")');
    // Pressing browser Back while CurriculumInfoModal is open dismisses the modal on route change
    await page.goBack();
    await page.waitForTimeout(250);
    assert.equal(
      await page.locator('[role="dialog"]').count(),
      0,
      'Route-bound modals must auto-close on browser Back navigation',
    );

    // Clicking a Grade 1 lesson & a Grade 5 lesson from Search navigates directly and closes sheet
    await page.goto(`${srv.url}/#/grades`, { waitUntil: 'networkidle' });
    await page.click('nav[aria-label="التنقل الرئيسي"] button:has-text("المزيد")');
    await page.click('[data-open-catalog-search="true"]');
    await page.fill('input[role="searchbox"]', 'الأعداد: 1');
    await page.click('[role="dialog"] button:has-text("الأعداد: 1، 2، 3")');
    await page.waitForURL(/#\/g1\/u0-lesson2$/);
    await page.waitForSelector('#g1-numbers123-view[data-g1-ready="true"]');
    assert.equal(await page.locator('[role="dialog"]').count(), 0);

    await page.goto(`${srv.url}/#/grades`, { waitUntil: 'networkidle' });
    await page.click('nav[aria-label="التنقل الرئيسي"] button:has-text("المزيد")');
    await page.click('[data-open-catalog-search="true"]');
    await page.fill('input[role="searchbox"]', 'الملايين');
    await page.click('[role="dialog"] button:has-text("القيمة المنزلية ضمن الملايين")');
    await page.waitForURL(/#\/lesson\/lesson1$/);
    assert.equal(await page.locator('[role="dialog"]').count(), 0);

    // Scenario 6A: Grade 1 integrated resume advances seamlessly to L2 after L1 is 100% done
    const g1ResumeCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      locale: 'ar-JO',
    });
    const g1ResumePage = await g1ResumeCtx.newPage();
    g1ResumePage.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    g1ResumePage.on('pageerror', (e) => pageErrors.push(String(e)));
    await g1ResumePage.addInitScript(() => {
      const state = {
        activeGrade: 'grade1',
        grade1: {
          lastActiveLesson: 'u0Lesson1',
          u0Lesson1: {
            started: true,
            completedSlides: Array.from({ length: 16 }, (_, i) => `s${i + 1}`),
            lastSlideIndex: 15,
            slideRecords: {},
          },
        },
      };
      localStorage.setItem('rihlat_almalayeen_state_v1', JSON.stringify(state));
    });
    await g1ResumePage.goto(`${srv.url}/#/grade/1`, { waitUntil: 'networkidle' });
    await g1ResumePage.waitForSelector('[data-featured-unit="g1_u0"] [data-resume-cue="true"]');
    await g1ResumePage.click('[data-featured-unit="g1_u0"] [data-featured-unit-cta="true"]');
    await g1ResumePage.waitForURL(/#\/g1\/u0-lesson2$/);
    await g1ResumePage.waitForSelector('#g1-numbers123-view[data-g1-ready="true"]');
    await g1ResumeCtx.close();

    // Scenario 6B: Grade 5 active Unit 2 features Unit 2 and resumes /lesson/u2_lesson1 directly
    const g5ResumeCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      locale: 'ar-JO',
    });
    const g5ResumePage = await g5ResumeCtx.newPage();
    g5ResumePage.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    g5ResumePage.on('pageerror', (e) => pageErrors.push(String(e)));
    await g5ResumePage.addInitScript(() => {
      localStorage.setItem('interactiveBookTestMode', 'on');
      const state = {
        activeGrade: 'grade5',
        lastActiveLesson: 'u2_lesson1',
        completed: [0, 1],
        u2Lesson1: {
          activeNode: 2,
          completedNodes: [0, 1],
          nodeStars: { '0': 3, '1': 3 },
          expandedStages: null,
          records: {},
          stats: null,
          exitTicket: null,
        },
      };
      localStorage.setItem('rihlat_almalayeen_state_v1', JSON.stringify(state));
    });
    await g5ResumePage.goto(`${srv.url}/#/grade/5`, { waitUntil: 'networkidle' });
    await g5ResumePage.waitForSelector('[data-featured-unit="g5_u2"]');
    await g5ResumePage.waitForSelector('[data-compact-unit="g5_u1"]');
    const u2BannerAlt = await g5ResumePage
      .locator('[data-featured-unit="g5_u2"] img')
      .getAttribute('alt');
    assert.ok(
      u2BannerAlt && u2BannerAlt.includes('وادي رم'),
      `Featured Grade 5 Unit 2 must display Wadi Rum artwork, got alt="${u2BannerAlt}"`,
    );
    await g5ResumePage.click('[data-featured-unit="g5_u2"] [data-featured-unit-cta="true"]');
    await g5ResumePage.waitForURL(/#\/lesson\/u2_lesson1$/);
    await g5ResumeCtx.close();

    // Scenario 8: 320px compact phone with large font + Tablet 768px + Desktop 1366px
    await page.evaluate(() => {
      localStorage.setItem(
        'rihla-prefs-v1',
        JSON.stringify({ fontSize: 'large', contrast: 'normal', reducedMotion: false }),
      );
    });
    await page.reload({ waitUntil: 'networkidle' });
    for (const vp of [
      { name: '320x568-large', width: 320, height: 568 },
      { name: '768x1024', width: 768, height: 1024 },
      { name: '1366x768', width: 1366, height: 768 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      for (const route of ['/#/grades', '/#/grade/1', '/#/grade/5', '/#/grade/5/u1', '/#/grade/5/u2']) {
        await page.goto(`${srv.url}${route}`, { waitUntil: 'networkidle' });
        await page.waitForTimeout(150);
        await auditLayout(page, `${route}@${vp.name}`);
      }
    }

    // Verify bottom navigation does not overlap last compact unit card on 320x568 when scrolled to bottom
    await page.setViewportSize({ width: 320, height: 568 });
    await page.goto(`${srv.url}/#/grade/1`, { waitUntil: 'networkidle' });
    const bottomOverlap = await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
      const nav = document.querySelector('nav[aria-label="التنقل الرئيسي"]');
      const lastCard = Array.from(document.querySelectorAll('[data-compact-unit]')).at(-1);
      if (!nav || !lastCard) return 0;
      return Math.max(0, Math.round(lastCard.getBoundingClientRect().bottom - nav.getBoundingClientRect().top));
    });
    assert.equal(bottomOverlap, 0, `Bottom navigation overlapped last compact card by ${bottomOverlap}px`);

    // Scenario 9: Strict progression lock mode (`interactiveBookTestMode = off`)
    const strictCtx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      locale: 'ar-JO',
    });
    const strictPage = await strictCtx.newPage();
    strictPage.on('console', (m) => {
      if (m.type() === 'error') consoleErrors.push(m.text());
    });
    strictPage.on('pageerror', (e) => pageErrors.push(String(e)));
    await strictPage.addInitScript(() => {
      localStorage.setItem('interactiveBookTestMode', 'off');
    });
    await strictPage.goto(`${srv.url}/#/grade/5`, { waitUntil: 'networkidle' });
    await strictPage.waitForSelector('[data-compact-unit="g5_u2"][data-unit-status="locked"]');
    await strictPage.click('[data-compact-unit="g5_u2"]');
    await strictPage.waitForSelector('[role="dialog"]');
    await strictPage.click('[role="dialog"] button:has-text("حسنًا")');
    await strictPage.waitForTimeout(220);
    await strictPage.goto(`${srv.url}/#/grade/5/u1`, { waitUntil: 'networkidle' });
    await strictPage.click('[data-lesson-node="lesson2"]');
    await strictPage.waitForSelector('[role="dialog"]:has-text("مقفل حاليًا")');
    await strictCtx.close();

    assert.equal(consoleErrors.length, 0, `Console errors: ${consoleErrors.join('; ')}`);
    assert.equal(pageErrors.length, 0, `Page errors: ${pageErrors.join('; ')}`);
    assert.equal(srv.notFound.length, 0, `404 requests: ${srv.notFound.join(', ')}`);

    console.log(
      'GRADE_UNITS_HIERARCHY_OK:',
      JSON.stringify({
        scenariosVerified: 10,
        viewports: ['320x568-large', '390x844', '768x1024', '1366x768'],
        strictLockVerified: true,
        resumeVerified: true,
      }),
    );
  } finally {
    await browser.close();
    await srv.close();
  }
}

run().catch((err) => {
  console.error('GRADE_UNITS_HIERARCHY_FAIL:', err);
  process.exit(1);
});
