import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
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
      res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      });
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
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(String(err)));

    // 1. Multi-viewport RTL & zero-overflow sweep on Home Catalog
    for (const vp of [
      { width: 320, height: 568 },
      { width: 390, height: 844 },
      { width: 768, height: 1024 },
      { width: 1280, height: 800 },
    ]) {
      await page.setViewportSize(vp);
      await page.goto(srv.url, { waitUntil: 'networkidle' });
      await page.waitForSelector('#grades-grid');
      const overflow = await page.evaluate(() => ({
        dir: document.documentElement.dir,
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        g1Card: Boolean(document.querySelector('[data-grade-card="grade1"]')),
        g5Card: Boolean(document.querySelector('[data-grade-card="grade5"]')),
      }));
      assert.equal(overflow.dir, 'rtl', `RTL dir must hold at ${vp.width}px`);
      assert.ok(
        overflow.scrollWidth <= overflow.clientWidth,
        `Zero horizontal overflow failed at ${vp.width}px (${overflow.scrollWidth} > ${overflow.clientWidth})`,
      );
      assert.ok(overflow.g1Card && overflow.g5Card, 'Both Grade 1 and Grade 5 cards visible');
    }

    // Back to mobile phone size 390x844
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(srv.url, { waitUntil: 'networkidle' });

    // 2. Grade 1 Units -> Adventure Map shows all 5 real stations & launches bottom sheet cleanly
    await page.click('[data-open-grade="grade1"]');
    await page.waitForURL(/#\/grade\/1$/);
    await page.waitForSelector('[data-grade-units-page="grade1"]');
    await page.click('[data-featured-unit="g1_u0"] [data-featured-unit-cta="true"]');
    await page.waitForURL(/#\/grade\/1\/u0$/);
    await page.click('[data-lesson-node="g1_u0_l5"]');
    await page.waitForSelector('div[role="dialog"]:has-text("الدرس 5: الأعداد: 6، 7، 8")');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(260);

    // 3. Return to Units -> Grades and verify secondary Search & Topics tabs inside More sheet work cleanly
    await page.click('[data-back-to-units="true"]');
    await page.waitForURL(/#\/grade\/1$/);
    await page.click('[data-back-to-grades="true"]');
    await page.waitForURL(/#\/grades$/);
    await page.click('nav[aria-label="التنقل الرئيسي"] button:has-text("المزيد")');
    await page.click('[data-open-catalog-search="true"]');
    await page.fill('input[role="searchbox"]', 'الملايين');
    await page.waitForSelector('text=الدرس 1: القيمة المنزلية ضمن الملايين');
    await page.click('button[aria-label="مسح البحث"]');
    await page.click('button[role="tab"]:has-text("المواضيع")');
    await page.waitForSelector('div[role="tabpanel"][aria-label="قائمة المواضيع"]');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(260);

    // 4. Native React Lesson Maps + Station Sheet + Display Prefs + Finish Report
    await page.goto(`${srv.url}/#/lesson/lesson1`, { waitUntil: 'networkidle' });
    await page.waitForSelector('h1:has-text("القيمة المنزلية ضمن الملايين")');
    await page.click('button[aria-label*="فكرة الدرس وأستكشف"]');
    await page.waitForSelector('div[role="dialog"]');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(260);
    assert.equal(await page.locator('div[role="dialog"]').count(), 0, 'Escape closes StationInfoSheet');

    // Display Prefs toggle hc & calm persists to rihla-prefs-v1
    await page.click('button[aria-label*="إعدادات العرض"]');
    await page.waitForSelector('div[role="dialog"] h2:has-text("إعدادات العرض")');
    await page.click('div[role="dialog"] button[aria-pressed="false"] >> nth=0');
    await page.click('div[role="dialog"] button:has-text("تم")');
    await page.waitForTimeout(260);
    const hcOn = await page.evaluate(() => ({
      hasClass: document.documentElement.classList.contains('hc'),
      stored: JSON.parse(localStorage.getItem('rihla-prefs-v1') || '{}').hc,
    }));
    assert.equal(hcOn.hasClass, true, 'html.hc class applied');
    assert.equal(hcOn.stored, true, 'rihla-prefs-v1 persisted hc=true');

    // Finish Report modal opens and updates certificate name live
    await page.click('nav[aria-label="التنقل الرئيسي"] button:has-text("تقدمي")');
    await page.waitForSelector('#react-student-name-input');
    await page.fill('#react-student-name-input', 'سارة');
    await page.waitForSelector('text=شهادة أسطورة الملايين');
    assert.ok(await page.locator('div[role="dialog"]:has-text("سارة")').isVisible());
    await page.click('div[role="dialog"] button:has-text("أكمل التصفح")');

    // Unit 1 Exam Hub & Unit 2 Lesson 1 render natively cleanly
    await page.goto(`${srv.url}/#/lesson/unit1_exam`, { waitUntil: 'networkidle' });
    await page.waitForSelector('h2:has-text("الاختبار الشامل المتواصل للوحدة الأولى")');
    await page.goto(`${srv.url}/#/lesson/u2_lesson1`, { waitUntil: 'networkidle' });
    await page.waitForSelector('h1:has-text("الضرب الذهني")');

    // 4b. Native React AI Tutor Drawer (Chat, Interactive Visual Tabs, Quiz + Bonus Points, Live Voice & Zero Overflow at 390px)
    await page.goto(`${srv.url}/#/lesson/lesson1`, { waitUntil: 'networkidle' });
    await page.click('nav[aria-label="التنقل الرئيسي"] button:has-text("المعلم الذكي")');
    await page.waitForSelector('#ai-tutor-sheet h2:has-text("المعلم الذكي")');

    const mobileTutorOv = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
    }));
    assert.ok(
      mobileTutorOv.scrollWidth <= mobileTutorOv.clientWidth,
      `AI Tutor mobile overflow failed (${mobileTutorOv.scrollWidth} > ${mobileTutorOv.clientWidth})`,
    );

    // Ask computed math question -> receives offline step reply + interactive Place Value visual
    await page.fill('textarea[aria-label="اسأل عن الدرس"]', 'ما القيمة المنزلية للرقم 5 في 2,540,310؟');
    await page.click('button[aria-label="إرسال السؤال"]');
    await page.waitForSelector('#ai-tutor-sheet :text("500,000")');
    await page.waitForSelector('div[role="tablist"][aria-label="اختر نوع الرسم"]');

    // Switch interactive diagram tabs (comparison -> number_line -> pattern_table)
    await page.click('button[role="tab"]:has-text("مقارنة عددين")');
    await page.waitForSelector('svg[aria-label="مخطط مقارنة حجم العددين"]');
    await page.click('button[role="tab"]:has-text("خط الأعداد السالبة")');
    await page.waitForSelector('svg[aria-label="خط الأعداد التفاعلي من سالب 10 إلى موجب 10"]');
    await page.click('button[role="tab"]:has-text("جدول النمط")');
    await page.waitForSelector('svg[aria-label="رسم بياني لنمو جدول النمط"]');

    // Launch quick quiz -> check rendered card -> close AI Tutor drawer cleanly
    await page.click('#ai-tutor-sheet button:has-text("المزيد")');
    await page.click('#ai-tutor-sheet button:has-text("اختبر فهمي")');
    await page.waitForSelector('#ai-tutor-sheet [data-quiz-id]');
    await page.click('#ai-tutor-sheet button[aria-label="إغلاق المعلم الذكي"]');
    await page.waitForTimeout(260);
    assert.equal(await page.locator('#ai-tutor-sheet').count(), 0, 'Close button dismisses AI Tutor cleanly');

    // Desktop viewport check for HUD AI Tutor button + side drawer layout
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.click('#ai-tutor-hud-btn');
    await page.waitForSelector('#ai-tutor-sheet');
    await page.click('#ai-tutor-sheet button[aria-label="إغلاق المعلم الذكي"]');
    await page.waitForTimeout(260);
    await page.setViewportSize({ width: 390, height: 844 });

    // 5. Native React Grade 1 Lessons (L1, L2, L3, L4, L5 & Cars Preview — zero iframe!)
    await page.goto(`${srv.url}/#/grade/1/u0`, { waitUntil: 'networkidle' });
    await page.click('[data-lesson-node="g1_u0_l5"]');
    await page.waitForSelector('div[role="dialog"]:has-text("الدرس 5: الأعداد: 6، 7، 8")');
    await page.click('div[role="dialog"] button:has-text("ابدأ الدرس")');
    await page.waitForURL(/#\/g1\/u0-lesson5$/);
    await page.waitForSelector('#g1-numbers678-view[data-g1-ready="true"]');
    await page.waitForSelector('#g1n5-slide-badge:has-text("1 / 18")');
    assert.equal(await page.locator('iframe').count(), 0, 'G1 Lesson 5 runs natively in React without iframe');
    await page.click('#g1n5-exit-btn');
    await page.waitForURL(/#\/grade\/1\/u0$/);

    // G1 Lesson 1 native mount, nav & Escape exit
    await page.goto(`${srv.url}/#/g1/u0-lesson1`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#g1-position-view[data-g1-ready="true"]');
    await page.waitForSelector('#g1-slide-badge:has-text("1 / 16")');
    await page.click('#g1-exit-btn');
    await page.waitForURL(/#\/grade\/1\/u0$/);

    // G1 Lesson 2, 3, 4 & Cars Preview native mounts at 320px compact mobile viewport
    await page.setViewportSize({ width: 320, height: 568 });
    for (const checkG1 of [
      { url: '/#/g1/u0-lesson2', sel: '#g1-numbers123-view[data-g1-ready="true"]', badge: '#g1n-slide-badge:has-text("1 / 15")' },
      { url: '/#/g1/u0-lesson3', sel: '#g1-numbers45-view[data-g1-ready="true"]', badge: '#g1n3-slide-badge:has-text("1 / 11")' },
      { url: '/#/g1/u0-lesson4', sel: '#g1-zero-view[data-g1-ready="true"]', badge: '#g1n4-slide-badge:has-text("1 / 13")' },
      { url: '/#/g1/cars-preview', sel: '#g1-l5-cars-preview-view[data-g1-ready="true"]', badge: '#g1p-slide-badge:has-text("تمهيد")' },
    ]) {
      await page.goto(`${srv.url}${checkG1.url}`, { waitUntil: 'networkidle' });
      await page.waitForSelector(checkG1.sel);
      await page.waitForSelector(checkG1.badge);
      const ovG1 = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      assert.ok(
        ovG1.scrollWidth <= ovG1.clientWidth,
        `Zero horizontal overflow failed on ${checkG1.url} at 320px (${ovG1.scrollWidth} > ${ovG1.clientWidth})`,
      );
    }

    // Re-open G1 Lesson 2 after unmount to confirm button listeners rebind cleanly in React
    await page.goto(`${srv.url}/#/g1/u0-lesson2`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#g1-numbers123-view[data-g1-ready="true"]');
    await page.click('#g1n-next-slide');
    await page.waitForSelector('#g1n-slide-badge:has-text("2 / 15")');
    await page.click('#g1n-exit-btn');
    await page.waitForURL(/#\/grade\/1\/u0$/);
    await page.waitForSelector('#g1-u0-lessons-grid');

    // 6. Native Grade 5 Stations (L1-L5 & U2L1), ConceptAnim, Infinite Mode, Exit Ticket at 320px
    assert.ok(!fs.existsSync(path.join(DIST_DIR, 'legacy.html')), 'legacy.html must not exist in dist/');
    await page.setViewportSize({ width: 320, height: 568 });

    for (const st of [
      { lesson: 'lesson1', station: '0' },
      { lesson: 'lesson1', station: '4' },
      { lesson: 'lesson2', station: '0' },
      { lesson: 'lesson3', station: '0' },
      { lesson: 'lesson4', station: '0' },
      { lesson: 'lesson5', station: '0' },
      { lesson: 'u2_lesson1', station: '0' },
    ]) {
      await page.goto(`${srv.url}/#/lesson/${st.lesson}/station/${st.station}`, { waitUntil: 'networkidle' });
      await page.waitForSelector('#l1-shell:not([hidden])');
      const stOv = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        iframes: document.querySelectorAll('iframe').length,
      }));
      assert.equal(stOv.iframes, 0, `${st.lesson} station ${st.station} rendered an iframe`);
      assert.ok(
        stOv.scrollWidth <= stOv.clientWidth,
        `Zero horizontal overflow failed on ${st.lesson}/station/${st.station} (${stOv.scrollWidth} > ${stOv.clientWidth})`,
      );
      await page.click('#l1-exit-btn');
      await page.waitForURL(new RegExp(`#\\/lesson\\/${st.lesson}$`));
      await page.waitForSelector('#l1-shell[hidden]', { state: 'attached' });
    }

    // Infinite Mode & Exit Ticket (with React ConceptAnimation SVG) on Lesson 1
    await page.goto(`${srv.url}/#/lesson/lesson1/infinite`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#l1-shell:not([hidden])');
    await page.click('#l1-exit-btn');
    await page.waitForURL(/#\/lesson\/lesson1$/);

    await page.goto(`${srv.url}/#/lesson/lesson1/station/20`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#l1-shell:not([hidden])[data-step-kind="exit_question"]');
    await page.waitForSelector('#l1-shell svg.ca-svg');
    await page.click('#l1-exit-btn');
    await page.waitForURL(/#\/lesson\/lesson1$/);

    // 7. All 5 Interactive Lesson Labs natively via Grade5Portal
    for (const lab of [
      { lesson: 'lesson2', dlg: '#cmp-lab-dialog[open]', closeBtn: '#cmp-lab-close-btn' },
      { lesson: 'lesson3', dlg: '#ops-lab-dialog[open]', closeBtn: '#ops-lab-close' },
      { lesson: 'lesson4', dlg: '#neg-lab-dialog[open]', closeBtn: '#neg-lab-close', hasSvg: true },
      { lesson: 'lesson5', dlg: '#table-lab-dialog[open]', closeBtn: '#table-lab-close' },
      { lesson: 'u2_lesson1', dlg: '#mental-mul-lab-dialog[open]', closeBtn: '#mm-lab-close' },
    ]) {
      await page.goto(`${srv.url}/#/lesson/${lab.lesson}/lab`, { waitUntil: 'networkidle' });
      await page.waitForSelector(lab.dlg);
      if (lab.hasSvg) {
        await page.click('#neg-lab-dialog button[data-mode="thermo"]');
        await page.waitForSelector('#neg-lab-dialog svg');
      }
      await page.click(lab.closeBtn);
      await page.waitForURL(new RegExp(`#\\/lesson\\/${lab.lesson}$`));
    }

    // 8. Unit 1 Formal Exam (with Socratic AI Tutor) & Projects u1/u2
    await page.goto(`${srv.url}/#/lesson/unit1_exam/play`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#u1e-exit-btn');
    const examOv = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      viewAttr: document.body.getAttribute('data-view'),
    }));
    assert.equal(examOv.viewAttr, 'unit1_exam');
    assert.ok(
      examOv.scrollWidth <= examOv.clientWidth,
      `Exam overflow failed at 320px (${examOv.scrollWidth} > ${examOv.clientWidth})`,
    );
    await page.click('#u1e-ai-btn');
    await page.waitForSelector('#ai-tutor-sheet');
    await page.click('#ai-tutor-sheet button[aria-label="إغلاق المعلم الذكي"]');
    await page.waitForTimeout(260);
    await page.click('#u1e-exit-btn');
    await page.waitForURL(/#\/lesson\/unit1_exam$/);

    await page.goto(`${srv.url}/#/project/u1`, { waitUntil: 'networkidle' });
    await page.waitForSelector('h1:has-text("مشروع الوحدة: الرياضيات والاجتماعيات")');

    await page.goto(`${srv.url}/#/project/u2`, { waitUntil: 'networkidle' });
    await page.waitForSelector('#u2-project-dialog[open]');
    await page.click('#u2-proj-close');
    await page.waitForURL(/#\/grade\/5\/u2$/);

    // 9. Retired /bridge redirect compatibility & legacy ?view= resolution (zero iframe)
    for (const redir of [
      { from: '/#/bridge?action=infinite', to: /#\/lesson\/lesson1\/infinite$/ },
      { from: '/#/bridge?action=exam', to: /#\/lesson\/unit1_exam\/play$/ },
      { from: '/#/bridge?action=project&id=u2', to: /#\/project\/u2$/ },
      { from: '/#/bridge?action=lab&lesson=lesson4', to: /#\/lesson\/lesson4\/lab$/ },
      { from: '/?view=g1_u0_l5&slide=3', to: /#\/g1\/u0-lesson5\?slide=3$/ },
    ]) {
      await page.goto(`${srv.url}${redir.from}`, { waitUntil: 'networkidle' });
      await page.waitForURL(redir.to);
      assert.equal(await page.locator('iframe').count(), 0, `Redirect ${redir.from} mounted an iframe`);
    }

    assert.equal(consoleErrors.length, 0, `Unexpected console errors: ${consoleErrors.join('; ')}`);
    assert.equal(pageErrors.length, 0, `Unexpected page errors: ${pageErrors.join('; ')}`);
    assert.equal(srv.notFound.length, 0, `Unexpected 404s: ${srv.notFound.join(', ')}`);

    console.log('PASS: Full React Phase 7 E2E suite (Catalog, G1, G5 L1-L5+U2L1, Labs, Exam, AI Tutor, Projects, Redirects) OK');
  } finally {
    await browser.close();
    await srv.close();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
