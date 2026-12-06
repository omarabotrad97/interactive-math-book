/* ==========================================================================
   Lesson 3 Templates (Part 2): Screens 6-11
   - Screens 6-8: Check Understanding (4 Strawberries, 5 Pineapples, 4 Grapes)
     with Harvest Crate Physics + Choice + 3x Writing Tiers (Guided/Faded/Free)
   - Screen 9: Problem Solving (5 Spiral Notebook Sheets + Green Apples -> Write 5)
   - Screens 10-11: Home Activity (2D Tray Physics: Set of 4, Set of 5 + Compare)
   ========================================================================== */

(function attachG1N45TemplatesPart2(global) {
  const P1 = () => global.G1N45Templates1;

  function makeFruitInitialPositions(targetCount) {
    const spots =
      targetCount === 4
        ? [
            { x: 292, y: 146, rot: -10 },
            { x: 382, y: 144, rot: 12 },
            { x: 302, y: 196, rot: 8 },
            { x: 374, y: 198, rot: -12 }
          ]
        : [
            { x: 288, y: 140, rot: -12 },
            { x: 342, y: 132, rot: 4 },
            { x: 392, y: 142, rot: 14 },
            { x: 304, y: 196, rot: 9 },
            { x: 378, y: 198, rot: -8 }
          ];
    const map = {};
    for (let i = 0; i < targetCount; i += 1) {
      map['fr' + i] = spots[i];
    }
    return map;
  }

  /* ========================================================================
     2D Elastic Harvest Crate Physics (Screens 6, 7, 8)
     ======================================================================== */
  function attachCratePhysics(svg, stateMap, opts) {
    if (!svg) return () => {};
    const bounds = G1N45Art.FRUIT_CRATE_META.crateBounds;
    const minSep = 42;
    const bodies = {};
    let draggedId = null;
    let pointerId = null;
    let dragOffX = 0;
    let dragOffY = 0;
    let downPt = null;
    let moved = false;
    let lastX = 0;
    let lastY = 0;
    let lastTs = 0;
    let rafId = null;
    let destroyed = false;

    Object.entries(stateMap).forEach(([id, pos]) => {
      bodies[id] = { x: pos.x, y: pos.y, vx: 0, vy: 0, rot: pos.rot || 0 };
    });

    function syncDom(id) {
      const b = bodies[id];
      const el = svg.querySelector('#g1n3-crate-fr-' + id);
      if (el && b) {
        el.setAttribute(
          'transform',
          'translate(' + b.x.toFixed(1) + ' ' + b.y.toFixed(1) + ') rotate(' + b.rot.toFixed(1) + ') scale(0.92)'
        );
      }
    }

    function nudge(id, vx, vy) {
      if (destroyed || !bodies[id]) return;
      bodies[id].vx = vx;
      bodies[id].vy = vy;
      startLoop();
    }

    function tick() {
      if (destroyed) {
        rafId = null;
        return;
      }
      let moving = false;
      const ids = Object.keys(bodies);
      for (let i = 0; i < ids.length; i += 1) {
        const id = ids[i];
        if (id === draggedId) continue;
        const b = bodies[id];
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.86;
        b.vy *= 0.86;

        if (b.x < bounds.minX + 18) {
          b.x = bounds.minX + 18;
          b.vx = Math.abs(b.vx) * 0.52;
        }
        if (b.x > bounds.maxX - 18) {
          b.x = bounds.maxX - 18;
          b.vx = -Math.abs(b.vx) * 0.52;
        }
        if (b.y < bounds.minY + 14) {
          b.y = bounds.minY + 14;
          b.vy = Math.abs(b.vy) * 0.52;
        }
        if (b.y > bounds.maxY - 12) {
          b.y = bounds.maxY - 12;
          b.vy = -Math.abs(b.vy) * 0.52;
        }

        if (Math.hypot(b.vx, b.vy) > 0.14) moving = true;
        else {
          b.vx = 0;
          b.vy = 0;
        }
      }

      for (let i = 0; i < ids.length; i += 1) {
        for (let j = i + 1; j < ids.length; j += 1) {
          const a = bodies[ids[i]];
          const c = bodies[ids[j]];
          const dx = c.x - a.x;
          const dy = c.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.01;
          if (dist < minSep) {
            const push = (minSep - dist) * 0.5;
            const nx = dx / dist;
            const ny = dy / dist;
            if (ids[i] !== draggedId) {
              a.x -= nx * push;
              a.y -= ny * push;
              a.vx -= nx * 0.8;
              a.vy -= ny * 0.8;
            }
            if (ids[j] !== draggedId) {
              c.x += nx * push;
              c.y += ny * push;
              c.vx += nx * 0.8;
              c.vy += ny * 0.8;
            }
            moving = true;
          }
        }
      }

      ids.forEach((id) => {
        if (stateMap[id]) {
          stateMap[id].x = bodies[id].x;
          stateMap[id].y = bodies[id].y;
        }
        syncDom(id);
      });

      if (!destroyed && moving) rafId = requestAnimationFrame(tick);
      else rafId = null;
    }

    function startLoop() {
      if (!destroyed && !rafId) rafId = requestAnimationFrame(tick);
    }

    svg.querySelectorAll('.g1n3-fruit-item[data-picked="true"]').forEach((el) => {
      const id = el.getAttribute('data-fruit-id');
      el.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        const pt = P1().getSvgPoint(svg, e.clientX, e.clientY);
        const b = bodies[id];
        if (!b) return;
        draggedId = id;
        pointerId = e.pointerId;
        downPt = { x: e.clientX, y: e.clientY };
        moved = false;
        dragOffX = pt.x - b.x;
        dragOffY = pt.y - b.y;
        lastX = pt.x;
        lastY = pt.y;
        lastTs = performance.now();
        b.vx = 0;
        b.vy = 0;
        try {
          el.setPointerCapture(e.pointerId);
        } catch {}
      });
    });

    function onMove(e) {
      if (!draggedId || e.pointerId !== pointerId) return;
      if (Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y) > 7) moved = true;
      if (!moved) return;
      const b = bodies[draggedId];
      if (!b) return;
      const pt = P1().getSvgPoint(svg, e.clientX, e.clientY);
      const dt = Math.max(10, performance.now() - lastTs);
      const nx = Math.max(bounds.minX, Math.min(bounds.maxX, pt.x - dragOffX));
      const ny = Math.max(bounds.minY, Math.min(bounds.maxY, pt.y - dragOffY));
      b.vx = ((pt.x - lastX) / dt) * 14;
      b.vy = ((pt.y - lastY) / dt) * 14;
      b.x = nx;
      b.y = ny;
      lastX = pt.x;
      lastY = pt.y;
      lastTs = performance.now();
      syncDom(draggedId);
      startLoop();
    }

    function onUp(e) {
      if (!draggedId || e.pointerId !== pointerId) return;
      const id = draggedId;
      draggedId = null;
      pointerId = null;
      if (!moved && typeof opts.onTapInCrate === 'function') {
        opts.onTapInCrate(id);
        return;
      }
      if (typeof opts.onMoved === 'function') opts.onMoved();
      startLoop();
    }

    svg.addEventListener('pointermove', onMove);
    svg.addEventListener('pointerup', onUp);
    svg.addEventListener('pointercancel', onUp);

    return {
      nudge,
      destroy() {
        destroyed = true;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        svg.removeEventListener('pointermove', onMove);
        svg.removeEventListener('pointerup', onUp);
        svg.removeEventListener('pointercancel', onUp);
      }
    };
  }

  /* ========================================================================
     TEMPLATE 4: Fruit Harvest Crate + Count + Write x3 Tiers (Screens 6-8)
     ======================================================================== */
  function createFruitCrateWriteScreen(cfg) {
    const targetCount = cfg.targetCount;
    const fruitKind = cfg.fruitKind; // 'strawberry' | 'pineapple' | 'grape'
    const cardOrder = cfg.cardOrder || [3, 4, 5];
    const WRITE_TIERS = ['guided', 'faded', 'independent'];
    const TIER_LABELS = {
      guided: 'الكتابة 1: التتبّع بالنقاط',
      faded: 'الكتابة 2: بالتوجيه الخفيف',
      independent: 'الكتابة 3: الكتابة المستقلة'
    };

    const FRUIT_NAMES = {
      strawberry: { plural: 'حبات الفراولة', single: 'حبة فراولة' },
      pineapple: { plural: 'ثمرات الأناناس', single: 'ثمرة أناناس' },
      grape: { plural: 'عناقيد العنب', single: 'عنقود عنب' }
    }[fruitKind] || { plural: 'الفواكه', single: 'ثمرة' };

    return {
      id: cfg.id,
      title: cfg.title,
      mount(ctx) {
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        let inCrateMap = savedData.inCrateMap && typeof savedData.inCrateMap === 'object' ? Object.assign({}, savedData.inCrateMap) : {};
        let chosenNum = savedData.chosenNum || null;
        let writtenDone = Math.max(0, Math.min(3, Number(savedData.writtenDone) || 0));
        let step = 0;
        if (saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted')) {
          step = 5;
        } else if (chosenNum === targetCount) {
          step = 2 + Math.min(2, writtenDone);
        } else if (Object.keys(inCrateMap).length >= targetCount) {
          step = 1;
        }

        let choiceStateMap = {};
        let wrongChoiceCount = 0;
        let usedHelp = Boolean((saved && saved.assisted) || savedData.usedHelp);
        let selectedId = null;
        let activeTracer = null;
        let physicsCtrl = null;
        let looseDrag = null;
        let writeStepLocked = false;
        const timerBag = P1().createTimerBag();

        function persist() {
          const cur = ctx.getSlideRecord();
          const keepIndependent = cur && cur.status === 'completed_independent';
          ctx.saveSlideState(
            Object.assign(
              {
                inCrateMap: Object.assign({}, inCrateMap),
                chosenNum,
                writtenDone
              },
              keepIndependent ? {} : { usedHelp: Boolean(usedHelp) }
            )
          );
        }

        function markUsedHelp() {
          usedHelp = true;
          persist();
        }

        function cleanupPhysics() {
          timerBag.reset();
          if (physicsCtrl) {
            physicsCtrl.destroy();
            physicsCtrl = null;
          }
          if (activeTracer) {
            activeTracer.cleanup();
            activeTracer = null;
          }
        }

        function updateStepDots() {
          ctx.setSteps(5, Math.min(5, step));
        }

        function dropFruitIntoCrate(id, dropX, dropY) {
          if (inCrateMap[id]) return;
          const defaults = makeFruitInitialPositions(targetCount);
          const slotPos = defaults[id] || { x: 340, y: 170, rot: 0 };
          const b = G1N45Art.FRUIT_CRATE_META.crateBounds;
          inCrateMap[id] = {
            x: dropX !== undefined ? Math.max(b.minX + 20, Math.min(b.maxX - 20, dropX)) : slotPos.x,
            y: dropY !== undefined ? Math.max(b.minY + 18, Math.min(b.maxY - 14, dropY)) : slotPos.y,
            rot: slotPos.rot
          };
          selectedId = null;
          persist();
          ctx.playPop();

          const nowCount = Object.keys(inCrateMap).length;
          ctx.speakNow(P1().NUM_WORDS_3[nowCount].plain);

          if (nowCount >= targetCount) {
            step = 1;
            renderStep1(false);
            ctx.setFeedback('correct', 'امتلأ الصندوق! اختر عدد ' + FRUIT_NAMES.plural + ' ثم اضغط «تحقّق».');
          } else {
            renderStep0(false, id);
            ctx.setFeedback('idle', 'وضعت ' + P1().NUM_WORDS_3[nowCount].plain + ' داخل الصندوق. واصل الجمع!');
          }
        }

        function removeFruitFromCrate(id) {
          if (step !== 0) return;
          if (!inCrateMap[id]) return;
          delete inCrateMap[id];
          selectedId = null;
          persist();
          ctx.playDrop();
          renderStep0(false, null);
          ctx.setFeedback('idle', 'أخرجت ' + FRUIT_NAMES.single + ' من الصندوق.');
        }

        function attachStep0Events(justDroppedId) {
          const svg = ctx.stageEl.querySelector('#g1n3-crate-svg');
          if (!svg) return;
          const crateBounds = G1N45Art.FRUIT_CRATE_META.crateBounds;
          const items = G1N45Art.FRUIT_CRATE_META.itemsByCount[targetCount] || G1N45Art.FRUIT_CRATE_META.itemsByCount[4];

          physicsCtrl = attachCratePhysics(svg, inCrateMap, {
            onTapInCrate: (id) => removeFruitFromCrate(id),
            onMoved: () => persist()
          });
          if (justDroppedId && physicsCtrl) {
            physicsCtrl.nudge(justDroppedId, (Math.random() - 0.5) * 3.5, 4.5);
            const cg = svg.querySelector('#g1n3-crate-group');
            if (cg) {
              cg.setAttribute('data-bounce', 'true');
              timerBag.setTimeout(() => {
                if (!timerBag.isDisposed() && cg.isConnected) {
                  cg.setAttribute('data-bounce', 'false');
                }
              }, 440);
            }
          }

          svg.querySelectorAll('.g1n3-fruit-item[data-picked="false"]').forEach((el) => {
            const fid = el.getAttribute('data-fruit-id');
            const idx = Number(fid.replace('fr', ''));
            const ptHome = items[idx] || { x: 100, y: 150 };

            el.addEventListener('pointerdown', (e) => {
              if (e.button !== undefined && e.button !== 0) return;
              e.preventDefault();
              const pt = P1().getSvgPoint(svg, e.clientX, e.clientY);
              try {
                el.setPointerCapture(e.pointerId);
              } catch {}
              looseDrag = {
                fid,
                el,
                pointerId: e.pointerId,
                startClientX: e.clientX,
                startClientY: e.clientY,
                offX: pt.x - ptHome.x,
                offY: pt.y - ptHome.y,
                homeX: ptHome.x,
                homeY: ptHome.y,
                moved: false
              };
            });

            el.addEventListener('keydown', (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                dropFruitIntoCrate(fid);
              }
            });
          });

          function onMove(e) {
            if (!looseDrag || looseDrag.pointerId !== e.pointerId) return;
            if (Math.hypot(e.clientX - looseDrag.startClientX, e.clientY - looseDrag.startClientY) > 7) looseDrag.moved = true;
            if (!looseDrag.moved) return;
            const pt = P1().getSvgPoint(svg, e.clientX, e.clientY);
            const nx = Math.max(26, Math.min(434, pt.x - looseDrag.offX));
            const ny = Math.max(26, Math.min(294, pt.y - looseDrag.offY));
            looseDrag.el.setAttribute('transform', 'translate(' + nx.toFixed(1) + ' ' + ny.toFixed(1) + ') scale(1.1)');
          }

          function onUp(e) {
            if (!looseDrag || looseDrag.pointerId !== e.pointerId) return;
            const d = looseDrag;
            looseDrag = null;
            try {
              d.el.releasePointerCapture(e.pointerId);
            } catch {}
            if (!d.moved) {
              dropFruitIntoCrate(d.fid);
              return;
            }
            const pt = P1().getSvgPoint(svg, e.clientX, e.clientY);
            const nx = pt.x - d.offX;
            const ny = pt.y - d.offY;
            if (nx >= crateBounds.minX - 24 && nx <= crateBounds.maxX + 24 && ny >= crateBounds.minY - 30 && ny <= crateBounds.maxY + 42) {
              dropFruitIntoCrate(d.fid, nx, ny);
            } else {
              d.el.setAttribute('transform', 'translate(' + d.homeX + ' ' + d.homeY + ')');
            }
          }

          svg.addEventListener('pointermove', onMove);
          svg.addEventListener('pointerup', onUp);
          svg.addEventListener('pointercancel', onUp);
          timerBag.addCleanup(() => {
            svg.removeEventListener('pointermove', onMove);
            svg.removeEventListener('pointerup', onUp);
            svg.removeEventListener('pointercancel', onUp);
          });
        }

        function renderStep0(speakPrompt, justDroppedId) {
          step = 0;
          cleanupPhysics();
          ctx.setPrompt('احمل ' + FRUIT_NAMES.plural + ' إلى الصندوق وعدّها.', { speak: speakPrompt });
          ctx.setStageSceneKind('warm');
          updateStepDots();

          ctx.stageEl.innerHTML =
            '<div class="g1n-scene-wrap">' +
            '<div class="g1n-status-bar is-overlay"><span class="g1n-pill">في الصندوق: <bdi dir="ltr">' +
            Object.keys(inCrateMap).length +
            ' / ' +
            targetCount +
            '</bdi></span></div>' +
            G1N45Art.renderFruitsCrateScene(fruitKind, targetCount, inCrateMap, selectedId) +
            '</div>';

          attachStep0Events(justDroppedId || null);
          ctx.setFeedback('idle', 'اسحب أو المس كل ' + FRUIT_NAMES.single + ' لوضعها في الصندوق.');
          ctx.setPrimaryAction({ mode: 'check', label: 'تحقّق', disabled: true, onClick: () => {} });
        }

        function renderStep1(speakPrompt) {
          step = 1;
          cleanupPhysics();
          ctx.setPrompt('كم عدد ' + FRUIT_NAMES.plural + '؟ اقرأ العدد واختره ثم اكتبه 3 مرات.', { speak: speakPrompt });
          ctx.setStageSceneKind('default');
          updateStepDots();

          ctx.stageEl.innerHTML =
            '<div class="g1n-stage-body">' +
            '<div class="g1n-scene-wrap">' +
            G1N45Art.renderFruitsCrateScene(fruitKind, targetCount, inCrateMap, null) +
            '</div>' +
            P1().renderNumCardsHtml3(cardOrder, chosenNum, choiceStateMap) +
            '</div>';

          ctx.stageEl.querySelectorAll('[data-num-choice]').forEach((btn) => {
            btn.addEventListener('click', () => {
              chosenNum = Number(btn.getAttribute('data-num-choice'));
              choiceStateMap = {};
              persist();
              ctx.playStepHop(chosenNum);
              renderStep1(false);
              ctx.setFeedback('idle', 'اخترت ' + P1().NUM_WORDS_3[chosenNum].plain + '. اضغط «تحقّق».');
            });
          });

          ctx.setPrimaryAction({
            mode: 'check',
            label: 'تحقّق',
            disabled: chosenNum === null,
            onClick: evaluateCount
          });
        }

        function evaluateCount() {
          if (chosenNum === targetCount) {
            choiceStateMap = { [chosenNum]: 'correct' };
            persist();
            ctx.playSuccess();
            step = 2;
            renderWriteStep(0, true);
          } else {
            wrongChoiceCount += 1;
            choiceStateMap = { [chosenNum]: 'wrong' };
            renderStep1(false);
            ctx.playHint();
            if (wrongChoiceCount === 1) {
              ctx.setFeedback('hint', 'عدّ ' + FRUIT_NAMES.plural + ' في الصندوق بهدوء ثم اختر العدد.', { speak: true });
            } else {
              markUsedHelp();
              ctx.setFeedback('hint', 'تلميح: عدد ' + FRUIT_NAMES.plural + ' هو ' + P1().NUM_WORDS_3[targetCount].plain + '.', {
                speak: true
              });
            }
            ctx.setPrimaryAction({
              mode: 'retry',
              label: 'حاول مجددًا',
              disabled: false,
              onClick: () => {
                chosenNum = null;
                choiceStateMap = {};
                renderStep1(false);
              }
            });
          }
        }

        function setWriteCheckAction(writeIdx, disabled) {
          ctx.setPrimaryAction({
            mode: 'check',
            label: 'تحقّق من الكتابة',
            disabled,
            onClick: () => evaluateWrite(writeIdx)
          });
        }

        function renderWriteStep(writeIdx, speakPrompt) {
          step = 2 + writeIdx;
          writeStepLocked = false;
          cleanupPhysics();
          const tier = WRITE_TIERS[writeIdx] || 'independent';
          ctx.setPrompt('اكتب العدد ' + targetCount + ' — المحاولة ' + (writeIdx + 1) + ' من 3.', { speak: speakPrompt });
          ctx.setStageSceneKind('default');
          updateStepDots();

          ctx.stageEl.innerHTML =
            '<div class="g1n-tracer-panel">' +
            '<div class="g1n-status-bar"><span class="g1n-pill">' +
            TIER_LABELS[tier] +
            '</span></div>' +
            '<div id="g1n3-tracer-host"></div>' +
            '</div>';

          const host = ctx.stageEl.querySelector('#g1n3-tracer-host');
          activeTracer = (global.G1DigitTracer || global.G1N123Tracer).mount(host, {
            digit: targetCount,
            tier,
            onStrokeChange(info) {
              if (writeStepLocked) return;
              setWriteCheckAction(writeIdx, !P1().hasTracerInk(info));
            },
            onHelpToggle() {
              markUsedHelp();
            }
          });

          ctx.setFeedback(
            'idle',
            tier === 'independent'
              ? 'اكتب العدد ' + targetCount + ' وحدك داخل الإطار.'
              : 'ابدأ من النقطة الزرقاء وتتبّع العدد ' + targetCount + '.'
          );
          setWriteCheckAction(writeIdx, true);
        }

        function evaluateWrite(writeIdx) {
          if (!activeTracer || writeStepLocked) return;
          const tier = WRITE_TIERS[writeIdx] || 'independent';
          const res = activeTracer.evaluate();
          if (res && res.ok) {
            writeStepLocked = true;
            if (P1().didTracerUseHelp(activeTracer, res)) markUsedHelp();
            writtenDone = Math.max(writtenDone, writeIdx + 1);
            persist();
            if (writeIdx < 2) {
              ctx.playSuccess();
              renderWriteStep(writeIdx + 1, true);
              ctx.setFeedback('correct', 'ممتاز! والآن المحاولة التالية.');
            } else {
              ctx.markSlideCompleted({ independent: !usedHelp, assisted: usedHelp });
              ctx.playFanfare();
              step = 5;
              renderDoneStep(false);
              ctx.setFeedback('correct', 'مبدع! أكملت كتابة العدد ' + targetCount + ' ثلاث مرات.', { speak: true });
            }
          } else {
            P1().handleTracerFailure(ctx, activeTracer, res, {
              digit: targetCount,
              tier,
              onResetCheck: () => setWriteCheckAction(writeIdx, true)
            });
          }
        }

        function renderDoneStep(speakPrompt) {
          step = 5;
          cleanupPhysics();
          ctx.setPrompt('أحسنت! عدد ' + FRUIT_NAMES.plural + ' هو ' + targetCount + '.', { speak: speakPrompt });
          ctx.setStageSceneKind('default');
          updateStepDots();

          ctx.stageEl.innerHTML =
            '<div class="g1n-stage-body">' +
            '<div class="g1n-scene-wrap">' +
            G1N45Art.renderFruitsCrateScene(fruitKind, targetCount, makeFruitInitialPositions(targetCount), null) +
            '</div>' +
            '<div class="g1n-word-reveal">' +
            '<span class="g1n-word-num"><bdi dir="ltr">' +
            targetCount +
            '</bdi></span>' +
            '<span class="g1n-word-ar">' +
            P1().NUM_WORDS_3[targetCount].ar +
            '</span>' +
            '</div>' +
            '</div>';

          ctx.setPrimaryAction({
            mode: 'next',
            label: 'الشاشة التالية',
            disabled: false,
            onClick: () => ctx.goNext()
          });
        }

        if (step === 0) renderStep0(true, null);
        else if (step === 1) renderStep1(true);
        else if (step < 5) renderWriteStep(step - 2, true);
        else renderDoneStep(true);

        return () => {
          looseDrag = null;
          cleanupPhysics();
          timerBag.clear();
        };
      }
    };
  }

  /* ========================================================================
     TEMPLATE 5: Problem Solving — 5 Spiral Notebook Sheets + Green Apples (S9)
     ======================================================================== */
  function createAppleSheetsScreen(cfg) {
    return {
      id: cfg.id,
      title: cfg.title,
      mount(ctx) {
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        const sheetHasApple = Array.isArray(savedData.sheetHasApple) && savedData.sheetHasApple.length === 5
          ? savedData.sheetHasApple.map(Boolean)
          : [false, false, false, false, false];
        let chosenNum = savedData.chosenNum || null;
        let selectedAppleId = null;
        let missingSheets = [];
        let choiceStateMap = {};
        let wrongCount = 0;
        let usedHelp = Boolean((saved && saved.assisted) || savedData.usedHelp);
        let activeTracer = null;
        let appleDrag = null;
        let writeSolved = Boolean(saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted'));
        const timerBag = P1().createTimerBag();

        let step = 0;
        if (saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted')) {
          step = 3;
        } else if (chosenNum === 5) {
          step = 2;
        } else if (sheetHasApple.every(Boolean)) {
          step = 1;
        }

        function persist() {
          const cur = ctx.getSlideRecord();
          const keepIndependent = cur && cur.status === 'completed_independent';
          ctx.saveSlideState(
            Object.assign(
              { sheetHasApple: sheetHasApple.slice(), chosenNum },
              keepIndependent ? {} : { usedHelp: Boolean(usedHelp) }
            )
          );
        }

        function markUsedHelp() {
          usedHelp = true;
          persist();
        }

        function cleanup() {
          timerBag.reset();
          if (activeTracer) {
            activeTracer.cleanup();
            activeTracer = null;
          }
        }

        function placeAppleOnSheet(sheetIdx) {
          if (sheetIdx < 0 || sheetIdx > 4) return;
          if (sheetHasApple[sheetIdx]) {
            sheetHasApple[sheetIdx] = false;
            missingSheets = [];
            selectedAppleId = null;
            persist();
            ctx.playDrop();
            renderStep0(false, -1);
            ctx.setFeedback('idle', 'أزلت التفاحة من الورقة ' + (sheetIdx + 1) + '.');
            return;
          }
          sheetHasApple[sheetIdx] = true;
          missingSheets = [];
          selectedAppleId = null;
          persist();
          ctx.playPop();
          const count = sheetHasApple.filter(Boolean).length;
          ctx.speakNow(P1().NUM_WORDS_3[count].plain);
          renderStep0(false, sheetIdx);
          ctx.setFeedback('idle', 'وضعت تفاحة على الورقة ' + (sheetIdx + 1) + ' (' + count + ' من 5). اضغط «تحقّق» عندما تمتلئ الأوراق.');
        }

        function fillNextEmptySheet() {
          const nextIdx = sheetHasApple.findIndex((v) => !v);
          if (nextIdx >= 0) {
            placeAppleOnSheet(nextIdx);
          } else {
            ctx.playHint();
            ctx.setFeedback('idle', 'كل الأوراق الخمس عليها تفاحة! اضغط «تحقّق» للانتقال.');
          }
        }

        function renderStep0(speakPrompt, bouncedIdx) {
          step = 0;
          cleanup();
          ctx.setSteps(3, 0);
          ctx.setStageSceneKind('warm');
          ctx.setPrompt('الحسّ العددي: ضع تفاحة خضراء على كل ورقة، ثم اكتب عددها.', { speak: speakPrompt });

          const appleCount = sheetHasApple.filter(Boolean).length;
          ctx.stageEl.innerHTML =
            '<div class="g1n-scene-wrap">' +
            '<div class="g1n-status-bar is-overlay"><span class="g1n-pill">الأوراق المزوّدة بالتفاح: <bdi dir="ltr">' +
            appleCount +
            ' / 5</bdi></span></div>' +
            G1N45Art.renderAppleSheetsScene(sheetHasApple, selectedAppleId, missingSheets) +
            '</div>';
          ctx.setFeedback('idle', 'اسحب أو المس كل تفاحة لتضعها على ورقة فارغة.');

          const svg = ctx.stageEl.querySelector('#g1n3-sheets-svg');
          if (svg) {
            if (bouncedIdx >= 0) {
              const slotEl = svg.querySelector('#g1n3-sheet-' + bouncedIdx);
              if (slotEl) {
                slotEl.setAttribute('data-bounce', 'true');
                timerBag.setTimeout(() => {
                  if (!timerBag.isDisposed() && slotEl.isConnected) {
                    slotEl.setAttribute('data-bounce', 'false');
                  }
                }, 400);
              }
            }

            svg.querySelectorAll('.g1n3-sheet-slot').forEach((shEl) => {
              const sIdx = Number(shEl.getAttribute('data-sheet-idx'));
              shEl.addEventListener('click', () => placeAppleOnSheet(sIdx));
              shEl.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  placeAppleOnSheet(sIdx);
                }
              });
            });

            svg.querySelectorAll('.g1n3-apple-supply').forEach((apEl) => {
              const apId = apEl.getAttribute('data-apple-id');
              const meta = G1N45Art.APPLE_SHEETS_META.supplyApples.find((a) => a.id === apId);
              apEl.addEventListener('pointerdown', (e) => {
                if (e.button !== undefined && e.button !== 0) return;
                e.preventDefault();
                const pt = P1().getSvgPoint(svg, e.clientX, e.clientY);
                try {
                  apEl.setPointerCapture(e.pointerId);
                } catch {}
                appleDrag = {
                  apId,
                  el: apEl,
                  pointerId: e.pointerId,
                  sx: e.clientX,
                  sy: e.clientY,
                  offX: pt.x - meta.x,
                  offY: pt.y - meta.y,
                  hx: meta.x,
                  hy: meta.y,
                  moved: false
                };
              });
              apEl.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fillNextEmptySheet();
                }
              });
            });

            const onAppleMove = (e) => {
              if (!appleDrag || appleDrag.pointerId !== e.pointerId) return;
              if (Math.hypot(e.clientX - appleDrag.sx, e.clientY - appleDrag.sy) > 7) appleDrag.moved = true;
              if (!appleDrag.moved) return;
              const pt = P1().getSvgPoint(svg, e.clientX, e.clientY);
              const nx = Math.max(24, Math.min(436, pt.x - appleDrag.offX));
              const ny = Math.max(24, Math.min(296, pt.y - appleDrag.offY));
              appleDrag.el.setAttribute('transform', 'translate(' + nx.toFixed(1) + ' ' + ny.toFixed(1) + ') scale(1.12)');
            };
            svg.addEventListener('pointermove', onAppleMove);

            const onUp = (e) => {
              if (!appleDrag || appleDrag.pointerId !== e.pointerId) return;
              const d = appleDrag;
              appleDrag = null;
              try {
                d.el.releasePointerCapture(e.pointerId);
              } catch {}
              if (!d.moved) {
                fillNextEmptySheet();
                return;
              }
              const pt = P1().getSvgPoint(svg, e.clientX, e.clientY);
              const nx = pt.x - d.offX;
              const ny = pt.y - d.offY;
              let bestSheet = -1;
              let bestDist = 56;
              G1N45Art.APPLE_SHEETS_META.sheets.forEach((sh) => {
                if (sheetHasApple[sh.idx]) return;
                const dist = Math.hypot(nx - sh.x, ny - sh.y);
                if (dist < bestDist) {
                  bestDist = dist;
                  bestSheet = sh.idx;
                }
              });
              if (bestSheet >= 0) {
                placeAppleOnSheet(bestSheet);
              } else {
                renderStep0(false, -1);
              }
            };
            svg.addEventListener('pointerup', onUp);
            svg.addEventListener('pointercancel', onUp);
            timerBag.addCleanup(() => {
              svg.removeEventListener('pointermove', onAppleMove);
              svg.removeEventListener('pointerup', onUp);
              svg.removeEventListener('pointercancel', onUp);
            });
          }

          ctx.setPrimaryAction({
            mode: 'check',
            label: 'تحقّق من الأوراق',
            disabled: appleCount === 0,
            onClick: evaluateSheets
          });
        }

        function evaluateSheets() {
          const blanks = [];
          sheetHasApple.forEach((v, i) => {
            if (!v) blanks.push(i);
          });
          if (blanks.length === 0) {
            ctx.playSuccess();
            step = 1;
            renderStep1(true);
          } else {
            missingSheets = blanks;
            ctx.playHint();
            renderStep0(false, -1);
            ctx.setFeedback(
              'hint',
              'بقيت ' + blanks.length + ' أوراق فارغة (محددة بالأحمر)! ضع تفاحة خضراء على كل ورقة.',
              { speak: true }
            );
          }
        }

        function renderStep1(speakPrompt) {
          step = 1;
          cleanup();
          ctx.setSteps(3, 1);
          ctx.setStageSceneKind('default');
          ctx.setPrompt('كم تفاحةً خضراء وضعت على الأوراق؟ اختر العدد الصحيح.', { speak: speakPrompt });

          ctx.stageEl.innerHTML =
            '<div class="g1n-stage-body">' +
            '<div class="g1n-scene-wrap">' +
            G1N45Art.renderAppleSheetsScene(sheetHasApple, null, []) +
            '</div>' +
            P1().renderNumCardsHtml3([3, 4, 5], chosenNum, choiceStateMap) +
            '</div>';

          ctx.stageEl.querySelectorAll('[data-num-choice]').forEach((btn) => {
            btn.addEventListener('click', () => {
              chosenNum = Number(btn.getAttribute('data-num-choice'));
              choiceStateMap = {};
              persist();
              ctx.playStepHop(chosenNum);
              renderStep1(false);
            });
          });

          ctx.setFeedback('idle', 'عدّ التفاحات على الأوراق الخمس ثم اختر العدد.');
          ctx.setPrimaryAction({
            mode: 'check',
            label: 'تحقّق',
            disabled: chosenNum === null,
            onClick: evaluateCount
          });
        }

        function evaluateCount() {
          if (chosenNum === 5) {
            choiceStateMap = { 5: 'correct' };
            persist();
            ctx.playSuccess();
            step = 2;
            renderStep2(true);
          } else {
            wrongCount += 1;
            choiceStateMap = { [chosenNum]: 'wrong' };
            renderStep1(false);
            ctx.playHint();
            if (wrongCount === 1) {
              ctx.setFeedback('hint', 'تذكّر: لدينا 5 أوراق، وعلى كل ورقة تفاحة واحدة!', { speak: true });
            } else {
              markUsedHelp();
              ctx.setFeedback('hint', 'تلميح: عدد التفاحات هو خَمْسَةٌ (5).', { speak: true });
            }
            ctx.setPrimaryAction({
              mode: 'retry',
              label: 'حاول مجددًا',
              disabled: false,
              onClick: () => {
                chosenNum = null;
                choiceStateMap = {};
                renderStep1(false);
              }
            });
          }
        }

        function setWriteCheckAction(disabled) {
          ctx.setPrimaryAction({
            mode: 'check',
            label: 'تحقّق من الكتابة',
            disabled,
            onClick: evaluateWrite
          });
        }

        function renderStep2(speakPrompt) {
          step = 2;
          writeSolved = false;
          cleanup();
          ctx.setSteps(3, 2);
          ctx.setStageSceneKind('default');
          ctx.setPrompt('اكتب العدد 5 واقرأه: خَمْسَةٌ.', { speak: speakPrompt });

          ctx.stageEl.innerHTML =
            '<div class="g1n-tracer-panel">' +
            '<div class="g1n-status-bar"><span class="g1n-pill">كتابة العدد <bdi dir="ltr">5</bdi> (خَمْسَةٌ)</span></div>' +
            '<div id="g1n3-tracer-host"></div>' +
            '</div>';

          const host = ctx.stageEl.querySelector('#g1n3-tracer-host');
          activeTracer = (global.G1DigitTracer || global.G1N123Tracer).mount(host, {
            digit: 5,
            tier: 'faded',
            onStrokeChange(info) {
              if (writeSolved) return;
              setWriteCheckAction(!P1().hasTracerInk(info));
            },
            onHelpToggle() {
              markUsedHelp();
            }
          });
          ctx.setFeedback('idle', 'اكتب العدد 5 على السطور داخل اللوح.');
          setWriteCheckAction(true);
        }

        function evaluateWrite() {
          if (!activeTracer || writeSolved) return;
          const res = activeTracer.evaluate();
          if (res && res.ok) {
            writeSolved = true;
            if (P1().didTracerUseHelp(activeTracer, res)) markUsedHelp();
            ctx.markSlideCompleted({ independent: !usedHelp, assisted: usedHelp });
            ctx.playFanfare();
            step = 3;
            renderStep3(false);
            ctx.setFeedback('correct', 'رائع! رسمت 5 تفاحات وكتبت العدد خَمْسَةٌ.', { speak: true });
          } else {
            P1().handleTracerFailure(ctx, activeTracer, res, {
              digit: 5,
              tier: 'faded',
              onResetCheck: () => setWriteCheckAction(true)
            });
          }
        }

        function renderStep3(speakPrompt) {
          step = 3;
          cleanup();
          ctx.setSteps(3, 3);
          ctx.setStageSceneKind('default');
          ctx.setPrompt('بطل! عدد التفاحات الخضراء على الأوراق هو 5.', { speak: speakPrompt });

          ctx.stageEl.innerHTML =
            '<div class="g1n-stage-body">' +
            '<div class="g1n-scene-wrap">' +
            G1N45Art.renderAppleSheetsScene([true, true, true, true, true], null, []) +
            '</div>' +
            '<div class="g1n-word-reveal">' +
            '<span class="g1n-word-num"><bdi dir="ltr">5</bdi></span>' +
            '<span class="g1n-word-ar">خَمْسَةٌ</span>' +
            '</div>' +
            '</div>';

          ctx.setPrimaryAction({
            mode: 'next',
            label: 'الشاشة التالية',
            disabled: false,
            onClick: () => ctx.goNext()
          });
        }

        if (step === 0) renderStep0(true, -1);
        else if (step === 1) renderStep1(true);
        else if (step === 2) renderStep2(true);
        else renderStep3(true);

        return () => {
          appleDrag = null;
          cleanup();
          timerBag.clear();
        };
      }
    };
  }

  /* ========================================================================
     2D Family Tray Physics for Home Activity (Screens 10 & 11)
     ======================================================================== */
  function attachHomeTrayPhysics(svg, setIndex, inTrayMap, orderIds, opts) {
    if (!svg) return () => {};
    const bounds = G1N45Art.HOME_TRAY_META.trayBounds;
    const supplyList = G1N45Art.buildHomeSupplyItems(setIndex);
    const minSep = 48;
    const bodies = {};
    let activeId = null;
    let pointerId = null;
    let downPt = null;
    let moved = false;
    let offX = 0;
    let offY = 0;
    let lastX = 0;
    let lastY = 0;
    let lastTs = 0;
    let rafId = null;
    let destroyed = false;

    Object.entries(inTrayMap).forEach(([id, pos]) => {
      bodies[id] = { x: pos.x, y: pos.y, vx: 0, vy: 0, rot: pos.rot || 0 };
    });

    function syncDom(id) {
      const el = svg.querySelector('#g1n3-home-' + id);
      if (!el) return;
      if (bodies[id]) {
        const b = bodies[id];
        el.setAttribute('transform', 'translate(' + b.x.toFixed(1) + ' ' + b.y.toFixed(1) + ') rotate(' + b.rot.toFixed(1) + ')');
      } else {
        const m = supplyList.find((x) => x.id === id);
        if (m) el.setAttribute('transform', 'translate(' + m.homeX + ' ' + m.homeY + ')');
      }
    }

    function nudge(id, vx, vy) {
      if (destroyed || !bodies[id]) return;
      bodies[id].vx = vx;
      bodies[id].vy = vy;
      startLoop();
    }

    function tick() {
      if (destroyed) {
        rafId = null;
        return;
      }
      let moving = false;
      const ids = Object.keys(bodies);
      for (let i = 0; i < ids.length; i += 1) {
        const id = ids[i];
        if (id === activeId) continue;
        const b = bodies[id];
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.87;
        b.vy *= 0.87;

        if (b.x < bounds.minX) {
          b.x = bounds.minX;
          b.vx = Math.abs(b.vx) * 0.55;
        }
        if (b.x > bounds.maxX) {
          b.x = bounds.maxX;
          b.vx = -Math.abs(b.vx) * 0.55;
        }
        if (b.y < bounds.minY) {
          b.y = bounds.minY;
          b.vy = Math.abs(b.vy) * 0.55;
        }
        if (b.y > bounds.maxY) {
          b.y = bounds.maxY;
          b.vy = -Math.abs(b.vy) * 0.55;
        }

        if (Math.hypot(b.vx, b.vy) > 0.14) moving = true;
        else {
          b.vx = 0;
          b.vy = 0;
        }
      }

      for (let i = 0; i < ids.length; i += 1) {
        for (let j = i + 1; j < ids.length; j += 1) {
          const a = bodies[ids[i]];
          const c = bodies[ids[j]];
          const dx = c.x - a.x;
          const dy = c.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.01;
          if (dist < minSep) {
            const push = (minSep - dist) * 0.5;
            const nx = dx / dist;
            const ny = dy / dist;
            if (ids[i] !== activeId) {
              a.x -= nx * push;
              a.y -= ny * push;
              a.vx -= nx * 0.85;
              a.vy -= ny * 0.85;
            }
            if (ids[j] !== activeId) {
              c.x += nx * push;
              c.y += ny * push;
              c.vx += nx * 0.85;
              c.vy += ny * 0.85;
            }
            moving = true;
          }
        }
      }

      ids.forEach((id) => {
        if (inTrayMap[id]) {
          inTrayMap[id].x = bodies[id].x;
          inTrayMap[id].y = bodies[id].y;
        }
        syncDom(id);
      });

      if (!destroyed && moving) rafId = requestAnimationFrame(tick);
      else rafId = null;
    }

    function startLoop() {
      if (!destroyed && !rafId) rafId = requestAnimationFrame(tick);
    }

    svg.querySelectorAll('.g1n3-home-item').forEach((el) => {
      const id = el.getAttribute('data-home-id');
      el.addEventListener('pointerdown', (e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        const pt = P1().getSvgPoint(svg, e.clientX, e.clientY);
        const curPos = bodies[id] || supplyList.find((x) => x.id === id);
        activeId = id;
        pointerId = e.pointerId;
        downPt = { x: e.clientX, y: e.clientY };
        moved = false;
        const curX = curPos.x !== undefined ? curPos.x : curPos.homeX;
        const curY = curPos.y !== undefined ? curPos.y : curPos.homeY;
        offX = pt.x - curX;
        offY = pt.y - curY;
        lastX = pt.x;
        lastY = pt.y;
        lastTs = performance.now();
        el.setAttribute('data-dragging', 'true');
        try {
          el.setPointerCapture(e.pointerId);
        } catch {}
      });

      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          opts.onToggleItem(id);
        }
      });
    });

    function onMove(e) {
      if (!activeId || e.pointerId !== pointerId) return;
      if (Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y) > 7) moved = true;
      if (!moved) return;
      const pt = P1().getSvgPoint(svg, e.clientX, e.clientY);
      const dt = Math.max(10, performance.now() - lastTs);
      const nx = Math.max(24, Math.min(436, pt.x - offX));
      const ny = Math.max(28, Math.min(300, pt.y - offY));
      const el = svg.querySelector('#g1n3-home-' + activeId);
      if (el) {
        el.setAttribute('transform', 'translate(' + nx.toFixed(1) + ' ' + ny.toFixed(1) + ') scale(1.08)');
      }
      if (bodies[activeId]) {
        bodies[activeId].vx = ((pt.x - lastX) / dt) * 14;
        bodies[activeId].vy = ((pt.y - lastY) / dt) * 14;
        bodies[activeId].x = nx;
        bodies[activeId].y = ny;
      }
      lastX = pt.x;
      lastY = pt.y;
      lastTs = performance.now();
    }

    function onUp(e) {
      if (!activeId || e.pointerId !== pointerId) return;
      const id = activeId;
      activeId = null;
      pointerId = null;
      const el = svg.querySelector('#g1n3-home-' + id);
      if (el) el.setAttribute('data-dragging', 'false');

      if (!moved) {
        opts.onToggleItem(id);
        return;
      }
      const pt = P1().getSvgPoint(svg, e.clientX, e.clientY);
      const nx = pt.x - offX;
      const ny = pt.y - offY;
      if (ny <= bounds.exitY) {
        opts.onDropInTray(id, Math.max(bounds.minX, Math.min(bounds.maxX, nx)), Math.max(bounds.minY, Math.min(bounds.maxY, ny)), bodies[id] ? bodies[id].vx : 0, bodies[id] ? bodies[id].vy : 0);
      } else {
        opts.onDropOutShelf(id);
      }
    }

    svg.addEventListener('pointermove', onMove);
    svg.addEventListener('pointerup', onUp);
    svg.addEventListener('pointercancel', onUp);

    return {
      nudge,
      destroy() {
        destroyed = true;
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        svg.removeEventListener('pointermove', onMove);
        svg.removeEventListener('pointerup', onUp);
        svg.removeEventListener('pointercancel', onUp);
      }
    };
  }

  /* ========================================================================
     TEMPLATE 6: Home Activity — Set 1 (4) & Set 2 (5) + Final Comparison
     ======================================================================== */
  function createHomeSetTrayScreen(cfg) {
    const setIndex = cfg.setIndex; // 1 or 2
    const targetCount = cfg.targetCount; // 4 or 5
    const showFinalCompare = Boolean(cfg.showFinalCompare);

    return {
      id: cfg.id,
      title: cfg.title,
      mount(ctx) {
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        let inTrayMap = savedData.inTrayMap && typeof savedData.inTrayMap === 'object' ? Object.assign({}, savedData.inTrayMap) : {};
        let orderIds = Array.isArray(savedData.orderIds) ? savedData.orderIds.slice() : Object.keys(inTrayMap);
        let step = 0;
        if (saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted')) {
          step = showFinalCompare ? 2 : 1;
        } else if (savedData.trayPassed) {
          step = 1;
        }

        let usedHelp = Boolean((saved && saved.assisted) || savedData.usedHelp);
        let trayErrors = 0;
        let trayPhysics = null;
        let activeTracer = null;
        let writeSolved = false;

        function persist(extra) {
          const cur = ctx.getSlideRecord();
          const keepIndependent = cur && cur.status === 'completed_independent';
          ctx.saveSlideState(
            Object.assign(
              {
                inTrayMap: Object.assign({}, inTrayMap),
                orderIds: orderIds.slice()
              },
              keepIndependent ? {} : { usedHelp: Boolean(usedHelp) },
              extra || {}
            )
          );
        }

        function markUsedHelp() {
          usedHelp = true;
          persist();
        }

        function cleanup() {
          if (trayPhysics) {
            trayPhysics.destroy();
            trayPhysics = null;
          }
          if (activeTracer) {
            activeTracer.cleanup();
            activeTracer = null;
          }
        }

        function computeFreeTraySpot() {
          const slots = [
            { x: 118, y: 96, rot: -5 },
            { x: 224, y: 88, rot: 4 },
            { x: 330, y: 98, rot: -6 },
            { x: 162, y: 152, rot: 5 },
            { x: 292, y: 150, rot: -4 },
            { x: 228, y: 146, rot: 2 },
            { x: 114, y: 150, rot: -3 }
          ];
          const usedPts = Object.values(inTrayMap);
          for (let i = 0; i < slots.length; i += 1) {
            const s = slots[i];
            if (!usedPts.some((u) => Math.hypot(u.x - s.x, u.y - s.y) < 38)) {
              return Object.assign({}, s);
            }
          }
          return { x: 230, y: 124, rot: 0 };
        }

        function putInTray(id, x, y, vx, vy) {
          if (!inTrayMap[id]) {
            const spot = x !== undefined ? { x, y, rot: (Math.random() - 0.5) * 10 } : computeFreeTraySpot();
            inTrayMap[id] = spot;
            orderIds.push(id);
            ctx.playPop();
            const countNow = orderIds.length;
            if (P1().NUM_WORDS_3[countNow]) ctx.speakNow(P1().NUM_WORDS_3[countNow].plain);
          } else if (x !== undefined) {
            inTrayMap[id].x = x;
            inTrayMap[id].y = y;
          }
          persist();
          renderStep0(false, id, vx || 0, vy || 2.8);
        }

        function removeFromTray(id) {
          if (!inTrayMap[id]) return;
          delete inTrayMap[id];
          orderIds = orderIds.filter((x) => x !== id);
          persist();
          ctx.playDrop();
          renderStep0(false, null, 0, 0);
        }

        function renderStep0(speakPrompt, nudgeId, vx, vy) {
          step = 0;
          cleanup();
          ctx.setSteps(showFinalCompare ? 3 : 2, 0);
          ctx.setStageSceneKind('warm');
          ctx.setPrompt(
            'نشاط منزلي (المجموعة ' + setIndex + '): كوّن مجموعة من ' + targetCount + ' أشياء في الصينية، ثم عدّها.',
            { speak: speakPrompt }
          );

          const countNow = Object.keys(inTrayMap).length;
          ctx.stageEl.innerHTML =
            '<div class="g1n-scene-wrap">' +
            G1N45Art.renderHomeObjectsTrayScene(setIndex, targetCount, inTrayMap, orderIds, null) +
            '</div>';

          const svg = ctx.stageEl.querySelector('#g1n3-home-svg');
          trayPhysics = attachHomeTrayPhysics(svg, setIndex, inTrayMap, orderIds, {
            onToggleItem: (id) => {
              if (inTrayMap[id]) removeFromTray(id);
              else putInTray(id);
            },
            onDropInTray: (id, x, y, nvx, nvy) => putInTray(id, x, y, nvx, nvy),
            onDropOutShelf: (id) => removeFromTray(id)
          });
          if (nudgeId && trayPhysics) {
            trayPhysics.nudge(nudgeId, vx || (Math.random() - 0.5) * 3, vy || 2.8);
          }

          ctx.setFeedback(
            'idle',
            countNow === 0
              ? 'اسحب أو المس ' + targetCount + ' أشياء من الرف لتضعها في الصينية.'
              : 'في الصينية الآن ' + countNow + ' أشياء. اضغط «تحقّق» عندما يصبح عددها ' + targetCount + '.'
          );
          ctx.setPrimaryAction({
            mode: 'check',
            label: 'تحقّق من المجموعة',
            disabled: countNow === 0,
            onClick: evaluateTray
          });
        }

        function evaluateTray() {
          const countNow = Object.keys(inTrayMap).length;
          if (countNow === targetCount) {
            persist({ trayPassed: true });
            ctx.playSuccess();
            step = 1;
            renderStep1(true);
          } else {
            trayErrors += 1;
            ctx.playHint();
            if (countNow > targetCount) {
              const diff = countNow - targetCount;
              ctx.setFeedback(
                'hint',
                'في الصينية ' + countNow + ' أشياء، والمطلوب ' + targetCount + ' فقط! أعد ' + diff + ' إلى الرف.',
                { speak: true }
              );
            } else {
              const need = targetCount - countNow;
              if (trayErrors > 1) markUsedHelp();
              ctx.setFeedback(
                'hint',
                'في الصينية ' + countNow + ' أشياء فقط. أضف ' + need + ' أشياء لتصبح ' + targetCount + '.',
                { speak: true }
              );
            }
          }
        }

        function setWriteCheckAction(disabled) {
          ctx.setPrimaryAction({
            mode: 'check',
            label: 'تحقّق من الكتابة',
            disabled,
            onClick: evaluateWrite
          });
        }

        function renderStep1(speakPrompt) {
          step = 1;
          writeSolved = false;
          cleanup();
          ctx.setSteps(showFinalCompare ? 3 : 2, 1);
          ctx.setStageSceneKind('default');
          ctx.setPrompt('أحسنت! اكتب العدد ' + targetCount + ' واقرأه بصوتك: ' + P1().NUM_WORDS_3[targetCount].ar + '.', {
            speak: speakPrompt
          });

          ctx.stageEl.innerHTML =
            '<div class="g1n-tracer-panel">' +
            '<div class="g1n-status-bar">' +
            '<span class="g1n-pill">المجموعة ' +
            setIndex +
            ': <bdi dir="ltr">' +
            targetCount +
            '</bdi> (' +
            P1().NUM_WORDS_3[targetCount].ar +
            ')</span>' +
            '<button type="button" class="g1-btn g1-btn-soft g1n-tool-btn" id="g1n3-read-model-btn">اقرأ بصوتك واسمع النطق</button>' +
            '</div>' +
            '<div id="g1n3-tracer-host"></div>' +
            '</div>';

          ctx.stageEl.querySelector('#g1n3-read-model-btn').addEventListener('click', () => {
            ctx.speakNow(P1().NUM_WORDS_3[targetCount].plain + '! عدد المجموعة ' + P1().NUM_WORDS_3[targetCount].plain);
          });

          const host = ctx.stageEl.querySelector('#g1n3-tracer-host');
          activeTracer = (global.G1DigitTracer || global.G1N123Tracer).mount(host, {
            digit: targetCount,
            tier: 'faded',
            onStrokeChange(info) {
              if (writeSolved) return;
              setWriteCheckAction(!P1().hasTracerInk(info));
            },
            onHelpToggle() {
              markUsedHelp();
            }
          });

          ctx.setFeedback('idle', 'اكتب العدد ' + targetCount + ' ثم اقرأه بصوت واضح.');
          setWriteCheckAction(true);
        }

        function evaluateWrite() {
          if (!activeTracer || writeSolved) return;
          const res = activeTracer.evaluate();
          if (res && res.ok) {
            writeSolved = true;
            if (P1().didTracerUseHelp(activeTracer, res)) markUsedHelp();
            ctx.markSlideCompleted({ independent: !usedHelp, assisted: usedHelp });
            ctx.playFanfare();
            if (showFinalCompare) {
              step = 2;
              renderFinalCompareStep(false);
              ctx.setFeedback('correct', 'رائع! أتقنت درس العددين 4 و 5 بالكامل!', { speak: true });
            } else {
              ctx.setFeedback('correct', 'ممتاز! أكملت المجموعة الأولى (4 أشياء). لننتقل إلى المجموعة الثانية!', {
                speak: true
              });
              ctx.setPrimaryAction({
                mode: 'next',
                label: 'المجموعة الثانية (5)',
                disabled: false,
                onClick: () => ctx.goNext()
              });
            }
          } else {
            P1().handleTracerFailure(ctx, activeTracer, res, {
              digit: targetCount,
              tier: 'faded',
              onResetCheck: () => setWriteCheckAction(true)
            });
          }
        }

        function renderFinalCompareStep(speakPrompt) {
          step = 2;
          cleanup();
          ctx.setSteps(3, 3);
          ctx.setStageSceneKind('default');
          ctx.setPrompt('أبدعت! كوّنت المجموعتين 4 و 5، وقرأت وكتبت العددين بنجاح.', { speak: speakPrompt });

          const summary = ctx.getLessonSummary ? ctx.getLessonSummary() : { completed: 11, total: 11 };
          const dots4 = '<span class="g1n3-compare-dots" aria-hidden="true">' + '<span class="g1n3-compare-dot"></span>'.repeat(4) + '</span>';
          const dots5 = '<span class="g1n3-compare-dots" aria-hidden="true">' + '<span class="g1n3-compare-dot"></span>'.repeat(5) + '</span>';

          ctx.stageEl.innerHTML =
            '<div class="g1n-stage-body">' +
            '<div class="g1n3-compare-grid">' +
            '<div class="g1n3-compare-box">' +
            '<p class="g1n3-compare-title">المجموعة الأولى</p>' +
            '<span class="g1n3-compare-num"><bdi dir="ltr">4</bdi></span>' +
            '<p class="g1n3-compare-word">أَرْبَعَةٌ</p>' +
            dots4 +
            '</div>' +
            '<div class="g1n3-compare-box">' +
            '<p class="g1n3-compare-title">المجموعة الثانية</p>' +
            '<span class="g1n3-compare-num"><bdi dir="ltr">5</bdi></span>' +
            '<p class="g1n3-compare-word">خَمْسَةٌ</p>' +
            dots5 +
            '</div>' +
            '</div>' +
            '<div class="g1n-summary-card">' +
            '<h3 class="g1n-summary-title">إنجاز درس العددان: 4، 5</h3>' +
            '<p class="g1n-family-note">للأسرة: شجّعوا طفلكم في المنزل على تكوين مجموعات من 4 أشياء و5 أشياء من المطبخ أو الألعاب وعدّها وكتابة عددها.</p>' +
            '<div class="g1n-stat-row">' +
            '<span class="g1n-pill">أنجزت: <bdi dir="ltr">' +
            summary.completed +
            ' / ' +
            summary.total +
            '</bdi> شاشة</span>' +
            '<button type="button" class="g1-btn g1-btn-soft g1n-tool-btn" id="g1n3-replay-tray-btn">تكوين مجموعة أخرى</button>' +
            '</div>' +
            '</div>' +
            '</div>';

          ctx.stageEl.querySelector('#g1n3-replay-tray-btn').addEventListener('click', () => {
            inTrayMap = {};
            orderIds = [];
            persist({ trayPassed: false });
            renderStep0(true, null, 0, 0);
          });

          ctx.setPrimaryAction({
            mode: 'finish',
            label: 'إنهاء الدرس والعودة للدروس',
            disabled: false,
            onClick: () => ctx.finishLesson()
          });
        }

        if (step === 0) renderStep0(true, null, 0, 0);
        else if (step === 1) renderStep1(true);
        else renderFinalCompareStep(true);

        return () => cleanup();
      }
    };
  }

  global.G1N45Templates2 = {
    createFruitCrateWriteScreen,
    createAppleSheetsScreen,
    createHomeSetTrayScreen
  };
})(window);
