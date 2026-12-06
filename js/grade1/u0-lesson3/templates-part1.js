/* ==========================================================================
   Lesson 3 Templates (Part 1): Screens 1-5
   - Screens 1-2: Explore Meadow Flowers -> Glazed Ceramic Vase (4 Yellow, 5 Red)
   - Screen 3: Learn 4 Toy Cars -> Numbered Parking Stalls + Write 4
   - Screen 4: Learn 5 Teddy Bears -> Picnic Rug Cushions (1-2-2) + Write 5
   - Screen 5: Ant Teacher Oral Reading + Audio Discrimination (4 vs 5)
   ========================================================================== */

(function attachG1N45TemplatesPart1(global) {
  const NUM_WORDS_3 = {
    1: { ar: 'واحِدٌ', plain: 'واحد' },
    2: { ar: 'اثْنانِ', plain: 'اثنان' },
    3: { ar: 'ثَلاثَةٌ', plain: 'ثلاثة' },
    4: { ar: 'أَرْبَعَةٌ', plain: 'أربعة' },
    5: { ar: 'خَمْسَةٌ', plain: 'خمسة' }
  };

  function getSvgPoint(svg, clientX, clientY) {
    return global.G1EngineChrome ? global.G1EngineChrome.getSvgPoint(svg, clientX, clientY) : { x: 0, y: 0 };
  }

  /**
   * Track slide-scoped timeouts, intervals, RAFs, listeners, and disposal callbacks
   * via shared G1TimerBag (with inline fallback for standalone use).
   */
  function createTimerBag() {
    if (global.G1TimerBag && typeof global.G1TimerBag.create === 'function') {
      return global.G1TimerBag.create();
    }
    const activeTimeouts = new Set();
    const cleanups = [];
    let disposed = false;
    return {
      setTimeout(fn, delay) {
        if (disposed || typeof fn !== 'function') return null;
        const id = global.setTimeout(() => {
          activeTimeouts.delete(id);
          if (!disposed) fn();
        }, delay);
        activeTimeouts.add(id);
        return id;
      },
      addCleanup(fn) {
        if (typeof fn !== 'function') return;
        if (disposed) {
          try {
            fn();
          } catch (_) {
            /* ignore */
          }
          return;
        }
        cleanups.push(fn);
      },
      reset() {
        activeTimeouts.forEach((id) => global.clearTimeout(id));
        activeTimeouts.clear();
        while (cleanups.length) {
          const c = cleanups.pop();
          try {
            c();
          } catch (_) {
            /* ignore */
          }
        }
        disposed = false;
      },
      clear() {
        disposed = true;
        activeTimeouts.forEach((id) => global.clearTimeout(id));
        activeTimeouts.clear();
        while (cleanups.length) {
          const c = cleanups.pop();
          try {
            c();
          } catch (_) {
            /* ignore */
          }
        }
      },
      isDisposed() {
        return disposed;
      }
    };
  }

  function tracerHelpers() {
    return global.G1DigitTracerHelpers;
  }

  function hasTracerInk(strokeInfo) {
    const H = tracerHelpers();
    if (H && typeof H.hasTracerInk === 'function') return H.hasTracerInk(strokeInfo);
    return Boolean(strokeInfo && typeof strokeInfo === 'object' ? strokeInfo.hasInk : strokeInfo > 0);
  }

  function didTracerUseHelp(tracer, res) {
    const H = tracerHelpers();
    if (H && typeof H.didTracerUseHelp === 'function') return H.didTracerUseHelp(tracer, res);
    if (tracer && typeof tracer.getUsedHelp === 'function' && tracer.getUsedHelp()) return true;
    return Boolean(res && typeof res === 'object' && res.usedHelp);
  }

  function resolveTracerFeedback(res, digit, tier) {
    const H = tracerHelpers();
    if (H && typeof H.resolveTracerFeedback === 'function') {
      return H.resolveTracerFeedback(res, digit, tier);
    }
    const raw = res && typeof res.message === 'string' ? res.message.trim() : '';
    return raw || 'ابدأ من النقطة الزرقاء واتبع مسار العدد ' + digit + ' بوضوح.';
  }

  function handleTracerFailure(ctx, tracer, res, opts) {
    const H = tracerHelpers();
    if (H && typeof H.handleTracerFailure === 'function') {
      return H.handleTracerFailure(ctx, tracer, res, opts);
    }
  }

  function renderNumCardsHtml3(order, selectedVal, stateMap) {
    return global.G1NumberCards && typeof global.G1NumberCards.renderHtml === 'function'
      ? global.G1NumberCards.renderHtml(order, selectedVal, stateMap, { words: NUM_WORDS_3 })
      : '';
  }

  /* ========================================================================
     TEMPLATE 1: Meadow Flowers -> Glazed Ceramic Vase (Screens 1 & 2)
     ======================================================================== */
  function createFlowerVaseScreen(cfg) {
    const COLOR_INFO = {
      yellow: { pillCls: 'is-yellow', plural: 'الصفراء', single: 'صفراء', wrongAr: 'حمراء' },
      red: { pillCls: 'is-red', plural: 'الحمراء', single: 'حمراء', wrongAr: 'صفراء' }
    }[cfg.targetColor] || { pillCls: 'is-yellow', plural: 'الصفراء', single: 'صفراء', wrongAr: 'حمراء' };
    const cardOrder = cfg.cardOrder || [3, 4, 5];

    return {
      id: cfg.id,
      title: cfg.title,
      mount(ctx) {
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        let placedIds = Array.isArray(savedData.placedIds) ? savedData.placedIds.slice() : [];
        let selectedFlowerId = null;
        let step = placedIds.length >= cfg.targetCount ? 1 : 0;
        let chosenNum = savedData.chosenNum || null;
        let choiceStateMap = {};
        let wrongCount = 0;
        let usedHelp = Boolean(saved && saved.assisted);
        let solved = Boolean(
          saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted')
        );
        let activeDrag = null;
        const timerBag = createTimerBag();

        function clearAllTimers() {
          timerBag.clear();
        }

        function persist() {
          ctx.saveSlideState({ placedIds: placedIds.slice(), chosenNum });
        }

        function updateStepDots() {
          if (step === 0) ctx.setSteps(2, 0);
          else if (step === 1 && !solved) ctx.setSteps(2, 1);
          else ctx.setSteps(2, 2);
        }

        function getPromptForStep() {
          if (step === 0) {
            return 'كم زهرةً ' + COLOR_INFO.single + ' في الحديقة؟ انقل الأزهار ' + COLOR_INFO.plural + ' إلى المزهرية.';
          }
          if (!solved) {
            return 'كم زهرةً ' + COLOR_INFO.single + ' جمعت في المزهرية؟ اختر العدد الصحيح.';
          }
          return 'ممتاز! في الحديقة ' + cfg.targetCount + ' أزهار ' + COLOR_INFO.single + '.';
        }

        function nudgeWrongFlower(flowerId) {
          const el = ctx.stageEl.querySelector('[data-flower-id="' + flowerId + '"]');
          if (el) {
            el.setAttribute('data-nudge', 'play');
            timerBag.setTimeout(() => {
              if (!timerBag.isDisposed() && el.isConnected) {
                el.removeAttribute('data-nudge');
              }
            }, 600);
          }
          ctx.playHint();
          ctx.setFeedback(
            'hint',
            'هذه زهرة ' + COLOR_INFO.wrongAr + '! نبحث عن الأزهار ' + COLOR_INFO.plural + ' فقط.',
            { speak: true }
          );
        }

        function placeFlower(flowerId) {
          const meta = G1N45Art.MEADOW_FLOWERS_POOL.find((f) => f.id === flowerId);
          if (!meta) return;
          if (meta.color !== cfg.targetColor) {
            nudgeWrongFlower(flowerId);
            return;
          }
          if (placedIds.includes(flowerId) || placedIds.length >= cfg.targetCount) return;

          placedIds.push(flowerId);
          selectedFlowerId = null;
          persist();
          ctx.playPop();

          const countNow = placedIds.length;
          if (countNow >= cfg.targetCount) {
            ctx.speakNow(NUM_WORDS_3[countNow].plain + ' أزهار');
            step = 1;
            renderStep1(false);
            ctx.setFeedback(
              'correct',
              'أحسنت! جمعت كل الأزهار ' + COLOR_INFO.plural + '. اختر عددها ثم اضغط «تحقّق».',
              { speak: false }
            );
          } else {
            ctx.speakNow(NUM_WORDS_3[countNow].plain);
            renderStep0(false);
            ctx.setFeedback(
              'idle',
              'جمعت ' + NUM_WORDS_3[countNow].plain + '، واصل نقل الأزهار ' + COLOR_INFO.plural + '.'
            );
          }
        }

        function removeFlowerFromVase(flowerId) {
          if (step !== 0) return;
          const next = placedIds.filter((id) => id !== flowerId);
          if (next.length === placedIds.length) return;
          placedIds = next;
          selectedFlowerId = null;
          persist();
          ctx.playDrop();
          renderStep0(false);
          ctx.setFeedback('idle', 'أعدت الزهرة إلى الحديقة. جمعت ' + placedIds.length + ' الآن.');
        }

        function attachSceneEvents() {
          const svg = ctx.stageEl.querySelector('#g1n3-vase-svg');
          if (!svg) return;
          const vaseMeta = G1N45Art.VASE_SCENE_META;

          svg.querySelectorAll('.g1n3-flower-item[data-picked="false"]').forEach((flEl) => {
            const fid = flEl.getAttribute('data-flower-id');
            const fColor = flEl.getAttribute('data-flower-color');

            flEl.addEventListener('pointerdown', (e) => {
              if (e.button !== undefined && e.button !== 0) return;
              e.preventDefault();
              if (fColor !== cfg.targetColor) {
                nudgeWrongFlower(fid);
                return;
              }
              const ox = Number(flEl.getAttribute('data-origin-x')) || 100;
              const oy = Number(flEl.getAttribute('data-origin-y')) || 150;
              const pt = getSvgPoint(svg, e.clientX, e.clientY);
              try {
                flEl.setPointerCapture(e.pointerId);
              } catch {}
              activeDrag = {
                fid,
                el: flEl,
                pointerId: e.pointerId,
                startClientX: e.clientX,
                startClientY: e.clientY,
                offsetX: pt.x - ox,
                offsetY: pt.y - oy,
                ox,
                oy,
                moved: false
              };
            });

            flEl.addEventListener('keydown', (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                placeFlower(fid);
              }
            });
          });

          svg.querySelectorAll('.g1n3-flower-item[data-picked="true"]').forEach((flEl) => {
            const fid = flEl.getAttribute('data-flower-id');
            flEl.addEventListener('click', () => removeFlowerFromVase(fid));
            flEl.addEventListener('keydown', (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                removeFlowerFromVase(fid);
              }
            });
          });

          const vaseDrop = svg.querySelector('#g1n3-vase-drop');
          if (vaseDrop) {
            vaseDrop.addEventListener('click', () => {
              if (selectedFlowerId) placeFlower(selectedFlowerId);
            });
          }

          function handleMove(e) {
            if (!activeDrag || activeDrag.pointerId !== e.pointerId) return;
            const dist = Math.hypot(e.clientX - activeDrag.startClientX, e.clientY - activeDrag.startClientY);
            if (dist > 7) activeDrag.moved = true;
            if (!activeDrag.moved) return;

            const pt = getSvgPoint(svg, e.clientX, e.clientY);
            const nx = Math.max(24, Math.min(436, pt.x - activeDrag.offsetX));
            const ny = Math.max(24, Math.min(296, pt.y - activeDrag.offsetY));
            activeDrag.el.setAttribute('transform', 'translate(' + nx.toFixed(1) + ' ' + ny.toFixed(1) + ') scale(1.08)');
            const dVase = Math.hypot(nx - vaseMeta.vaseDropCenter.x, ny - vaseMeta.vaseDropCenter.y);
            if (vaseDrop) vaseDrop.setAttribute('data-over', String(dVase <= vaseMeta.vaseRadius));
          }

          function handleUp(e) {
            if (!activeDrag || activeDrag.pointerId !== e.pointerId) return;
            const drag = activeDrag;
            activeDrag = null;
            if (vaseDrop) vaseDrop.setAttribute('data-over', 'false');
            try {
              drag.el.releasePointerCapture(e.pointerId);
            } catch {}

            if (!drag.moved) {
              placeFlower(drag.fid);
              return;
            }
            const pt = getSvgPoint(svg, e.clientX, e.clientY);
            const nx = pt.x - drag.offsetX;
            const ny = pt.y - drag.offsetY;
            const dVase = Math.hypot(nx - vaseMeta.vaseDropCenter.x, ny - vaseMeta.vaseDropCenter.y);
            if (dVase <= vaseMeta.vaseRadius + 16) {
              placeFlower(drag.fid);
            } else {
              drag.el.setAttribute('transform', 'translate(' + drag.ox + ' ' + drag.oy + ') scale(1)');
            }
          }

          svg.addEventListener('pointermove', handleMove);
          svg.addEventListener('pointerup', handleUp);
          svg.addEventListener('pointercancel', handleUp);
          timerBag.addCleanup(() => {
            svg.removeEventListener('pointermove', handleMove);
            svg.removeEventListener('pointerup', handleUp);
            svg.removeEventListener('pointercancel', handleUp);
          });
        }

        function renderStep0(speakPrompt) {
          step = 0;
          timerBag.reset();
          const prompt = getPromptForStep();
          ctx.setPrompt(prompt, { speak: speakPrompt });
          ctx.setStageSceneKind('sky');
          updateStepDots();

          ctx.stageEl.innerHTML =
            '<div class="g1n-scene-wrap">' +
            '<div class="g1n-status-bar is-overlay">' +
            '<span class="g1n-pill">' +
            '<span class="g1n-pill-swatch g1n3-color-pill ' +
            COLOR_INFO.pillCls +
            '" aria-hidden="true"></span>' +
            '<span>الأزهار ' +
            COLOR_INFO.plural +
            ': <bdi dir="ltr">' +
            placedIds.length +
            ' / ' +
            cfg.targetCount +
            '</bdi></span>' +
            '</span>' +
            '</div>' +
            G1N45Art.renderFlowersVaseScene(cfg.targetColor, cfg.targetCount, placedIds, selectedFlowerId) +
            '</div>';

          attachSceneEvents();
          ctx.setFeedback('idle', 'اسحب كل زهرة ' + COLOR_INFO.single + ' أو المسها لتضعها في المزهرية.');
          ctx.setPrimaryAction({
            mode: 'check',
            label: 'جمعتها كلها',
            disabled: true,
            onClick: () => {}
          });
        }

        function renderStep1(speakPrompt) {
          step = 1;
          const prompt = getPromptForStep();
          ctx.setPrompt(prompt, { speak: speakPrompt });
          ctx.setStageSceneKind('default');
          updateStepDots();

          const pillText = solved
            ? 'العدد: ' + cfg.targetCount + ' (' + NUM_WORDS_3[cfg.targetCount].plain + ')'
            : 'تذكّر: في المزهرية ' + placedIds.length + ' أزهار ' + COLOR_INFO.single;

          const wordRevealHtml = solved
            ? '<div class="g1n-word-reveal">' +
              '<span class="g1n-word-num"><bdi dir="ltr">' +
              cfg.targetCount +
              '</bdi></span>' +
              '<span class="g1n-word-ar">' +
              NUM_WORDS_3[cfg.targetCount].ar +
              '</span>' +
              '</div>'
            : '';

          ctx.stageEl.innerHTML =
            '<div class="g1n-stage-body">' +
            '<div class="g1n-scene-wrap">' +
            '<div class="g1n-status-bar is-overlay"><span class="g1n-pill">' +
            '<span class="g1n-pill-swatch g1n3-color-pill ' +
            COLOR_INFO.pillCls +
            '" aria-hidden="true"></span>' +
            '<span>' +
            pillText +
            '</span></span></div>' +
            G1N45Art.renderFlowersVaseScene(cfg.targetColor, cfg.targetCount, placedIds, null) +
            '</div>' +
            renderNumCardsHtml3(cardOrder, chosenNum, choiceStateMap) +
            wordRevealHtml +
            '</div>';

          if (!solved) {
            ctx.stageEl.querySelectorAll('[data-num-choice]').forEach((btn) => {
              btn.addEventListener('click', () => {
                chosenNum = Number(btn.getAttribute('data-num-choice'));
                choiceStateMap = {};
                persist();
                ctx.playStepHop(chosenNum);
                renderStep1(false);
                ctx.setFeedback('idle', 'اخترت العدد ' + NUM_WORDS_3[chosenNum].plain + '. اضغط «تحقّق».');
              });
            });
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: chosenNum === null,
              onClick: evaluateCount
            });
          } else {
            ctx.setPrimaryAction({
              mode: 'next',
              label: 'الشاشة التالية',
              disabled: false,
              onClick: () => ctx.goNext()
            });
          }
        }

        function evaluateCount() {
          if (chosenNum === cfg.targetCount) {
            solved = true;
            choiceStateMap = { [chosenNum]: 'correct' };
            persist();
            ctx.markSlideCompleted({ independent: !usedHelp, assisted: usedHelp });
            ctx.playFanfare();
            renderStep1(false);
            ctx.setFeedback(
              'correct',
              'أحسنت! عدد الأزهار ' + COLOR_INFO.plural + ' هو ' + NUM_WORDS_3[cfg.targetCount].ar + '.',
              { speak: true }
            );
          } else {
            wrongCount += 1;
            choiceStateMap = { [chosenNum]: 'wrong' };
            renderStep1(false);
            ctx.playHint();
            if (wrongCount === 1) {
              ctx.setFeedback(
                'hint',
                'عدّ الأزهار داخل المزهرية مرة أخرى ببطء ثم اختر العدد الصحيح.',
                { speak: true }
              );
            } else {
              usedHelp = true;
              ctx.setFeedback(
                'hint',
                'تلميح: عدد الأزهار ' + COLOR_INFO.plural + ' في المزهرية هو ' + NUM_WORDS_3[cfg.targetCount].plain + '.',
                { speak: true }
              );
            }
            ctx.setPrimaryAction({
              mode: 'retry',
              label: 'حاول مجددًا',
              disabled: false,
              onClick: () => {
                chosenNum = null;
                choiceStateMap = {};
                renderStep1(false);
                ctx.setFeedback('idle', 'اختر العدد المناسب ثم اضغط «تحقّق».');
              }
            });
          }
        }

        if (step === 0) renderStep0(true);
        else renderStep1(true);

        return () => {
          clearAllTimers();
          activeDrag = null;
        };
      }
    };
  }

  /* ========================================================================
     TEMPLATE 2: Learn 4 (Cars) & Learn 5 (Teddy Bears) -> Count + Trace
     ======================================================================== */
  function createLearn45Screen(cfg) {
    const isCars = cfg.kind === 'cars';
    const targetCount = isCars ? 4 : 5;
    const cardOrder = cfg.cardOrder || [3, 4, 5];

    return {
      id: cfg.id,
      title: cfg.title,
      mount(ctx) {
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        let placedMap = Object.assign({}, savedData.placedMap || {});
        let chosenNum = savedData.chosenNum || null;
        let choiceStateMap = {};
        let wrongCount = 0;
        let usedHelp = Boolean((saved && saved.assisted) || savedData.usedHelp);
        let selectedId = null;
        let activeTracer = null;
        let activeDrag = null;
        let step0Cleanup = null;
        let traceSolved = Boolean(saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted'));

        let step = 0;
        if (saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted')) {
          step = 3;
        } else if (savedData.chosenNum === targetCount) {
          step = 2;
        } else if (Object.keys(placedMap).length >= targetCount) {
          step = 1;
        }

        function persist() {
          const cur = ctx.getSlideRecord();
          const keepIndependent = cur && cur.status === 'completed_independent';
          ctx.saveSlideState(
            Object.assign(
              { placedMap: Object.assign({}, placedMap), chosenNum },
              keepIndependent ? {} : { usedHelp: Boolean(usedHelp) }
            )
          );
        }

        function markUsedHelp() {
          usedHelp = true;
          persist();
        }

        function updateStepDots() {
          ctx.setSteps(3, Math.min(3, step));
        }

        function getPromptForStep() {
          if (step === 0) {
            return isCars
              ? 'قد السيارات الأربع إلى المواقف المرقمة من 1 إلى 4 وعدّها.'
              : 'أجلس الدببة الخمسة على وسائد البساط المرقمة من 1 إلى 5.';
          }
          if (step === 1) {
            return isCars ? 'كم سيارةً أوقفنا في المواقف؟ اختر العدد الصحيح.' : 'كم دبًا جلس على البساط؟ اختر العدد الصحيح.';
          }
          if (step === 2) {
            return 'مرّر قلمك على العدد ' + targetCount + ' لتكتب ' + NUM_WORDS_3[targetCount].plain + '.';
          }
          return 'ممتاز! قرأت العدد ' + targetCount + ' وكتبته بشكل صحيح.';
        }

        function findFirstFreeSlotIdx() {
          const used = new Set(Object.values(placedMap));
          for (let i = 0; i < targetCount; i += 1) {
            if (!used.has(i)) return i;
          }
          return 0;
        }

        function placeItem(itemId, explicitSlotIdx) {
          if (placedMap[itemId] !== undefined) {
            delete placedMap[itemId];
            selectedId = null;
            persist();
            ctx.playDrop();
            renderStep0(false);
            ctx.setFeedback('idle', 'أعدت العنصر. الباقي في الأماكن: ' + Object.keys(placedMap).length + '.');
            return;
          }
          const used = new Set(Object.values(placedMap));
          let slotIdx = explicitSlotIdx;
          if (slotIdx === undefined || slotIdx < 0 || slotIdx >= targetCount || used.has(slotIdx)) {
            slotIdx = findFirstFreeSlotIdx();
          }
          placedMap[itemId] = slotIdx;
          selectedId = null;
          persist();
          ctx.playStepHop(slotIdx + 1);
          const placedNow = Object.keys(placedMap).length;
          ctx.speakNow(NUM_WORDS_3[placedNow].plain);

          if (placedNow >= targetCount) {
            step = 1;
            renderStep1(false);
            ctx.setFeedback(
              'correct',
              isCars
                ? 'رائع! أوقفت السيارات الأربع كلها. اختر العدد 4 الآن.'
                : 'رائع! جلست الدببة الخمسة على الوسائد. اختر العدد 5 الآن.',
              { speak: false }
            );
          } else {
            renderStep0(false);
            ctx.setFeedback('idle', 'العدد الآن: ' + NUM_WORDS_3[placedNow].plain + '، واصل العدّ!');
          }
        }

        function attachSceneEvents() {
          const svgId = isCars ? '#g1n3-cars-svg' : '#g1n3-bears-svg';
          const svg = ctx.stageEl.querySelector(svgId);
          if (!svg) return;

          const itemSel = isCars ? '.g1n3-car-item' : '.g1n3-bear-item';
          const idAttr = isCars ? 'data-car-id' : 'data-bear-id';
          const dropList = isCars ? G1N45Art.CAR_GARAGE_META.stalls : G1N45Art.BEAR_RUG_META.cushions;
          const itemsMeta = isCars ? G1N45Art.CAR_GARAGE_META.cars : G1N45Art.BEAR_RUG_META.bears;
          const dropSel = isCars ? '.g1n3-stall-drop' : '.g1n3-cushion-drop';
          const dropIdxAttr = isCars ? 'data-stall-idx' : 'data-cushion-idx';

          svg.querySelectorAll(itemSel).forEach((el) => {
            const id = el.getAttribute(idAttr);
            const meta = itemsMeta.find((m) => m.id === id);

            el.addEventListener('pointerdown', (e) => {
              if (e.button !== undefined && e.button !== 0) return;
              e.preventDefault();
              if (placedMap[id] !== undefined) {
                placeItem(id);
                return;
              }
              const pt = getSvgPoint(svg, e.clientX, e.clientY);
              try {
                el.setPointerCapture(e.pointerId);
              } catch {}
              el.setAttribute('data-dragging', 'true');
              activeDrag = {
                id,
                el,
                pointerId: e.pointerId,
                startClientX: e.clientX,
                startClientY: e.clientY,
                offsetX: pt.x - meta.homeX,
                offsetY: pt.y - meta.homeY,
                homeX: meta.homeX,
                homeY: meta.homeY,
                moved: false
              };
            });

            el.addEventListener('keydown', (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                placeItem(id);
              }
            });
          });

          svg.querySelectorAll(dropSel).forEach((dropEl) => {
            const sIdx = Number(dropEl.getAttribute(dropIdxAttr));
            dropEl.addEventListener('click', () => {
              if (selectedId) placeItem(selectedId, sIdx);
            });
          });

          function handleMove(e) {
            if (!activeDrag || activeDrag.pointerId !== e.pointerId) return;
            const dist = Math.hypot(e.clientX - activeDrag.startClientX, e.clientY - activeDrag.startClientY);
            if (dist > 7) activeDrag.moved = true;
            if (!activeDrag.moved) return;

            const pt = getSvgPoint(svg, e.clientX, e.clientY);
            const nx = Math.max(32, Math.min(428, pt.x - activeDrag.offsetX));
            const ny = Math.max(32, Math.min(286, pt.y - activeDrag.offsetY));
            activeDrag.el.setAttribute('transform', 'translate(' + nx.toFixed(1) + ' ' + ny.toFixed(1) + ') scale(1.06)');
          }

          function handleUp(e) {
            if (!activeDrag || activeDrag.pointerId !== e.pointerId) return;
            const drag = activeDrag;
            activeDrag = null;
            drag.el.setAttribute('data-dragging', 'false');
            try {
              drag.el.releasePointerCapture(e.pointerId);
            } catch {}

            if (!drag.moved) {
              placeItem(drag.id);
              return;
            }
            const pt = getSvgPoint(svg, e.clientX, e.clientY);
            const nx = pt.x - drag.offsetX;
            const ny = pt.y - drag.offsetY;
            let bestSlot = -1;
            let bestDist = 66;
            const used = new Set(Object.values(placedMap));
            dropList.forEach((d) => {
              if (used.has(d.idx)) return;
              const dist = Math.hypot(nx - d.x, ny - d.y);
              if (dist < bestDist) {
                bestDist = dist;
                bestSlot = d.idx;
              }
            });
            if (bestSlot >= 0) {
              placeItem(drag.id, bestSlot);
            } else {
              drag.el.setAttribute('transform', 'translate(' + drag.homeX + ' ' + drag.homeY + ')');
            }
          }

          svg.addEventListener('pointermove', handleMove);
          svg.addEventListener('pointerup', handleUp);
          svg.addEventListener('pointercancel', handleUp);
          step0Cleanup = () => {
            svg.removeEventListener('pointermove', handleMove);
            svg.removeEventListener('pointerup', handleUp);
            svg.removeEventListener('pointercancel', handleUp);
          };
        }

        function renderStep0(speakPrompt) {
          step = 0;
          if (typeof step0Cleanup === 'function') {
            step0Cleanup();
            step0Cleanup = null;
          }
          ctx.setPrompt(getPromptForStep(), { speak: speakPrompt });
          ctx.setStageSceneKind('warm');
          updateStepDots();
          const sceneHtml = isCars
            ? G1N45Art.renderCarsGarageScene(placedMap, selectedId)
            : G1N45Art.renderBearsRugScene(placedMap, selectedId);
          ctx.stageEl.innerHTML =
            '<div class="g1n-scene-wrap">' +
            '<div class="g1n-status-bar is-overlay"><span class="g1n-pill">' +
            (isCars ? 'السيارات في المواقف: ' : 'الدببة على البساط: ') +
            '<bdi dir="ltr">' +
            Object.keys(placedMap).length +
            ' / ' +
            targetCount +
            '</bdi></span></div>' +
            sceneHtml +
            '</div>';

          attachSceneEvents();
          ctx.setFeedback('idle', isCars ? 'اسحب أو المس كل سيارة لتدخل الموقف.' : 'اسحب أو المس كل دب ليجلس على وسادته.');
          ctx.setPrimaryAction({ mode: 'check', label: 'التحقق', disabled: true, onClick: () => {} });
        }

        function renderStep1(speakPrompt) {
          step = 1;
          ctx.setPrompt(getPromptForStep(), { speak: speakPrompt });
          ctx.setStageSceneKind('default');
          updateStepDots();

          const sceneHtml = isCars
            ? G1N45Art.renderCarsGarageScene(placedMap, null)
            : G1N45Art.renderBearsRugScene(placedMap, null);

          ctx.stageEl.innerHTML =
            '<div class="g1n-stage-body">' +
            '<div class="g1n-scene-wrap">' +
            sceneHtml +
            '</div>' +
            renderNumCardsHtml3(cardOrder, chosenNum, choiceStateMap) +
            '</div>';

          ctx.stageEl.querySelectorAll('[data-num-choice]').forEach((btn) => {
            btn.addEventListener('click', () => {
              chosenNum = Number(btn.getAttribute('data-num-choice'));
              choiceStateMap = {};
              persist();
              ctx.playStepHop(chosenNum);
              renderStep1(false);
              ctx.setFeedback('idle', 'اخترت العدد ' + NUM_WORDS_3[chosenNum].plain + '. اضغط «تحقّق».');
            });
          });

          ctx.setPrimaryAction({
            mode: 'check',
            label: 'تحقّق',
            disabled: chosenNum === null,
            onClick: evaluateChoice
          });
        }

        function evaluateChoice() {
          if (chosenNum === targetCount) {
            choiceStateMap = { [chosenNum]: 'correct' };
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
              ctx.setFeedback('hint', 'عدّ العناصر من 1 إلى ' + targetCount + ' مرة أخرى ثم جرّب.', { speak: true });
            } else {
              markUsedHelp();
              ctx.setFeedback('hint', 'تلميح: العدد الصحيح هو ' + NUM_WORDS_3[targetCount].plain + '.', { speak: true });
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

        function setTraceCheckAction(disabled) {
          ctx.setPrimaryAction({
            mode: 'check',
            label: 'تحقّق من الكتابة',
            disabled,
            onClick: evaluateTrace
          });
        }

        function renderStep2(speakPrompt) {
          step = 2;
          traceSolved = false;
          if (activeTracer) {
            activeTracer.cleanup();
            activeTracer = null;
          }
          ctx.setPrompt(getPromptForStep(), { speak: speakPrompt });
          ctx.setStageSceneKind('default');
          updateStepDots();

          ctx.stageEl.innerHTML =
            '<div class="g1n-tracer-panel">' +
            '<div class="g1n-status-bar"><span class="g1n-pill">التدريب على كتابة العدد <bdi dir="ltr">' +
            targetCount +
            '</bdi> (' +
            NUM_WORDS_3[targetCount].ar +
            ')</span></div>' +
            '<div id="g1n3-tracer-host"></div>' +
            '</div>';

          const host = ctx.stageEl.querySelector('#g1n3-tracer-host');
          activeTracer = (global.G1DigitTracer || global.G1N123Tracer).mount(host, {
            digit: targetCount,
            tier: 'guided',
            onStrokeChange(info) {
              if (traceSolved) return;
              setTraceCheckAction(!hasTracerInk(info));
            },
            onHelpToggle() {
              markUsedHelp();
            }
          });

          ctx.setFeedback('idle', 'ابدأ من النقطة الزرقاء وتتبّع مسار العدد ' + targetCount + '.');
          setTraceCheckAction(true);
        }

        function evaluateTrace() {
          if (!activeTracer || traceSolved) return;
          const res = activeTracer.evaluate();
          if (res && res.ok) {
            traceSolved = true;
            if (didTracerUseHelp(activeTracer, res)) markUsedHelp();
            ctx.markSlideCompleted({ independent: !usedHelp, assisted: usedHelp });
            ctx.playFanfare();
            step = 3;
            renderStep3(false);
            ctx.setFeedback('correct', 'رائع! كتبت العدد ' + targetCount + ' (' + NUM_WORDS_3[targetCount].ar + ') بإتقان.', {
              speak: true
            });
          } else {
            handleTracerFailure(ctx, activeTracer, res, {
              digit: targetCount,
              tier: 'guided',
              onResetCheck: () => setTraceCheckAction(true)
            });
          }
        }

        function renderStep3(speakPrompt) {
          step = 3;
          if (activeTracer) {
            activeTracer.cleanup();
            activeTracer = null;
          }
          ctx.setPrompt(getPromptForStep(), { speak: speakPrompt });
          ctx.setStageSceneKind('default');
          updateStepDots();

          const sceneHtml = isCars
            ? G1N45Art.renderCarsGarageScene(placedMap, null)
            : G1N45Art.renderBearsRugScene(placedMap, null);

          ctx.stageEl.innerHTML =
            '<div class="g1n-stage-body">' +
            '<div class="g1n-scene-wrap">' +
            sceneHtml +
            '</div>' +
            '<div class="g1n-word-reveal">' +
            '<span class="g1n-word-num"><bdi dir="ltr">' +
            targetCount +
            '</bdi></span>' +
            '<span class="g1n-word-ar">' +
            NUM_WORDS_3[targetCount].ar +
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

        if (step === 0) renderStep0(true);
        else if (step === 1) renderStep1(true);
        else if (step === 2) renderStep2(true);
        else renderStep3(true);

        return () => {
          activeDrag = null;
          if (typeof step0Cleanup === 'function') {
            step0Cleanup();
            step0Cleanup = null;
          }
          if (activeTracer) activeTracer.cleanup();
        };
      }
    };
  }

  /* ========================================================================
     TEMPLATE 3: Ant Teacher — Oral Reading & Discrimination of 4 & 5 (S5)
     ======================================================================== */
  function createAntTalk3Screen(cfg) {
    const CARDS = [4, 5];
    const ROUNDS = [
      { target: 4, order: [3, 4, 5] },
      { target: 5, order: [3, 4, 5] }
    ];

    return {
      id: cfg.id,
      title: cfg.title,
      mount(ctx) {
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        const oralPracticed = new Set(Array.isArray(savedData.oralPracticed) ? savedData.oralPracticed : []);
        const listeningSolved = new Set(Array.isArray(savedData.listeningSolved) ? savedData.listeningSolved : []);
        let stepIdx = listeningSolved.size >= ROUNDS.length ? 2 : oralPracticed.size >= 2 ? 1 : 0;
        let roundIdx = listeningSolved.has(0) && !listeningSolved.has(1) ? 1 : 0;
        let activeCard = 4;
        let chosenNum = null;
        let choiceStateMap = {};
        let roundErrors = 0;
        let usedHelp = Boolean(saved && saved.assisted);

        function persist() {
          ctx.saveSlideState({
            oralPracticed: [...oralPracticed],
            listeningSolved: [...listeningSolved]
          });
        }

        function renderOralStep(speakPrompt) {
          stepIdx = 0;
          ctx.setSteps(3, 0);
          ctx.setStageSceneKind('default');
          ctx.setPrompt('أتحدث: اقرأ العددين 4 و 5 للنملة المعلمة بصوتك!', { speak: speakPrompt });

          const cardsHtml = CARDS.map((d) => {
            const done = oralPracticed.has(d);
            const isSel = activeCard === d;
            return (
              '<button type="button" class="g1n-num-card g1n-interactive" data-oral-card="' +
              d +
              '" data-selected="' +
              String(isSel) +
              '" data-state="' +
              (done ? 'correct' : '') +
              '" aria-label="استمع واقرأ العدد ' +
              d +
              ' ' +
              NUM_WORDS_3[d].ar +
              '">' +
              '<bdi dir="ltr">' +
              d +
              '</bdi> ' +
              '<small>' +
              NUM_WORDS_3[d].ar +
              '</small>' +
              '</button>'
            );
          }).join('');

          ctx.stageEl.innerHTML =
            '<div class="g1n-ant-layout">' +
            '<div class="g1n-ant-stage-row">' +
            G1N123Art.renderAntMascotSVG({ speaking: true }) +
            '<div class="g1n-big-flashcard">' +
            G1N123Art.renderTextbookNumeralSVG(activeCard, { className: 'g1n-big-flashcard-svg', guides: false }) +
            '<span class="g1n-word-ar">' +
            NUM_WORDS_3[activeCard].ar +
            '</span>' +
            '</div>' +
            '</div>' +
            '<div class="g1n-ant-bubble">المس كل بطاقة لتستمع إلى النطق، ثم اضغط «قرأتُهما بصوتي»</div>' +
            '<div class="g1n-cards-row">' +
            cardsHtml +
            '</div>' +
            '</div>';

          ctx.stageEl.querySelectorAll('[data-oral-card]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const d = Number(btn.getAttribute('data-oral-card'));
              activeCard = d;
              oralPracticed.add(d);
              persist();
              ctx.speakNow('العدد ' + NUM_WORDS_3[d].plain + '. قل معي: ' + NUM_WORDS_3[d].plain);
              renderOralStep(false);
            });
          });

          const readyListen = oralPracticed.has(4) && oralPracticed.has(5);
          ctx.setFeedback(
            readyListen ? 'correct' : 'idle',
            readyListen
              ? 'ممتاز! الآن لنختبر سمعك وتمييزك للعددين 4 و 5.'
              : 'المس بطاقة 4 ثم بطاقة 5 وتدرّب على قراءتهما بصوت واضح.'
          );
          ctx.setPrimaryAction({
            mode: 'next',
            label: 'قرأتُهما بصوتي · انتقل للاختبار السمعي',
            disabled: false,
            onClick: () => {
              oralPracticed.add(4);
              oralPracticed.add(5);
              persist();
              roundIdx = 0;
              chosenNum = null;
              choiceStateMap = {};
              renderListenStep(true);
            }
          });
        }

        function renderListenStep(speakPrompt) {
          const round = ROUNDS[roundIdx] || ROUNDS[0];
          const allDone = listeningSolved.size >= ROUNDS.length;
          stepIdx = allDone ? 3 : 1 + roundIdx;
          ctx.setSteps(3, Math.min(3, stepIdx));
          ctx.setStageSceneKind('default');
          ctx.setPrompt('جولة الاستماع ' + (roundIdx + 1) + ': استمع إلى النملة واختر العدد الذي نطقته.', {
            speak: false
          });

          ctx.stageEl.innerHTML =
            '<div class="g1n-ant-layout">' +
            '<div class="g1n-ant-stage-row">' +
            G1N123Art.renderAntMascotSVG({ speaking: true }) +
            '<button type="button" class="g1-btn g1-btn-soft g1n-choice-wide" id="g1n3-ant-play-btn">استمع إلى العدد من النملة</button>' +
            '</div>' +
            renderNumCardsHtml3(round.order, chosenNum, choiceStateMap) +
            '</div>';

          ctx.stageEl.querySelector('#g1n3-ant-play-btn').addEventListener('click', () => {
            ctx.speakNow(NUM_WORDS_3[round.target].plain);
          });

          ctx.stageEl.querySelectorAll('[data-num-choice]').forEach((btn) => {
            btn.addEventListener('click', () => {
              chosenNum = Number(btn.getAttribute('data-num-choice'));
              choiceStateMap = {};
              ctx.playStepHop(chosenNum);
              renderListenStep(false);
              ctx.setFeedback('idle', 'اخترت ' + NUM_WORDS_3[chosenNum].plain + '. اضغط «تحقّق».');
            });
          });

          if (speakPrompt) {
            ctx.speakNow('اختر العدد ' + NUM_WORDS_3[round.target].plain);
          }

          if (allDone) {
            ctx.setFeedback('correct', 'بطل! ميّزت العددين 4 و 5 سمعًا ونطقًا.', { speak: false });
            ctx.setPrimaryAction({
              mode: 'next',
              label: 'الشاشة التالية',
              disabled: false,
              onClick: () => ctx.goNext()
            });
          } else {
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: chosenNum === null,
              onClick: evaluateRound
            });
          }
        }

        function evaluateRound() {
          const round = ROUNDS[roundIdx];
          if (chosenNum === round.target) {
            listeningSolved.add(roundIdx);
            choiceStateMap = { [chosenNum]: 'correct' };
            persist();
            ctx.playSuccess();
            if (listeningSolved.size >= ROUNDS.length) {
              ctx.markSlideCompleted({ independent: !usedHelp, assisted: usedHelp });
              renderListenStep(false);
              ctx.setFeedback('correct', 'أحسنت! قرأت وميّزت العددين 4 و 5 بنجاح.', { speak: true });
            } else {
              roundIdx = 1;
              chosenNum = null;
              choiceStateMap = {};
              roundErrors = 0;
              renderListenStep(true);
              ctx.setFeedback('correct', 'رائع! والآن استمع إلى العدد الثاني.');
            }
          } else {
            roundErrors += 1;
            choiceStateMap = { [chosenNum]: 'wrong' };
            renderListenStep(false);
            ctx.playHint();
            if (roundErrors === 1) {
              ctx.setFeedback('hint', 'استمع مرة أخرى إلى صوت النملة ثم اختر البطاقة الصحيحة.', { speak: true });
            } else {
              usedHelp = true;
              ctx.setFeedback('hint', 'تلميح: العدد المطلوب هو «' + NUM_WORDS_3[round.target].ar + '».', { speak: true });
            }
            ctx.setPrimaryAction({
              mode: 'retry',
              label: 'حاول مجددًا',
              disabled: false,
              onClick: () => {
                chosenNum = null;
                choiceStateMap = {};
                renderListenStep(true);
              }
            });
          }
        }

        if (stepIdx === 0) renderOralStep(true);
        else renderListenStep(true);

        return () => {};
      }
    };
  }

  global.G1N45Templates1 = {
    NUM_WORDS_3,
    getSvgPoint,
    createTimerBag,
    hasTracerInk,
    didTracerUseHelp,
    resolveTracerFeedback,
    handleTracerFailure,
    renderNumCardsHtml3,
    createFlowerVaseScreen,
    createLearn45Screen,
    createAntTalk3Screen
  };
})(window);
