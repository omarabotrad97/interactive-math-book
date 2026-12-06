/* Unit 2 Lesson 1: مختبر الضرب الذهني التفاعلي (#mental-mul-lab-dialog)
   Mode 1: Doubling & Halving Chain (÷2 / ×2) with Live Area-Balance SVG & Tappable Factors
   Mode 2: Split-Tree Decomposition (Doubling / Halving) with Visual Place-Value Bars
   Mode 3: Mental Speed Challenge Arena (تحدي السرعة) with Timed & Calm Modes */

(function (global) {
  let labBound = false;
  let activeMode = 'chain'; // 'chain' | 'tree' | 'challenge'

  // Chain state
  let chainRows = [{ a: 35, b: 16, opA: '', opB: '' }];

  // Tree state
  let treeOp = 'double'; // 'double' | 'half'
  let treeNum = 57;
  let treeStage = 1; // 1: split, 2: apply op, 3: sum

  // Challenge state
  const CHALLENGE_POOL = [
    { q: 'ضعف العدد 45', ans: 90, opts: [80, 90, 95, 100], strategy: '40 × 2 + 5 × 2 = 80 + 10 = 90' },
    { q: 'ضعف العدد 75', ans: 150, opts: [140, 150, 160, 175], strategy: '70 × 2 + 5 × 2 = 140 + 10 = 150' },
    { q: 'ضعف العدد 58', ans: 116, opts: [106, 116, 118, 126], strategy: '50 × 2 + 8 × 2 = 100 + 16 = 116' },
    { q: 'ضعف العدد 340', ans: 680, opts: [640, 680, 740, 780], strategy: '300 × 2 + 40 × 2 = 600 + 80 = 680' },
    { q: 'نصف العدد 94', ans: 47, opts: [42, 47, 48, 52], strategy: '90 ÷ 2 + 4 ÷ 2 = 45 + 2 = 47' },
    { q: 'نصف العدد 168', ans: 84, opts: [74, 84, 86, 94], strategy: '100 ÷ 2 + 60 ÷ 2 + 8 ÷ 2 = 50 + 30 + 4 = 84' },
    { q: 'نصف العدد 480', ans: 240, opts: [220, 240, 260, 280], strategy: '400 ÷ 2 + 80 ÷ 2 = 200 + 40 = 240' },
    { q: 'نصف العدد 270', ans: 135, opts: [125, 135, 145, 170], strategy: '200 ÷ 2 + 70 ÷ 2 = 100 + 35 = 135' },
    { q: '35 × 16', ans: 560, opts: [480, 540, 560, 640], strategy: 'ضاعف 35 ونصّف 16 ← 70 × 8 = 560' },
    { q: '15 × 32', ans: 480, opts: [360, 420, 480, 520], strategy: '15 × 32 = 30 × 16 = 60 × 8 = 480' },
    { q: '28 × 5', ans: 140, opts: [120, 140, 150, 180], strategy: 'نصّف 28 وضاعف 5 ← 14 × 10 = 140' },
    { q: '12 × 15', ans: 180, opts: [150, 160, 180, 210], strategy: 'نصّف 12 وضاعف 15 ← 6 × 30 = 180' },
    { q: '25 × 24', ans: 600, opts: [500, 600, 650, 700], strategy: '25 × 24 = 50 × 12 = 100 × 6 = 600' },
    { q: '25 × 16', ans: 400, opts: [300, 350, 400, 450], strategy: '25 × 16 = 50 × 8 = 100 × 4 = 400' },
    { q: '8 × 36', ans: 288, opts: [248, 268, 288, 312], strategy: '8 × 36 = 4 × 72 = 2 × 144 = 1 × 288 = 288' },
    { q: '28 × 15', ans: 420, opts: [380, 420, 450, 480], strategy: '28 × 15 = 14 × 30 = 7 × 60 = 420' }
  ];

  let chalTimerId = 0;
  let chalState = {
    running: false,
    finished: false,
    calmMode: false,
    secondsLeft: 60,
    score: 0,
    streak: 0,
    answered: 0,
    correctCount: 0,
    qIdx: 0,
    order: [],
    pickedOpt: null,
    lastResultOk: null,
    lastStrategy: ''
  };

  const CHAIN_PRESETS = [
    { id: 'explore', label: 'أستكشف: 8 × 36', a: 8, b: 36 },
    { id: 'ex2_1', label: 'مثال 2: 35 × 16', a: 35, b: 16 },
    { id: 'ex2_2', label: 'مثال 2: 15 × 32', a: 15, b: 32 },
    { id: 'q13', label: 'أتدرب 13: 25 × 24', a: 25, b: 24 },
    { id: 'q15', label: 'أتدرب 15: 28 × 45', a: 28, b: 45 },
    { id: 'q17', label: 'س17 (فرديان): 29 × 29', a: 29, b: 29 }
  ];

  const TREE_PRESETS = [
    { id: 'd57', label: 'ضعف 57', op: 'double', n: 57 },
    { id: 'h94', label: 'نصف 94', op: 'half', n: 94 },
    { id: 'd75', label: 'ضعف 75', op: 'double', n: 75 },
    { id: 'h480', label: 'نصف 480', op: 'half', n: 480 },
    { id: 'd79', label: 'ضعف 79', op: 'double', n: 79 },
    { id: 'h168', label: 'نصف 168', op: 'half', n: 168 }
  ];

  function byId(id) {
    return document.getElementById(id);
  }

  function stopChallengeTimer() {
    if (chalTimerId) {
      clearInterval(chalTimerId);
      chalTimerId = 0;
    }
  }

  function getBestLabScore() {
    if (typeof getU2L1State === 'function') {
      const u2 = getU2L1State();
      return Number(u2.stats && u2.stats.labBestScore) || 0;
    }
    return 0;
  }

  function saveBestLabScore(sc) {
    if (typeof getU2L1State === 'function') {
      const u2 = getU2L1State();
      u2.stats = u2.stats || {};
      if (sc > (Number(u2.stats.labBestScore) || 0)) {
        u2.stats.labBestScore = sc;
        if (typeof saveState === 'function') saveState();
      }
    }
  }

  function cleanInt(raw, fallback) {
    const norm = typeof normalizeDigits === 'function' ? normalizeDigits(String(raw ?? '')) : String(raw ?? '');
    const digits = norm.replace(/[^\d]/g, '');
    if (!digits) return fallback;
    const val = Number(digits);
    if (!Number.isFinite(val) || val < 1) return fallback;
    return Math.min(999, Math.trunc(val));
  }

  function decomposePlaceValue(n) {
    const str = String(Math.abs(Math.trunc(n)));
    const out = [];
    for (let i = 0; i < str.length; i++) {
      const d = Number(str[i]);
      if (d === 0) continue;
      const pow = Math.pow(10, str.length - 1 - i);
      const val = d * pow;
      const label = pow === 100 ? 'المئات' : (pow === 10 ? 'العشرات' : 'الآحاد');
      out.push({ label, val });
    }
    return out.length ? out : [{ label: 'العدد', val: n }];
  }

  function buildLabAreaSVG(rows) {
    const first = rows[0] || { a: 35, b: 16 };
    const cur = rows[rows.length - 1] || first;
    const stepIdx = Math.min(3, Math.max(0, rows.length - 1));
    const presets = [
      { w: 46, h: 50 },
      { w: 66, h: 35 },
      { w: 92, h: 25 },
      { w: 120, h: 19 }
    ];
    const p0 = presets[0];
    const pN = presets[stepIdx] || presets[3];
    const wrap = document.createElement('div');
    wrap.className = 'u2-area-mini-card';
    wrap.innerHTML = ''
      + '<svg class="u2-area-mini-svg" viewBox="0 0 320 72" direction="ltr" role="img" aria-label="تمثيل ثبات المساحة عند المضاعفة والتنصيف">'
      + '<rect x="0" y="0" width="320" height="72" rx="8" fill="#f9fcf7"/>'
      + '<rect x="' + Math.round(78 - p0.w / 2) + '" y="' + Math.round(40 - p0.h / 2) + '" width="' + p0.w + '" height="' + p0.h + '" rx="5" fill="#ffffff" stroke="#8ab89f" stroke-width="1.5"/>'
      + '<text x="78" y="' + Math.max(12, Math.round(40 - p0.h / 2 - 4)) + '" text-anchor="middle" fill="#1c362d" font-size="10.5" font-weight="800">' + first.a + ' × ' + first.b + '</text>'
      + '<text x="156" y="44" text-anchor="middle" fill="#9a6814" font-size="14" font-weight="800">=</text>'
      + '<rect x="' + Math.round(238 - pN.w / 2) + '" y="' + Math.round(40 - pN.h / 2) + '" width="' + pN.w + '" height="' + pN.h + '" rx="5" fill="#e3f0d4" stroke="#3b6b18" stroke-width="2"/>'
      + '<text x="238" y="' + Math.max(12, Math.round(40 - pN.h / 2 - 4)) + '" text-anchor="middle" fill="#25450d" font-size="11" font-weight="800">' + cur.a + ' × ' + cur.b + '</text>'
      + '</svg>';
    return wrap;
  }

  function renderLabPresets() {
    const wrap = byId('mm-lab-presets');
    if (!wrap) return;
    wrap.replaceChildren();
    if (activeMode === 'challenge') {
      wrap.hidden = true;
      return;
    }
    wrap.hidden = false;
    if (activeMode === 'chain') {
      const first = chainRows[0] || { a: 35, b: 16 };
      CHAIN_PRESETS.forEach((p) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isOn = first.a === p.a && first.b === p.b;
        btn.className = 'u2-lab-preset-btn' + (isOn ? ' is-active' : '');
        btn.setAttribute('aria-pressed', String(isOn));
        btn.innerHTML = p.label.replace(/(\d+\s*×\s*\d+)/g, '<bdi dir="ltr">$1</bdi>');
        btn.addEventListener('click', () => {
          loadChainPair(p.a, p.b);
        });
        wrap.append(btn);
      });
    } else {
      TREE_PRESETS.forEach((p) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const isOn = treeOp === p.op && treeNum === p.n;
        btn.className = 'u2-lab-preset-btn' + (isOn ? ' is-active' : '');
        btn.setAttribute('aria-pressed', String(isOn));
        btn.innerHTML = p.label.replace(/(\d+)/g, '<bdi dir="ltr">$1</bdi>');
        btn.addEventListener('click', () => {
          treeOp = p.op;
          treeNum = p.n;
          treeStage = 1;
          syncCustomInputs();
          renderLab();
        });
        wrap.append(btn);
      });
    }
  }

  function syncCustomInputs() {
    const customRow = byId('mm-lab-custom');
    if (!customRow) return;
    customRow.replaceChildren();
    if (activeMode === 'challenge') {
      customRow.hidden = true;
      return;
    }
    customRow.hidden = false;
    if (activeMode === 'chain') {
      const first = chainRows[0] || { a: 35, b: 16 };
      customRow.innerHTML = ''
        + '<div class="u2-lab-field">'
        + '<label for="mm-input-a">العدد الأول</label>'
        + '<input type="text" id="mm-input-a" inputmode="numeric" maxlength="3" value="' + first.a + '">'
        + '</div>'
        + '<div class="u2-lab-field">'
        + '<label for="mm-input-b">العدد الثاني</label>'
        + '<input type="text" id="mm-input-b" inputmode="numeric" maxlength="3" value="' + first.b + '">'
        + '</div>'
        + '<button type="button" class="u2-action-btn is-primary" id="mm-apply-chain">تطبيق المسألة</button>';
      byId('mm-apply-chain')?.addEventListener('click', () => {
        const a = cleanInt(byId('mm-input-a')?.value, 35);
        const b = cleanInt(byId('mm-input-b')?.value, 16);
        loadChainPair(a, b);
      });
    } else {
      customRow.innerHTML = ''
        + '<div class="u2-lab-field">'
        + '<label for="mm-input-tree">العدد المطلوب تجزئته</label>'
        + '<input type="text" id="mm-input-tree" inputmode="numeric" maxlength="3" value="' + treeNum + '">'
        + '</div>'
        + '<button type="button" class="u2-action-btn' + (treeOp === 'double' ? ' is-primary' : '') + '" id="mm-tree-op-double" aria-pressed="' + String(treeOp === 'double') + '">مضاعفة (<bdi dir="ltr">× 2</bdi>)</button>'
        + '<button type="button" class="u2-action-btn' + (treeOp === 'half' ? ' is-info' : '') + '" id="mm-tree-op-half" aria-pressed="' + String(treeOp === 'half') + '">تنصيف (<bdi dir="ltr">÷ 2</bdi>)</button>'
        + '<button type="button" class="u2-action-btn" id="mm-apply-tree">عرض</button>';

      byId('mm-tree-op-double')?.addEventListener('click', () => {
        treeOp = 'double';
        treeNum = cleanInt(byId('mm-input-tree')?.value, treeNum);
        treeStage = 1;
        renderLab();
      });
      byId('mm-tree-op-half')?.addEventListener('click', () => {
        treeOp = 'half';
        treeNum = cleanInt(byId('mm-input-tree')?.value, treeNum);
        treeStage = 1;
        renderLab();
      });
      byId('mm-apply-tree')?.addEventListener('click', () => {
        treeNum = cleanInt(byId('mm-input-tree')?.value, treeNum);
        treeStage = 1;
        renderLab();
      });
    }
  }

  function loadChainPair(a, b) {
    chainRows = [{ a, b, opA: '', opB: '' }];
    syncCustomInputs();
    renderLab();
  }

  function applyChainStep(halveSide) {
    const cur = chainRows[chainRows.length - 1];
    if (!cur || chainRows.length >= 6) return;
    if (halveSide === 'A' && cur.a % 2 === 0 && cur.a >= 2) {
      chainRows.push({ a: cur.a / 2, b: cur.b * 2, opA: '÷ 2', opB: '× 2' });
    } else if (halveSide === 'B' && cur.b % 2 === 0 && cur.b >= 2) {
      chainRows.push({ a: cur.a * 2, b: cur.b / 2, opA: '× 2', opB: '÷ 2' });
    }
    if (typeof sound === 'function') sound(true);
    renderLab();
  }

  function renderChainStage(stageEl, summaryEl, ctrlEl) {
    const first = chainRows[0];
    const cur = chainRows[chainRows.length - 1];
    const prod = first.a * first.b;
    const bothOdd = cur.a % 2 !== 0 && cur.b % 2 !== 0;

    stageEl.append(buildLabAreaSVG(chainRows));

    const list = document.createElement('div');
    list.className = 'u2-chain-list';

    chainRows.forEach((row, idx) => {
      if (idx > 0) {
        const conn = document.createElement('div');
        conn.className = 'u2-chain-connector';
        conn.innerHTML = ''
          + '<span class="u2-op-badge' + (row.opA === '÷ 2' ? ' is-half' : '') + '"><bdi dir="ltr">' + row.opA + '</bdi></span>'
          + '<span class="u2-op-badge' + (row.opB === '÷ 2' ? ' is-half' : '') + '"><bdi dir="ltr">' + row.opB + '</bdi></span>';
        list.append(conn);
      }
      const isLast = idx === chainRows.length - 1;
      const canTapA = isLast && row.a % 2 === 0 && row.a >= 2 && chainRows.length < 6;
      const canTapB = isLast && row.b % 2 === 0 && row.b >= 2 && chainRows.length < 6;

      const rEl = document.createElement('div');
      rEl.className = 'u2-chain-row' + (isLast ? ' is-active' : '');

      const facA = document.createElement(canTapA ? 'button' : 'div');
      if (canTapA) {
        facA.type = 'button';
        facA.addEventListener('click', () => applyChainStep('A'));
      }
      facA.className = 'u2-chain-factor' + (canTapA ? ' is-even-choice is-tappable' : '');
      facA.innerHTML = '<span class="u2-chain-val"><bdi dir="ltr">' + row.a + '</bdi></span>'
        + '<span class="u2-tree-part-lbl">' + (row.a % 2 === 0 ? (canTapA ? 'زوجي · نصّفني' : 'زوجي') : 'فردي') + '</span>';

      const signEl = document.createElement('span');
      signEl.className = 'u2-chain-mul-sign';
      signEl.setAttribute('aria-hidden', 'true');
      signEl.textContent = '×';

      const facB = document.createElement(canTapB ? 'button' : 'div');
      if (canTapB) {
        facB.type = 'button';
        facB.addEventListener('click', () => applyChainStep('B'));
      }
      facB.className = 'u2-chain-factor' + (canTapB ? ' is-even-choice is-tappable' : '');
      facB.innerHTML = '<span class="u2-chain-val"><bdi dir="ltr">' + row.b + '</bdi></span>'
        + '<span class="u2-tree-part-lbl">' + (row.b % 2 === 0 ? (canTapB ? 'زوجي · نصّفني' : 'زوجي') : 'فردي') + '</span>';

      rEl.append(facA, signEl, facB);
      list.append(rEl);
    });

    stageEl.append(list);

    const canHalveA = cur.a % 2 === 0 && cur.a >= 2 && chainRows.length < 6;
    const canHalveB = cur.b % 2 === 0 && cur.b >= 2 && chainRows.length < 6;

    if (bothOdd && chainRows.length === 1) {
      summaryEl.className = 'u2-lab-summary is-warn';
      summaryEl.innerHTML = 'العددان <bdi dir="ltr">' + cur.a + '</bdi> و<bdi dir="ltr">' + cur.b + '</bdi> كلاهما فردي؛ لذا لا يمكن استعمال التنصيف والمضاعفة للأعداد الكلية هنا (كما في سؤال 17). الناتج الحقيقي هو <bdi dir="ltr">' + prod + '</bdi>.';
    } else {
      summaryEl.className = 'u2-lab-summary';
      summaryEl.innerHTML = 'الناتج ثابت في كل خطوة: <bdi dir="ltr">' + cur.a + ' × ' + cur.b + ' = ' + prod + '</bdi>'
        + (bothOdd ? ' · وصلنا إلى عددين فرديين (توقّف التنصيف).' : ' · المس أياً من الأعداد الزوجية أو الأزرار أدناه للتنصيف والمضاعفة.');
    }

    const btnA = document.createElement('button');
    btnA.type = 'button';
    btnA.className = 'u2-action-btn is-info';
    btnA.disabled = !canHalveA;
    btnA.innerHTML = 'نصّف <bdi dir="ltr">' + cur.a + '</bdi> وضاعف <bdi dir="ltr">' + cur.b + '</bdi>';
    btnA.addEventListener('click', () => applyChainStep('A'));

    const btnB = document.createElement('button');
    btnB.type = 'button';
    btnB.className = 'u2-action-btn is-primary';
    btnB.disabled = !canHalveB;
    btnB.innerHTML = 'ضاعف <bdi dir="ltr">' + cur.a + '</bdi> ونصّف <bdi dir="ltr">' + cur.b + '</bdi>';
    btnB.addEventListener('click', () => applyChainStep('B'));

    const btnUndo = document.createElement('button');
    btnUndo.type = 'button';
    btnUndo.className = 'u2-action-btn';
    btnUndo.disabled = chainRows.length <= 1;
    btnUndo.textContent = 'تراجع';
    btnUndo.addEventListener('click', () => {
      if (chainRows.length > 1) {
        chainRows.pop();
        renderLab();
      }
    });

    const btnReset = document.createElement('button');
    btnReset.type = 'button';
    btnReset.className = 'u2-action-btn';
    btnReset.disabled = chainRows.length <= 1;
    btnReset.textContent = 'إعادة';
    btnReset.addEventListener('click', () => {
      chainRows = [chainRows[0]];
      renderLab();
    });

    const btnSpeak = document.createElement('button');
    btnSpeak.type = 'button';
    btnSpeak.className = 'u2-action-btn';
    btnSpeak.textContent = 'استمع';
    btnSpeak.addEventListener('click', speakCurrentLabSummary);

    ctrlEl.append(btnA, btnB, btnUndo, btnReset, btnSpeak);
  }

  function renderTreeStage(stageEl, summaryEl, ctrlEl) {
    const isHalf = treeOp === 'half';
    const isOddHalf = isHalf && treeNum % 2 !== 0;
    const parts = decomposePlaceValue(treeNum);
    const results = parts.map((pt) => (isHalf ? pt.val / 2 : pt.val * 2));
    const total = isHalf ? treeNum / 2 : treeNum * 2;
    const opTag = isHalf ? '÷ 2' : '× 2';

    const board = document.createElement('div');
    board.className = 'u2-tree-board';

    const rootEl = document.createElement('div');
    rootEl.className = 'u2-tree-root' + (isHalf ? ' is-half' : '');
    const splitExpr = parts.map((p) => p.val).join(' + ');
    rootEl.innerHTML = '<bdi dir="ltr">' + treeNum + ' = ' + splitExpr + '</bdi>';
    board.append(rootEl);

    if (!isOddHalf) {
      // Visual Place-Value Proportional Strip
      const pvStrip = document.createElement('div');
      pvStrip.className = 'u2-pv-strip';
      const sumBase = parts.reduce((s, p) => s + p.val, 0) || 1;
      parts.forEach((pt, idx) => {
        const seg = document.createElement('div');
        seg.className = 'u2-pv-seg'
          + (isHalf ? ' is-half' : '')
          + (idx === 1 ? ' is-sec' : (idx === 2 ? ' is-ter' : ''))
          + (treeStage >= 2 ? ' is-resolved' : '');
        seg.style.flexGrow = String(Math.max(2, Math.round((pt.val / sumBase) * 10)));
        seg.innerHTML = treeStage >= 2
          ? ('<bdi dir="ltr">' + pt.val + ' ' + opTag + ' = ' + results[idx] + '</bdi>')
          : ('<bdi dir="ltr">' + pt.val + '</bdi>');
        pvStrip.append(seg);
      });
      board.append(pvStrip);

      const branches = document.createElement('div');
      branches.className = 'u2-tree-branches' + (parts.length >= 3 ? ' is-three' : '');
      parts.forEach((pt, idx) => {
        const br = document.createElement('div');
        br.className = 'u2-tree-branch';
        const valText = treeStage >= 2 ? String(results[idx]) : '؟';
        br.innerHTML = ''
          + '<span class="u2-tree-part-lbl">' + pt.label + '</span>'
          + '<span class="u2-tree-part-val"><bdi dir="ltr">' + pt.val + '</bdi></span>'
          + '<span class="u2-tree-op-tag' + (isHalf ? ' is-half' : '') + '"><bdi dir="ltr">' + opTag + '</bdi></span>'
          + '<span class="u2-chain-val"><bdi dir="ltr">' + valText + '</bdi></span>';
        branches.append(br);
      });
      board.append(branches);

      if (treeStage >= 3) {
        const sumRow = document.createElement('div');
        sumRow.className = 'u2-tree-sum-row';
        sumRow.innerHTML = '<span>المجموع:</span><div class="u2-tree-sum-eq"><span>' + results.join(' + ') + ' = ' + total + '</span></div>';
        board.append(sumRow);
      }
    }

    stageEl.append(board);

    if (isOddHalf) {
      summaryEl.className = 'u2-lab-summary is-warn';
      summaryEl.innerHTML = 'العدد <bdi dir="ltr">' + treeNum + '</bdi> فردي فلا يقبل التنصيف لعدد كلي؛ جرّب عددًا زوجيًا مثل <bdi dir="ltr">' + (treeNum + 1) + '</bdi> أو اختر وضع المضاعفة (<bdi dir="ltr">× 2</bdi>).';
    } else if (treeStage === 1) {
      summaryEl.className = 'u2-lab-summary';
      summaryEl.innerHTML = 'الخطوة 1: جزّأنا العدد <bdi dir="ltr">' + treeNum + '</bdi> حسب القيمة المنزلية إلى <bdi dir="ltr">' + splitExpr + '</bdi>. اضغط «الخطوة التالية» لتطبيق <bdi dir="ltr">' + opTag + '</bdi>.';
    } else if (treeStage === 2) {
      summaryEl.className = 'u2-lab-summary';
      summaryEl.innerHTML = 'الخطوة 2: طبّقنا <bdi dir="ltr">' + opTag + '</bdi> على كل جزء فحصلنا على <bdi dir="ltr">' + results.join(' ، ') + '</bdi>. بقي جمعها!';
    } else {
      summaryEl.className = 'u2-lab-summary';
      summaryEl.innerHTML = 'الخطوة 3: جمعنا الأجزاء <bdi dir="ltr">' + results.join(' + ') + ' = ' + total + '</bdi>. إذن ' + (isHalf ? 'نصف' : 'ضعف') + ' العدد <bdi dir="ltr">' + treeNum + '</bdi> هو <bdi dir="ltr">' + total + '</bdi>.';
    }

    const btnPrev = document.createElement('button');
    btnPrev.type = 'button';
    btnPrev.className = 'u2-action-btn';
    btnPrev.disabled = isOddHalf || treeStage <= 1;
    btnPrev.textContent = 'خطوة سابقة';
    btnPrev.addEventListener('click', () => {
      treeStage = Math.max(1, treeStage - 1);
      renderLab();
    });

    const btnNext = document.createElement('button');
    btnNext.type = 'button';
    btnNext.className = 'u2-action-btn is-primary';
    btnNext.disabled = isOddHalf || treeStage >= 3;
    btnNext.textContent = 'الخطوة التالية';
    btnNext.addEventListener('click', () => {
      treeStage = Math.min(3, treeStage + 1);
      if (typeof sound === 'function') sound(true);
      renderLab();
    });

    const btnAll = document.createElement('button');
    btnAll.type = 'button';
    btnAll.className = 'u2-action-btn';
    btnAll.disabled = isOddHalf || treeStage >= 3;
    btnAll.textContent = 'كل الشجرة';
    btnAll.addEventListener('click', () => {
      treeStage = 3;
      renderLab();
    });

    const btnSpeak = document.createElement('button');
    btnSpeak.type = 'button';
    btnSpeak.className = 'u2-action-btn';
    btnSpeak.textContent = 'استمع';
    btnSpeak.addEventListener('click', speakCurrentLabSummary);

    ctrlEl.append(btnPrev, btnNext, btnAll, btnSpeak);
  }

  function startChallengeSession(calm) {
    stopChallengeTimer();
    const indices = CHALLENGE_POOL.map((_, i) => i);
    // Deterministic-friendly shuffle using Math.random
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = indices[i];
      indices[i] = indices[j];
      indices[j] = tmp;
    }
    chalState = {
      running: true,
      finished: false,
      calmMode: Boolean(calm),
      secondsLeft: 60,
      score: 0,
      streak: 0,
      answered: 0,
      correctCount: 0,
      qIdx: 0,
      order: indices,
      pickedOpt: null,
      lastResultOk: null,
      lastStrategy: ''
    };
    if (!chalState.calmMode) {
      chalTimerId = setInterval(() => {
        if (!chalState.running || activeMode !== 'challenge') {
          stopChallengeTimer();
          return;
        }
        chalState.secondsLeft = Math.max(0, chalState.secondsLeft - 1);
        const timerBadge = byId('mm-chal-timer');
        if (timerBadge) timerBadge.textContent = chalState.secondsLeft + 'ث';
        if (chalState.secondsLeft <= 0) {
          chalState.running = false;
          chalState.finished = true;
          stopChallengeTimer();
          saveBestLabScore(chalState.score);
          renderLab();
        }
      }, 1000);
    }
    renderLab();
  }

  function answerChallengeItem(val) {
    if (!chalState.running || chalState.pickedOpt !== null) return;
    const poolIdx = chalState.order[chalState.qIdx % chalState.order.length];
    const item = CHALLENGE_POOL[poolIdx];
    const ok = Number(val) === item.ans;
    chalState.pickedOpt = val;
    chalState.answered += 1;
    chalState.lastResultOk = ok;
    chalState.lastStrategy = item.strategy;
    if (ok) {
      chalState.streak += 1;
      chalState.correctCount += 1;
      chalState.score += 10 + Math.min(15, (chalState.streak - 1) * 5);
      saveBestLabScore(chalState.score);
      if (typeof sound === 'function') sound(true);
    } else {
      chalState.streak = 0;
      if (typeof sound === 'function') sound(false);
    }
    renderLab();
  }

  function nextChallengeQuestion() {
    if (!chalState.running) return;
    chalState.qIdx += 1;
    chalState.pickedOpt = null;
    if (chalState.calmMode && chalState.answered >= 10) {
      chalState.running = false;
      chalState.finished = true;
      saveBestLabScore(chalState.score);
    }
    renderLab();
  }

  function renderChallengeStage(stageEl, summaryEl, ctrlEl) {
    const best = getBestLabScore();

    const hud = document.createElement('div');
    hud.className = 'u2-chal-hud';
    hud.innerHTML = ''
      + '<div class="u2-chal-stat"><span>النقاط</span><strong><bdi dir="ltr">' + chalState.score + '</bdi></strong></div>'
      + '<div class="u2-chal-stat"><span>السلسلة</span><strong><bdi dir="ltr">' + chalState.streak + '</bdi></strong></div>'
      + '<div class="u2-chal-stat"><span>أفضل نتيجة</span><strong><bdi dir="ltr">' + best + '</bdi></strong></div>'
      + '<div class="u2-chal-stat is-timer"><span>الوقت</span><strong id="mm-chal-timer"><bdi dir="ltr">' + (chalState.calmMode ? 'هادئ' : (chalState.secondsLeft + 'ث')) + '</bdi></strong></div>';
    stageEl.append(hud);

    if (!chalState.running && !chalState.finished) {
      const intro = document.createElement('div');
      intro.className = 'u2-chal-card';
      intro.innerHTML = ''
        + '<h3 class="u2-teach-panel-title">تحدي السرعة في الضرب الذهني</h3>'
        + '<p class="u2-train-stop-desc">اختبر مهارتك في المضاعفة والتنصيف والضرب الذهني! كل إجابة صحيحة متتالية تمنحك نقاط سلسلة إضافية مع عرض الفكرة الذهنية فورًا.</p>';
      stageEl.append(intro);

      summaryEl.className = 'u2-lab-summary';
      summaryEl.textContent = 'اختر «تحدي 60 ثانية» للحماس أو «وضع هادئ بدون وقت» للتدريب المريح.';

      const startTimedBtn = document.createElement('button');
      startTimedBtn.type = 'button';
      startTimedBtn.id = 'mm-chal-start-timed';
      startTimedBtn.className = 'u2-action-btn is-primary';
      startTimedBtn.textContent = 'ابدأ تحدي 60 ثانية';
      startTimedBtn.addEventListener('click', () => startChallengeSession(false));

      const startCalmBtn = document.createElement('button');
      startCalmBtn.type = 'button';
      startCalmBtn.id = 'mm-chal-start-calm';
      startCalmBtn.className = 'u2-action-btn is-info';
      startCalmBtn.textContent = 'وضع هادئ (10 مسائل)';
      startCalmBtn.addEventListener('click', () => startChallengeSession(true));

      ctrlEl.append(startTimedBtn, startCalmBtn);
      return;
    }

    if (chalState.finished) {
      const doneCard = document.createElement('div');
      doneCard.className = 'u2-chal-card';
      doneCard.innerHTML = ''
        + '<h3 class="u2-teach-panel-title">انتهت جولة التحدي الذهني!</h3>'
        + '<p class="u2-train-stop-desc">أجبت بشكل صحيح عن <bdi dir="ltr">' + chalState.correctCount + '</bdi> من أصل <bdi dir="ltr">' + chalState.answered + '</bdi> مسائل وحققت <bdi dir="ltr">' + chalState.score + '</bdi> نقطة.</p>';
      stageEl.append(doneCard);

      summaryEl.className = 'u2-lab-summary';
      summaryEl.innerHTML = 'أعلى نتيجة مسجلة لك في المختبر: <bdi dir="ltr">' + getBestLabScore() + '</bdi> نقطة.';

      const replayTimed = document.createElement('button');
      replayTimed.type = 'button';
      replayTimed.className = 'u2-action-btn is-primary';
      replayTimed.textContent = 'جولة جديدة (60 ثانية)';
      replayTimed.addEventListener('click', () => startChallengeSession(false));

      const replayCalm = document.createElement('button');
      replayCalm.type = 'button';
      replayCalm.className = 'u2-action-btn';
      replayCalm.textContent = 'جولة هادئة';
      replayCalm.addEventListener('click', () => startChallengeSession(true));

      ctrlEl.append(replayTimed, replayCalm);
      return;
    }

    // Active question card
    const poolIdx = chalState.order[chalState.qIdx % chalState.order.length];
    const item = CHALLENGE_POOL[poolIdx];
    const locked = chalState.pickedOpt !== null;

    const qCard = document.createElement('div');
    qCard.className = 'u2-chal-card';
    qCard.innerHTML = '<div class="u2-chal-prompt">' + item.q.replace(/(\d+(?:\s*×\s*\d+)?)/g, '<bdi dir="ltr">$1</bdi>') + '</div>';

    const optsGrid = document.createElement('div');
    optsGrid.className = 'u2-chal-opts';
    item.opts.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.chalOpt = String(opt);
      btn.disabled = locked;
      let cls = 'u2-chal-opt-btn';
      if (locked) {
        if (opt === item.ans) cls += ' is-correct';
        else if (opt === chalState.pickedOpt) cls += ' is-error';
      }
      btn.className = cls;
      btn.innerHTML = '<bdi dir="ltr">' + opt + '</bdi>';
      btn.addEventListener('click', () => answerChallengeItem(opt));
      optsGrid.append(btn);
    });
    qCard.append(optsGrid);
    stageEl.append(qCard);

    if (locked) {
      summaryEl.className = 'u2-lab-summary' + (chalState.lastResultOk ? '' : ' is-warn');
      summaryEl.innerHTML = (chalState.lastResultOk ? 'إجابة صحيحة! ' : 'الإجابة الصحيحة هي <bdi dir="ltr">' + item.ans + '</bdi>. ')
        + 'الطريقة الذهنية: <bdi dir="ltr">' + chalState.lastStrategy + '</bdi>';

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.id = 'mm-chal-next';
      nextBtn.className = 'u2-action-btn is-primary';
      nextBtn.textContent = 'المسألة التالية';
      nextBtn.addEventListener('click', nextChallengeQuestion);
      ctrlEl.append(nextBtn);
    } else {
      summaryEl.className = 'u2-lab-summary';
      summaryEl.textContent = 'احسب ذهنيًا بالمضاعفة والتنصيف واختر الإجابة الصحيحة!';
    }

    const endBtn = document.createElement('button');
    endBtn.type = 'button';
    endBtn.className = 'u2-action-btn';
    endBtn.textContent = 'إنهاء الجولة';
    endBtn.addEventListener('click', () => {
      chalState.running = false;
      chalState.finished = true;
      stopChallengeTimer();
      saveBestLabScore(chalState.score);
      renderLab();
    });
    ctrlEl.append(endBtn);
  }

  function speakCurrentLabSummary() {
    const txt = byId('mm-lab-summary')?.textContent?.trim();
    if (txt && typeof speakText === 'function') {
      speakText(txt);
    }
  }

  function renderLab() {
    const dlg = byId('mental-mul-lab-dialog');
    if (!dlg) return;

    dlg.querySelectorAll('[data-mm-mode]').forEach((tab) => {
      const on = tab.dataset.mmMode === activeMode;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-pressed', String(on));
    });

    renderLabPresets();

    const stageEl = byId('mm-lab-stage');
    const summaryEl = byId('mm-lab-summary');
    const ctrlEl = byId('mm-lab-controls');
    if (!stageEl || !summaryEl || !ctrlEl) return;
    stageEl.replaceChildren();
    ctrlEl.replaceChildren();

    if (activeMode === 'chain') {
      renderChainStage(stageEl, summaryEl, ctrlEl);
    } else if (activeMode === 'tree') {
      renderTreeStage(stageEl, summaryEl, ctrlEl);
    } else {
      renderChallengeStage(stageEl, summaryEl, ctrlEl);
    }
  }

  function setupMentalMulLabEvents() {
    if (labBound) return;
    const dlg = byId('mental-mul-lab-dialog');
    if (!dlg) return;
    labBound = true;

    byId('mm-lab-close')?.addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => {
      if (e.target === dlg) dlg.close();
    });
    dlg.addEventListener('close', () => {
      stopChallengeTimer();
      chalState.running = false;
      if (typeof stopSpeech === 'function') stopSpeech();
    });

    dlg.querySelectorAll('[data-mm-mode]').forEach((tab) => {
      tab.addEventListener('click', () => {
        const nextMode = tab.dataset.mmMode;
        if (nextMode !== 'challenge') stopChallengeTimer();
        activeMode = nextMode === 'tree' ? 'tree' : (nextMode === 'challenge' ? 'challenge' : 'chain');
        syncCustomInputs();
        renderLab();
      });
    });

    syncCustomInputs();
    renderLab();
  }

  function openMentalMulLab(opts) {
    setupMentalMulLabEvents();
    const dlg = byId('mental-mul-lab-dialog');
    if (!dlg) return;

    if (opts && opts.mode === 'challenge') {
      activeMode = 'challenge';
    } else if (opts && opts.mode === 'tree') {
      stopChallengeTimer();
      activeMode = 'tree';
      treeOp = opts.op === 'half' ? 'half' : 'double';
      treeNum = cleanInt(opts.num, 57);
      treeStage = 1;
    } else if (opts && Number.isFinite(opts.a) && Number.isFinite(opts.b)) {
      stopChallengeTimer();
      activeMode = 'chain';
      chainRows = [{ a: cleanInt(opts.a, 35), b: cleanInt(opts.b, 16), opA: '', opB: '' }];
    }

    syncCustomInputs();
    renderLab();
    if (!dlg.open) dlg.showModal();
  }

  global.setupMentalMulLabEvents = setupMentalMulLabEvents;
  global.openMentalMulLab = openMentalMulLab;
})(window);
