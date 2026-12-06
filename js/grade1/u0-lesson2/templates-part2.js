/* ==========================================================================
   Lesson 2 Reusable Templates (Part 2): Screens 8-15
   - Birdhouse Independent Count + 3-Tier Writing (Screens 8-11)
   - Number Sense Quantity Creation Table 3 | 1 | 2 (Screens 12-14)
   - Home Hospitality Tray: Spoons Count, Write, Rearrange & Conservation (Screen 15)
   ========================================================================== */

(function attachG1N123TemplatesPart2(global) {
  function getPart1() {
    return global.G1N123Templates1;
  }

  /* ========================================================================
     TEMPLATE 4: Birds & Birdhouse («احمل الطيور إلى بيتها وعدّها» — Screens 8-11)
     - Step 1: Child carries/moves each bird into the birdhouse to count them.
     - Step 2: Child matches quantity to the house number card (1, 2, or 3).
     - Steps 3-5: 3 distinct writing tiers (guided -> faded -> independent) + celebration.
     ======================================================================== */
  function createBirdHouseScreen(cfg) {
    const cardOrder = cfg.cardOrder || [1, 2, 3];

    return {
      id: cfg.id,
      title: cfg.title,
      mount(ctx) {
        const P1 = getPart1();
        const wordInfo = P1.NUM_WORDS[cfg.count];
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        /* subStep: 0=move birds to house, 1=choose house num, 2..4=write 1..3, 5=celebrate */
        let movedIds = Array.isArray(savedData.movedIds) ? savedData.movedIds.slice(0, cfg.count) : [];
        let subStep = Math.max(0, Math.min(5, Number(savedData.subStep) || 0));
        if (movedIds.length < cfg.count && subStep === 1) subStep = 0;
        if (movedIds.length >= cfg.count && subStep === 0) subStep = 1;
        if (subStep >= 2) {
          movedIds = Array.from({ length: cfg.count }, (_, idx) => 'bird-' + idx);
        }
        let selectedBirdId = null;
        let chosenNum = null;
        let choiceStateMap = {};
        let houseSolved = subStep > 1;
        let wrongCount = 0;
        let usedHelp = Boolean(saved && saved.assisted);
        let tracerInst = null;
        let currentWritePassed = false;
        let activeDrag = null;
        let pulseTimers = [];
        const birdPulseBag =
          global.G1TimerBag && typeof global.G1TimerBag.create === 'function'
            ? global.G1TimerBag.create()
            : null;
        if (birdPulseBag && ctx.timers && typeof ctx.timers.addCleanup === 'function') {
          ctx.timers.addCleanup(() => birdPulseBag.clear());
        }

        function scheduleBirdPulse(fn, delay) {
          if (birdPulseBag) return birdPulseBag.setTimeout(fn, delay);
          const id = global.setTimeout(fn, delay);
          pulseTimers.push(id);
          return id;
        }

        function clearTimers() {
          if (birdPulseBag) {
            birdPulseBag.reset();
            return;
          }
          pulseTimers.forEach((t) => global.clearTimeout(t));
          pulseTimers = [];
        }

        function destroyTracer() {
          if (tracerInst && typeof tracerInst.cleanup === 'function') {
            tracerInst.cleanup();
          }
          tracerInst = null;
        }

        function persist() {
          ctx.updateSlideData({ subStep, movedIds });
        }

        function syncBirdPositions(svg) {
          const meta = global.G1N123Art.BIRD_SCENE_META;
          const outsideSlots = meta.outsideSlotsByCount[cfg.count] || meta.outsideSlotsByCount[3];
          const houseSlots = meta.houseSlotsByCount[cfg.count] || meta.houseSlotsByCount[3];

          svg.querySelectorAll('.g1n-bird-item').forEach((bEl) => {
            const bId = bEl.dataset.birdId;
            const bIdx = Number(bEl.dataset.birdIdx);
            const movedIdx = movedIds.indexOf(bId);
            const inHouse = movedIdx >= 0;
            const pos = inHouse ? houseSlots[movedIdx] || houseSlots[0] : outsideSlots[bIdx] || outsideSlots[0];
            const sc = inHouse ? meta.houseScale : meta.outsideScale;
            bEl.setAttribute('transform', 'translate(' + pos.x + ' ' + pos.y + ') scale(' + sc + ')');
            bEl.setAttribute('data-in-house', String(inHouse));
            bEl.setAttribute('data-selected', String(!inHouse && selectedBirdId === bId));
            bEl.setAttribute('tabindex', inHouse ? '-1' : '0');
            bEl.setAttribute(
              'aria-label',
              'طائر ' + (bIdx + 1) + (inHouse ? ' داخل البيت' : '، اسحبه أو المسه لنقله إلى البيت')
            );
          });

          const houseEl = svg.querySelector('#g1n-birdhouse-drop');
          if (houseEl) {
            houseEl.setAttribute('data-ready', String(Boolean(selectedBirdId && subStep === 0)));
          }
        }

        function updateMoveBadge() {
          const pill = ctx.stageEl.querySelector('#g1n-bird-status');
          if (!pill) return;
          pill.innerHTML =
            '<span>في البيت: <bdi dir="ltr">' +
            movedIds.length +
            '</bdi> من <bdi dir="ltr">' +
            cfg.count +
            '</bdi></span>';
        }

        function moveBirdToHouse(birdId, svg) {
          if (subStep !== 0 || movedIds.includes(birdId)) return;
          movedIds.push(birdId);
          selectedBirdId = null;
          const countNow = movedIds.length;
          syncBirdPositions(svg);

          const birdEl = svg.querySelector('.g1n-bird-item[data-bird-id="' + birdId + '"]');
          if (birdEl) {
            birdEl.setAttribute('data-just-landed', 'idle');
            void birdEl.getBoundingClientRect();
            birdEl.setAttribute('data-just-landed', 'play');
          }

          const houseEl = svg.querySelector('#g1n-birdhouse-drop');
          if (houseEl) {
            houseEl.setAttribute('data-hover', 'false');
            houseEl.setAttribute('data-ready', 'false');
            houseEl.setAttribute('data-welcome', 'idle');
            void houseEl.getBoundingClientRect();
            houseEl.setAttribute('data-welcome', 'play');
          }

          ctx.playStepHop(countNow);
          const countWord = P1.NUM_WORDS[countNow] ? P1.NUM_WORDS[countNow].plain : String(countNow);

          if (countNow < cfg.count) {
            persist();
            updateMoveBadge();
            ctx.setPrompt(cfg.promptMove, cfg.promptMove, {
              stepIndex: 0,
              totalSteps: 5,
              stepLabel: '1 · انقل الطيور (' + countNow + ' من ' + cfg.count + ')'
            });
            ctx.setFeedback('correct', countWord + '! احمل الطائر التالي إلى البيت.', { speak: true });
          } else {
            subStep = 1;
            persist();
            renderCountStep(false);
            ctx.setFeedback(
              'correct',
              countWord + '! دخلت جميع الطيور بيتها. اختر رقم بيتها ثم اضغط «تحقّق».',
              { speak: true }
            );
          }
        }

        function bindMoveInteractions(svg) {
          const meta = global.G1N123Art.BIRD_SCENE_META;
          const houseEl = svg.querySelector('#g1n-birdhouse-drop');

          function isNearHouse(pt) {
            if (pt.x >= 244 && pt.y >= 92 && pt.y <= 326) return true;
            return Math.hypot(pt.x - meta.dropCenterX, pt.y - meta.dropCenterY) <= meta.dropRadius;
          }

          svg.querySelectorAll('.g1n-bird-item').forEach((bEl) => {
            const birdId = bEl.dataset.birdId;

            function onSelectTap() {
              if (subStep !== 0 || movedIds.includes(birdId)) return;
              selectedBirdId = selectedBirdId === birdId ? null : birdId;
              syncBirdPositions(svg);
              if (selectedBirdId) {
                ctx.playPickup();
                ctx.setFeedback('idle', 'الآن المس بيت الطيور لتدخله، أو اسحب الطائر إلى البيت.');
              }
            }

            bEl.addEventListener('keydown', (ev) => {
              if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault();
                onSelectTap();
              }
            });

            bEl.addEventListener('pointerdown', (ev) => {
              if (subStep !== 0 || movedIds.includes(birdId)) return;
              if (ev.button !== undefined && ev.button !== 0 && ev.pointerType === 'mouse') return;
              ev.preventDefault();
              activeDrag = {
                birdId,
                pointerId: ev.pointerId,
                startClientX: ev.clientX,
                startClientY: ev.clientY,
                moved: false
              };
              try {
                bEl.setPointerCapture(ev.pointerId);
              } catch (_) {
                /* Ignore */
              }
              bEl.setAttribute('data-dragging', 'true');
            });

            bEl.addEventListener('pointermove', (ev) => {
              if (!activeDrag || activeDrag.birdId !== birdId || activeDrag.pointerId !== ev.pointerId) return;
              const dx = ev.clientX - activeDrag.startClientX;
              const dy = ev.clientY - activeDrag.startClientY;
              if (!activeDrag.moved && Math.hypot(dx, dy) > 9) {
                activeDrag.moved = true;
                selectedBirdId = birdId;
                ctx.playPickup();
              }
              if (activeDrag.moved) {
                const pt = P1.getSvgPoint(svg, ev.clientX, ev.clientY);
                bEl.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') scale(' + meta.outsideScale + ')');
                if (houseEl) {
                  houseEl.setAttribute('data-hover', String(isNearHouse(pt)));
                }
              }
            });

            function finishDrag(ev) {
              if (!activeDrag || activeDrag.birdId !== birdId || activeDrag.pointerId !== ev.pointerId) return;
              const wasMoved = activeDrag.moved;
              activeDrag = null;
              bEl.setAttribute('data-dragging', 'false');
              try {
                bEl.releasePointerCapture(ev.pointerId);
              } catch (_) {
                /* Ignore */
              }
              if (houseEl) houseEl.setAttribute('data-hover', 'false');

              if (!wasMoved) {
                onSelectTap();
                return;
              }
              const pt = P1.getSvgPoint(svg, ev.clientX, ev.clientY);
              if (isNearHouse(pt)) {
                moveBirdToHouse(birdId, svg);
              } else {
                syncBirdPositions(svg);
                ctx.setFeedback('idle', 'اسحب الطائر إلى بيته على اليمين أو المسه ثم المس البيت.');
              }
            }

            bEl.addEventListener('pointerup', finishDrag);
            bEl.addEventListener('pointercancel', finishDrag);
          });

          if (houseEl) {
            const onHouseActivate = () => {
              if (subStep !== 0) return;
              if (!selectedBirdId) {
                ctx.setFeedback('idle', 'اختر طائرًا أولًا ثم اسحبه أو المس البيت لإدخاله.');
                return;
              }
              moveBirdToHouse(selectedBirdId, svg);
            };
            houseEl.addEventListener('click', onHouseActivate);
            houseEl.addEventListener('keydown', (ev) => {
              if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault();
                onHouseActivate();
              }
            });
          }
        }

        function renderCountStep(speakPrompt) {
          destroyTracer();
          const isMoveStep = subStep === 0;
          const prompt = isMoveStep ? cfg.promptMove : cfg.promptCount;
          ctx.setPrompt(prompt, prompt, {
            stepIndex: isMoveStep ? 0 : 1,
            totalSteps: 5,
            stepLabel: isMoveStep
              ? '1 · انقل الطيور (' + movedIds.length + ' من ' + cfg.count + ')'
              : '2 · رقم البيت'
          });

          const bottomHtml = houseSolved
            ? '<div class="g1n-word-reveal">' +
              '<span class="g1n-word-num"><bdi dir="ltr">' +
              cfg.count +
              '</bdi></span>' +
              '<span class="g1n-word-ar">' +
              wordInfo.ar +
              '</span>' +
              '<button type="button" class="g1-btn g1n-tool-btn g1n-interactive" id="g1n-bird-read-btn">اسمع القراءة</button>' +
              '</div>'
            : '<div id="g1n-bird-cards">' +
              P1.renderNumCardsHtml(cardOrder, chosenNum, choiceStateMap) +
              '</div>';

          ctx.stageEl.setAttribute('data-scene-kind', 'sky');
          ctx.stageEl.innerHTML =
            (isMoveStep
              ? '<div class="g1n-status-bar is-overlay"><div class="g1n-pill" id="g1n-bird-status"></div></div>'
              : '') +
            '<div class="g1n-scene-wrap">' +
            global.G1N123Art.renderBirdsHouseScene(cfg.species, cfg.count, {
              houseLabel: houseSolved ? String(cfg.count) : '؟',
              celebrated: false,
              movedIds
            }) +
            '</div>' +
            (isMoveStep ? '' : '<div class="g1n-stage-tray">' + bottomHtml + '</div>');

          const svg = ctx.stageEl.querySelector('#g1n-birds-svg');
          if (svg) syncBirdPositions(svg);

          if (isMoveStep) {
            updateMoveBadge();
            if (svg) bindMoveInteractions(svg);
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: true,
              onClick: () => {}
            });
            if (speakPrompt) {
              ctx.speakAuto(prompt);
              ctx.setFeedback('idle', 'اسحب كل طائر إلى بيته لتعدّها، أو المسه ثم المس البيت.');
            }
            return;
          }

          if (houseSolved) {
            const rBtn = ctx.stageEl.querySelector('#g1n-bird-read-btn');
            if (rBtn) rBtn.addEventListener('click', () => ctx.speakNow(wordInfo.plain));
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'متابعة',
              disabled: false,
              onClick: () => {
                subStep = 2;
                currentWritePassed = false;
                persist();
                renderWriteStep(true);
              }
            });
          } else {
            ctx.stageEl.querySelectorAll('[data-num-choice]').forEach((btn) => {
              btn.addEventListener('click', () => {
                chosenNum = Number(btn.dataset.numChoice);
                choiceStateMap = {};
                renderCountStep(false);
                ctx.setFeedback('idle', 'اضغط «تحقّق» لفحص رقم البيت.');
              });
            });
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: chosenNum === null,
              onClick: handleCountCheck
            });
          }

          if (speakPrompt) {
            ctx.speakAuto(prompt);
            ctx.setFeedback('idle', 'عدّ الطيور داخل البيت، ثم اختر رقم بيتها واضغط «تحقّق».');
          }
        }

        function pulseBirdsGuide() {
          clearTimers();
          for (let i = 0; i < cfg.count; i += 1) {
            scheduleBirdPulse(() => {
              const svg = ctx.stageEl.querySelector('#g1n-birds-svg');
              if (!svg) return;
              const el = svg.querySelector('.g1n-bird-item[data-bird-idx="' + i + '"]');
              if (el) {
                el.setAttribute('data-pulse', 'true');
                ctx.playStepHop(i + 1);
                scheduleBirdPulse(() => el.setAttribute('data-pulse', 'false'), 560);
              }
            }, i * 660);
          }
        }

        function handleCountCheck() {
          if (chosenNum === null) return;
          if (chosenNum === cfg.count) {
            houseSolved = true;
            ctx.playSuccess();
            renderCountStep(false);
            ctx.setFeedback(
              'correct',
              'أحسنت! عدد الطيور ' + cfg.count + ' (' + wordInfo.ar + '). الآن سنتدرّب على كتابته 3 مرات.',
              { speak: true }
            );
          } else {
            wrongCount += 1;
            choiceStateMap = { [chosenNum]: 'wrong' };
            renderCountStep(false);
            ctx.playHint();
            if (wrongCount === 1) {
              ctx.setFeedback('hint', 'عدّ الطيور داخل البيت واحدًا تلو الآخر مرة أخرى.', { speak: true });
            } else {
              usedHelp = true;
              ctx.setFeedback('hint', 'شاهد كل طائر يلمع وعدّه معي، ثم اختر رقم البيت.', { speak: true });
              pulseBirdsGuide();
            }
            ctx.setPrimaryAction({
              mode: 'retry',
              label: 'حاول مجددًا',
              disabled: false,
              onClick: () => {
                chosenNum = null;
                choiceStateMap = {};
                renderCountStep(false);
                ctx.setFeedback('idle', 'اختر رقم البيت ثم اضغط «تحقّق».');
              }
            });
          }
        }

        function renderWriteStep(speakPrompt) {
          destroyTracer();
          ctx.stageEl.setAttribute('data-scene-kind', 'default');
          const attemptNum = subStep - 1; // 1, 2, or 3
          const tier = attemptNum === 1 ? 'guided' : attemptNum === 2 ? 'faded' : 'independent';
          const tierLabel =
            attemptNum === 1
              ? 'الكتابة 1 من 3 · تتبّع موجّه'
              : attemptNum === 2
                ? 'الكتابة 2 من 3 · دليل خفيف'
                : 'الكتابة 3 من 3 · كتابة مستقلة';
          const prompt =
            attemptNum === 3
              ? 'اكتب العدد ' + cfg.count + ' بنفسك بين السطور.'
              : 'اكتب العدد ' + cfg.count + ' (المحاولة ' + attemptNum + ' من 3).';

          ctx.setPrompt(prompt, prompt, {
            stepIndex: subStep,
            totalSteps: 5,
            stepLabel: tierLabel
          });

          ctx.stageEl.innerHTML =
            '<div class="g1n-status-bar">' +
            '<span class="g1n-pill">التدريب <bdi dir="ltr">' +
            attemptNum +
            ' / 3</bdi> · العدد <bdi dir="ltr">' +
            cfg.count +
            '</bdi> (' +
            wordInfo.ar +
            ')</span>' +
            '</div>' +
            '<div class="g1n-stage-body" id="g1n-bird-tracer-slot"></div>';

          const slot = ctx.stageEl.querySelector('#g1n-bird-tracer-slot');
          tracerInst = (global.G1DigitTracer || global.G1N123Tracer).mount(slot, {
            digit: cfg.count,
            tier,
            onStrokeChange(info) {
              if (currentWritePassed) return;
              ctx.setPrimaryAction({
                mode: 'check',
                label: 'تحقّق',
                disabled: !info.hasInk,
                onClick: handleWriteCheck
              });
            }
          });

          ctx.setPrimaryAction({
            mode: 'check',
            label: 'تحقّق',
            disabled: true,
            onClick: handleWriteCheck
          });

          if (speakPrompt) {
            ctx.speakAuto(prompt);
            ctx.setFeedback(
              'idle',
              attemptNum === 3
                ? 'اكتب العدد بنفسك، ويمكنك الضغط على «إظهار الدليل» إن احتجت مساعدة.'
                : 'مرّر قلمك على المسار ثم اضغط «تحقّق».'
            );
          }
        }

        function handleWriteCheck() {
          if (!tracerInst || currentWritePassed) return;
          const res = tracerInst.evaluate();
          if (res.ok) {
            currentWritePassed = true;
            if (res.usedHelp) usedHelp = true;
            ctx.playSuccess();
            ctx.setFeedback('correct', res.message, { speak: true });
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'متابعة',
              disabled: false,
              onClick: () => {
                currentWritePassed = false;
                if (subStep < 4) {
                  subStep += 1;
                  persist();
                  renderWriteStep(true);
                } else {
                  subStep = 5;
                  persist();
                  renderCelebration();
                }
              }
            });
          } else {
            ctx.playHint();
            ctx.setFeedback('hint', res.message, { speak: true });
            ctx.setPrimaryAction({
              mode: 'retry',
              label: 'حاول مجددًا',
              disabled: false,
              onClick: () => {
                tracerInst.clear();
                if (subStep < 4) tracerInst.playDemo();
                ctx.setFeedback('idle', 'أعد الكتابة بوضوح ثم اضغط «تحقّق».');
                ctx.setPrimaryAction({
                  mode: 'check',
                  label: 'تحقّق',
                  disabled: true,
                  onClick: handleWriteCheck
                });
              }
            });
          }
        }

        function renderCelebration() {
          destroyTracer();
          const prompt = 'وصلت الطيور إلى بيتها رقم ' + cfg.count + '!';
          ctx.setPrompt(prompt, prompt, {
            stepIndex: 4,
            totalSteps: 5,
            stepLabel: 'اكتمل التدريب'
          });
          ctx.stageEl.setAttribute('data-scene-kind', 'sky');
          ctx.stageEl.innerHTML =
            '<div class="g1n-scene-wrap">' +
            global.G1N123Art.renderBirdsHouseScene(cfg.species, cfg.count, {
              houseLabel: String(cfg.count),
              celebrated: true
            }) +
            '</div>' +
            '<div class="g1n-stage-tray">' +
            '<div class="g1n-word-reveal">' +
            '<span class="g1n-word-num"><bdi dir="ltr">' +
            cfg.count +
            '</bdi></span>' +
            '<span class="g1n-word-ar">' +
            wordInfo.ar +
            '</span>' +
            '<span class="g1n-step-label">أكملت نقل الطيور و3 محاولات للكتابة</span>' +
            '</div>' +
            '</div>';

          ctx.playFanfare();
          ctx.setFeedback(
            'correct',
            'رائع! نقلت الطيور إلى بيتها وأنهيت تدريب كتابة العدد ' + cfg.count + '.',
            { speak: true }
          );
          ctx.markSlideCompleted({
            independent: !usedHelp,
            assisted: usedHelp,
            extra: {
              writingPracticeCompleted: true,
              writingEvaluationNote: 'independent_step_visual_comparison'
            }
          });
          ctx.setPrimaryAction({
            mode: 'continue',
            label: 'متابعة',
            disabled: false,
            onClick: () => ctx.goNext()
          });
        }

        if (subStep <= 1) renderCountStep(true);
        else if (subStep <= 4) renderWriteStep(true);
        else renderCelebration();

        return () => {
          if (birdPulseBag) birdPulseBag.clear();
          else clearTimers();
          destroyTracer();
        };
      }
    };
  }

  /* ========================================================================
     TEMPLATE 5: Interactive Basket & Number Sense Table 3 | 1 | 2 (Screens 12-14)
     - Carry/drag objects (apple, star, flower) from upper shelf into woven basket
       with parabolic launch, gravity, bowl wall bounce, item collisions, and spring tilt!
     - Preserves tap-to-select -> tap basket, keyboard access, and quick undo/clear.
     - No preset slots equal to target (5 items on shelf); allows up to 5 in basket.
     - Screen 14 reveals the full completed 3-column table with child's own items!
     ======================================================================== */
  const TABLE_COLUMNS = [
    { num: 3, posLabel: 'العمود الأيمن' },
    { num: 1, posLabel: 'العمود الأوسط' },
    { num: 2, posLabel: 'العمود الأيسر' }
  ];
  const STAMP_TOOLS = [
    { key: 'flower', label: 'زهرة' },
    { key: 'star', label: 'نجمة' },
    { key: 'apple', label: 'تفاحة' }
  ];
  const MAX_STAMPS = 5;
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function createNumberSenseScreen(cfg) {
    return {
      id: cfg.id,
      title: cfg.title,
      mount(ctx) {
        const P1 = getPart1();
        const wordInfo = P1.NUM_WORDS[cfg.target];
        const saved = ctx.getSlideRecord();
        const tableStore = ctx.getTableColumns();
        let activeStamp = 'flower';
        let items = Array.isArray(tableStore[cfg.target])
          ? tableStore[cfg.target].slice(0, MAX_STAMPS).map((it, idx) => ({
              kind: it && it.kind ? it.kind : 'flower',
              slotIdx: typeof (it && it.slotIdx) === 'number' ? it.slotIdx : idx
            }))
          : [];
        if (items.length > 0 && items[items.length - 1].kind) {
          activeStamp = items[items.length - 1].kind;
        }
        let wrongCount = 0;
        let usedHelp = Boolean(saved && saved.assisted);
        let solved = Boolean(
          saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted') && items.length === cfg.target
        );
        let showFullTable = Boolean(cfg.showCompletedTableAfter && solved);
        let selectedTraySlot = null;
        let activeDrag = null;
        let physicsInst = null;
        let pulseTimers = [];
        const nsPulseBag =
          global.G1TimerBag && typeof global.G1TimerBag.create === 'function'
            ? global.G1TimerBag.create()
            : null;
        if (nsPulseBag && ctx.timers && typeof ctx.timers.addCleanup === 'function') {
          ctx.timers.addCleanup(() => nsPulseBag.clear());
        }

        function scheduleNsTimer(fn, delay) {
          if (nsPulseBag) return nsPulseBag.setTimeout(fn, delay);
          const id = global.setTimeout(fn, delay);
          pulseTimers.push(id);
          return id;
        }

        function clearTimers() {
          if (nsPulseBag) {
            nsPulseBag.reset();
            return;
          }
          pulseTimers.forEach((t) => global.clearTimeout(t));
          pulseTimers = [];
        }

        function destroyPhysics() {
          if (physicsInst && typeof physicsInst.cleanup === 'function') {
            physicsInst.cleanup();
          }
          physicsInst = null;
        }

        function saveColItems() {
          ctx.setTableColumn(
            cfg.target,
            items.map((it) => ({ kind: it.kind, slotIdx: it.slotIdx }))
          );
        }

        function getNextFreeSlot() {
          const used = new Set(items.map((it) => it.slotIdx));
          for (let i = 0; i < MAX_STAMPS; i += 1) {
            if (!used.has(i)) return i;
          }
          return -1;
        }

        function renderMiniHeader() {
          const allCols = ctx.getTableColumns();
          return (
            '<div class="g1n-ns-mini-table" aria-label="أعمدة جدول الكتاب: 3 في اليمين، 1 في الوسط، 2 في اليسار">' +
            TABLE_COLUMNS.map((c) => {
              const isAct = c.num === cfg.target;
              const colSaved = Array.isArray(allCols[c.num]) && allCols[c.num].length === c.num;
              const liveCount = isAct ? items.length : colSaved ? c.num : 0;
              const cls = isAct ? ' is-active' : colSaved ? ' is-done' : '';
              return (
                '<div class="g1n-ns-mini-col' +
                cls +
                '">' +
                '<bdi dir="ltr">' +
                c.num +
                '</bdi>' +
                (isAct
                  ? '<span class="g1n-ns-mini-sub"> · السلة (<span class="g1n-ns-live-count" dir="ltr">' +
                    liveCount +
                    '</span>)</span>'
                  : colSaved
                  ? '<span class="g1n-ns-mini-sub" aria-label="مكتمل"> · تم</span>'
                  : '') +
                '</div>'
              );
            }).join('') +
            '</div>'
          );
        }

        function updateHeaderLiveCount() {
          const activeSub = ctx.stageEl.querySelector('.g1n-ns-mini-col.is-active .g1n-ns-live-count');
          if (activeSub) activeSub.textContent = String(items.length);
        }

        function createSvgItemNode(kind, extraClass) {
          const g = document.createElementNS(SVG_NS, 'g');
          if (extraClass) g.setAttribute('class', extraClass);
          const tmp = document.createElementNS(SVG_NS, 'svg');
          tmp.innerHTML =
            '<circle class="g1n-hit-ring" cx="0" cy="0" r="24" fill="transparent" stroke="transparent" stroke-width="2" opacity="0"/>' +
            global.G1N123Art.renderItemArtworkInner(kind);
          while (tmp.firstChild) g.appendChild(tmp.firstChild);
          return g;
        }

        function attachBasketPhysics(svg, currentItems) {
          const Art = global.G1N123Art;
          const meta = Art.BASKET_SCENE_META;
          const itemsLayer = svg.querySelector('#g1n-basket-items-layer');
          const splashLayer = svg.querySelector('#g1n-basket-splash-layer');
          const springEl = svg.querySelector('#g1n-basket-spring');
          const reducedMotion = Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);

          let bodies = [];
          let bsY = 0;
          let bsVy = 0;
          let bsTilt = 0;
          let bsTiltV = 0;
          let rafId = 0;
          let activeFrames = 0;
          let lastTs = 0;

          function spawnSplash(x, y) {
            if (!splashLayer || reducedMotion) return;
            const ring = document.createElementNS(SVG_NS, 'circle');
            ring.setAttribute('cx', x.toFixed(1));
            ring.setAttribute('cy', y.toFixed(1));
            ring.setAttribute('r', '10');
            ring.setAttribute('fill', 'none');
            ring.setAttribute('stroke', 'var(--g1n-spark-gold)');
            ring.setAttribute('stroke-width', '3');
            ring.setAttribute('class', 'g1n-pierce-burst');
            splashLayer.appendChild(ring);
            scheduleNsTimer(() => {
              if (ring.parentNode) ring.parentNode.removeChild(ring);
            }, 460);
          }

          function pickPocketX(countNow) {
            const presets = [230, 184, 276, 146, 314];
            let bestX = presets[countNow % presets.length];
            let bestDist = -1;
            for (const cand of presets) {
              let minD = 999;
              for (const b of bodies) {
                minD = Math.min(minD, Math.abs(b.x - cand));
              }
              if (minD > bestDist) {
                bestDist = minD;
                bestX = cand;
              }
            }
            return bestX;
          }

          function addBodyDOM(body) {
            const g = createSvgItemNode(body.kind, 'g1n-basket-item g1n-svg-hit g1n-interactive');
            g.setAttribute('data-basket-item', 'true');
            g.setAttribute('data-slot-idx', String(body.slotIdx));
            g.setAttribute('tabindex', solved ? '-1' : '0');
            g.setAttribute('role', 'button');
            g.setAttribute('aria-label', 'غرض داخل السلة، المسه لإخراجه');
            if (itemsLayer) itemsLayer.appendChild(g);
            body.el = g;
          }

          function syncDOM() {
            if (springEl) {
              springEl.setAttribute(
                'transform',
                'translate(' +
                  meta.basketX +
                  ' ' +
                  meta.basketPivotY +
                  ') translate(0 ' +
                  bsY.toFixed(2) +
                  ') rotate(' +
                  bsTilt.toFixed(2) +
                  ') translate(' +
                  -meta.basketX +
                  ' ' +
                  -meta.basketPivotY +
                  ')'
              );
            }
            for (const b of bodies) {
              if (!b.el) continue;
              const sc = b.scale || meta.basketScale;
              b.el.setAttribute(
                'transform',
                'translate(' +
                  b.x.toFixed(2) +
                  ' ' +
                  b.y.toFixed(2) +
                  ') rotate(' +
                  b.angle.toFixed(1) +
                  ') scale(' +
                  sc.toFixed(3) +
                  ')'
              );
            }
          }

          function stepPhysics(dtMs) {
            const step = Math.min(1.8, Math.max(0.5, (dtMs || 16.67) / 16.67));

            /* Basket spring cradle */
            bsVy += -0.19 * bsY * step;
            bsVy *= Math.pow(0.79, step);
            bsY = Math.max(-12, Math.min(16, bsY + bsVy * step));

            bsTiltV += -0.16 * bsTilt * step;
            bsTiltV *= Math.pow(0.81, step);
            bsTilt = Math.max(-10, Math.min(10, bsTilt + bsTiltV * step));

            /* Individual falling / rolling bodies inside basket */
            for (const b of bodies) {
              b.vy += 0.66 * step;
              b.vx *= Math.pow(0.985, step);
              b.x += b.vx * step;
              b.y += b.vy * step;
              b.angle += b.omega * step;
              b.scale += (meta.basketScale - b.scale) * 0.22 * step;

              if (b.y > meta.mouthY - 22) {
                if (b.x < meta.leftWall) {
                  b.x = meta.leftWall;
                  b.vx = Math.abs(b.vx) * 0.45 + 0.5;
                  b.omega += 2.2;
                } else if (b.x > meta.rightWall) {
                  b.x = meta.rightWall;
                  b.vx = -Math.abs(b.vx) * 0.45 - 0.5;
                  b.omega -= 2.2;
                }
              }

              const floorY = meta.bowlFloorY(b.x);
              if (b.y >= floorY) {
                const impact = b.vy;
                b.y = floorY;
                if (impact > 1.35) {
                  b.vy = -impact * 0.34;
                  bsVy += Math.min(4.6, impact * 0.42);
                  bsTiltV += ((b.x - meta.basketX) / 106) * Math.min(3.4, impact * 0.36);
                  if (!b.hitBounced) {
                    b.hitBounced = true;
                    spawnSplash(b.x, floorY + 8);
                    ctx.playSoftDrop();
                  }
                } else {
                  b.vy = 0;
                }
                b.vx -= ((b.x - meta.basketX) / 106) * 0.08 * step;
                b.vx *= Math.pow(0.84, step);
                b.omega = b.omega * 0.72 + b.vx * 2.1;
                b.angle *= Math.pow(0.86, step);
              } else {
                b.omega *= Math.pow(0.95, step);
              }
            }

            /* Elastic horizontal collisions so items nest side-by-side clearly visible */
            const minSep = 44;
            for (let iter = 0; iter < 3; iter += 1) {
              for (let i = 0; i < bodies.length; i += 1) {
                for (let j = i + 1; j < bodies.length; j += 1) {
                  const a = bodies[i];
                  const b = bodies[j];
                  if (a.y < 140 || b.y < 140) continue;
                  const dx = b.x - a.x;
                  const dy = b.y - a.y;
                  const dist = Math.hypot(dx, dy) || 0.01;
                  if (dist < minSep) {
                    const overlap = (minSep - dist) * 0.52;
                    const nx = dx / dist;
                    const ny = dy / dist;
                    a.x = Math.max(meta.leftWall, Math.min(meta.rightWall, a.x - nx * overlap));
                    b.x = Math.max(meta.leftWall, Math.min(meta.rightWall, b.x + nx * overlap));
                    a.y = Math.min(meta.bowlFloorY(a.x), a.y - Math.abs(ny) * overlap * 0.35);
                    b.y = Math.min(meta.bowlFloorY(b.x), b.y - Math.abs(ny) * overlap * 0.35);
                    const rvx = b.vx - a.vx;
                    const rvy = b.vy - a.vy;
                    const sepVel = rvx * nx + rvy * ny;
                    if (sepVel < 0) {
                      const imp = -sepVel * 0.5;
                      a.vx -= nx * imp;
                      b.vx += nx * imp;
                      a.vy -= ny * imp * 0.6;
                      b.vy += ny * imp * 0.6;
                      a.omega -= nx * 1.3;
                      b.omega += nx * 1.3;
                    }
                  }
                }
              }
            }
          }

          function tick(ts) {
            if (!svg.isConnected) {
              rafId = 0;
              return;
            }
            const dt = lastTs ? ts - lastTs : 16.67;
            lastTs = ts;
            stepPhysics(dt);
            syncDOM();
            activeFrames -= 1;
            if (activeFrames > 0) {
              rafId = global.requestAnimationFrame(tick);
            } else {
              rafId = 0;
              lastTs = 0;
            }
          }

          function wake(frames) {
            if (reducedMotion) {
              for (const b of bodies) {
                b.x = Math.max(meta.leftWall, Math.min(meta.rightWall, b.x));
                b.y = meta.bowlFloorY(b.x);
                b.vx = 0;
                b.vy = 0;
                b.angle = 0;
                b.scale = meta.basketScale;
              }
              bsY = 0;
              bsTilt = 0;
              syncDOM();
              return;
            }
            activeFrames = Math.max(activeFrames, frames || 110);
            if (!rafId) {
              lastTs = 0;
              rafId = global.requestAnimationFrame(tick);
            }
          }

          /* Hydrate any previously saved items cleanly into settled basket pockets */
          currentItems.forEach((it, i) => {
            const targetX = 230 + (i - (currentItems.length - 1) / 2) * 44;
            const body = {
              kind: it.kind,
              slotIdx: it.slotIdx,
              x: Math.max(meta.leftWall, Math.min(meta.rightWall, targetX)),
              y: meta.bowlFloorY(targetX),
              vx: 0,
              vy: 0,
              angle: 0,
              omega: 0,
              scale: meta.basketScale,
              hitBounced: true,
              el: null
            };
            addBodyDOM(body);
            bodies.push(body);
          });
          syncDOM();

          return {
            dropItem(kind, slotIdx, optsDrop) {
              const targetX = pickPocketX(bodies.length);
              const fromPt = optsDrop && optsDrop.fromPt ? optsDrop.fromPt : null;
              const startX = fromPt ? fromPt.x : meta.traySlots[slotIdx] || meta.basketX;
              const startY = fromPt ? fromPt.y : meta.trayY;
              let vx = 0;
              let vy = 0;
              const scale = meta.trayScale;

              if (fromPt && optsDrop.fromDrag) {
                vx = Math.max(-8, Math.min(8, (optsDrop.vx || 0) * 0.45));
                vy = Math.max(-3, Math.min(8, (optsDrop.vy || 1.5) * 0.4));
                if (Math.abs(startX - meta.basketX) > 106) {
                  vx += (targetX - startX) * 0.08;
                }
              } else {
                /* Parabolic toss arc from top shelf down into basket mouth */
                vx = (targetX - startX) / 24;
                vy = -5.8;
              }

              const clampedX = fromPt
                ? Math.max(meta.leftWall - 12, Math.min(meta.rightWall + 12, startX))
                : startX;
              const body = {
                kind,
                slotIdx,
                x: clampedX,
                y: startY,
                vx,
                vy,
                angle: vx * 2.2,
                omega: vx * 0.9,
                scale,
                hitBounced: false,
                el: null
              };
              addBodyDOM(body);
              bodies.push(body);
              if (reducedMotion) {
                body.x = targetX;
                body.y = meta.bowlFloorY(targetX);
                ctx.playSoftDrop();
              }
              wake(135);
            },
            removeBySlot(slotIdx) {
              const idx = bodies.findIndex((b) => b.slotIdx === slotIdx);
              if (idx < 0) return;
              const [rem] = bodies.splice(idx, 1);
              if (rem && rem.el && rem.el.parentNode) rem.el.parentNode.removeChild(rem.el);
              bsVy -= 2.4;
              for (const b of bodies) {
                b.vy -= 3.2;
              }
              wake(90);
            },
            clearAll() {
              bodies.forEach((b) => {
                if (b.el && b.el.parentNode) b.el.parentNode.removeChild(b.el);
              });
              bodies = [];
              bsVy -= 2;
              wake(60);
            },
            jostle(dir) {
              bsVy += 3.2;
              bsTiltV += (dir || 1) * 3.8;
              for (const b of bodies) {
                b.vy -= 4.8 + Math.random() * 1.4;
                b.vx += ((dir || 1) * 1.4 + (Math.random() - 0.5) * 2.2);
                b.omega += (Math.random() - 0.5) * 4;
              }
              wake(100);
            },
            pulseBody(idx) {
              const b = bodies[idx];
              if (!b || !b.el) return;
              b.el.setAttribute('data-pulse', 'true');
              if (!reducedMotion) {
                b.vy -= 6.2;
                bsVy += 1.4;
                wake(75);
              }
              const off = global.setTimeout(() => {
                if (b.el) b.el.setAttribute('data-pulse', 'false');
              }, 520);
              pulseTimers.push(off);
            },
            celebrate() {
              bsVy += 3.6;
              for (const b of bodies) {
                if (b.el) b.el.setAttribute('tabindex', '-1');
                if (!reducedMotion) b.vy -= 7.4;
              }
              const badge = svg.querySelector('#g1n-basket-badge-text');
              if (badge && badge.previousElementSibling) {
                badge.previousElementSibling.setAttribute('fill', 'var(--g1-success-bg)');
                badge.previousElementSibling.setAttribute('stroke', 'var(--g1-primary)');
              }
              wake(120);
            },
            getBodyCount() {
              return bodies.length;
            },
            cleanup() {
              if (rafId) global.cancelAnimationFrame(rafId);
              rafId = 0;
            }
          };
        }

        function syncTrayAndTools(svg) {
          const usedSet = new Set(items.map((it) => it.slotIdx));
          const slots = global.G1N123Art.BASKET_SCENE_META.traySlots;

          if (svg) {
            svg.querySelectorAll('.g1n-tray-item').forEach((trEl) => {
              const sIdx = Number(trEl.dataset.traySlot);
              const isUsed = usedSet.has(sIdx);
              const isSel = !isUsed && selectedTraySlot === sIdx;
              trEl.setAttribute('data-used', String(isUsed));
              trEl.setAttribute('data-selected', String(isSel));
              trEl.setAttribute('tabindex', isUsed || solved ? '-1' : '0');
              trEl.setAttribute(
                'aria-label',
                'غرض ' + (sIdx + 1) + (isUsed ? ' داخل السلة' : '، اسحبه إلى السلة أو المسه')
              );
              if (!isUsed) {
                /* Keep unused shelf art synced to selected stamp tool */
                const artEl = trEl.querySelector('.g1n-tray-art');
                if (artEl) {
                  artEl.innerHTML =
                    '<ellipse class="g1n-tray-shadow" cx="0" cy="18" rx="14" ry="3.2" fill="var(--g1n-shadow-bf)"/>' +
                    global.G1N123Art.renderItemArtworkInner(activeStamp);
                }
              }
              trEl.setAttribute(
                'transform',
                'translate(' +
                  slots[sIdx] +
                  ' ' +
                  global.G1N123Art.BASKET_SCENE_META.trayY +
                  ') scale(' +
                  (isSel ? 1.28 : global.G1N123Art.BASKET_SCENE_META.trayScale) +
                  ')'
              );
            });

            const basketDrop = svg.querySelector('#g1n-basket-drop');
            if (basketDrop) {
              basketDrop.setAttribute('data-ready', String(Boolean(selectedTraySlot !== null && !solved)));
            }
          }

          updateHeaderLiveCount();

          const addBtn = ctx.stageEl.querySelector('#g1n-ns-add');
          const undoBtn = ctx.stageEl.querySelector('#g1n-ns-undo');
          const clearBtn = ctx.stageEl.querySelector('#g1n-ns-clear');
          if (addBtn) addBtn.disabled = solved || items.length >= MAX_STAMPS;
          if (undoBtn) undoBtn.disabled = solved || items.length === 0;
          if (clearBtn) clearBtn.disabled = solved || items.length === 0;

          if (!solved) {
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: items.length === 0,
              onClick: handleCheck
            });
          }
        }

        function addFromSlot(slotIdx, svg, dropOpts) {
          if (solved) return;
          if (items.length >= MAX_STAMPS) {
            ctx.playHint();
            ctx.setFeedback('hint', 'السلة ممتلئة. المس غرضًا داخل السلة أو اضغط «تراجع».');
            return;
          }
          const usedSet = new Set(items.map((it) => it.slotIdx));
          let useSlot = slotIdx;
          if (typeof useSlot !== 'number' || useSlot < 0 || usedSet.has(useSlot)) {
            useSlot = getNextFreeSlot();
          }
          if (useSlot < 0) return;

          const itemKind = activeStamp;
          items.push({ kind: itemKind, slotIdx: useSlot });
          selectedTraySlot = null;
          saveColItems();
          ctx.playPickup();
          if (physicsInst) {
            physicsInst.dropItem(itemKind, useSlot, dropOpts || {});
          }
          syncTrayAndTools(svg);
          ctx.setFeedback('idle', 'وضعت غرضًا في السلة (' + items.length + '). عند الانتهاء اضغط «تحقّق».');
        }

        function removeBySlotIdx(slotIdx, svg) {
          if (solved) return;
          const idx = items.findIndex((it) => it.slotIdx === slotIdx);
          if (idx < 0) return;
          items.splice(idx, 1);
          selectedTraySlot = null;
          saveColItems();
          ctx.playSoftDrop();
          if (physicsInst) physicsInst.removeBySlot(slotIdx);
          syncTrayAndTools(svg);
          ctx.setFeedback('idle', items.length ? 'أزلت غرضًا من السلة (' + items.length + ').' : 'السلة فارغة الآن.');
        }

        function bindBasketScene(svg) {
          const meta = global.G1N123Art.BASKET_SCENE_META;
          const basketDrop = svg.querySelector('#g1n-basket-drop');
          const dragLayer = svg.querySelector('#g1n-basket-drag-layer');
          let jostleDir = 1;

          function isNearBasket(pt) {
            return (
              pt.x >= meta.dropRect.minX &&
              pt.x <= meta.dropRect.maxX &&
              pt.y >= meta.dropRect.minY &&
              pt.y <= meta.dropRect.maxY
            );
          }

          /* Drag OR Tap-to-Select shelf items */
          svg.querySelectorAll('.g1n-tray-item').forEach((trEl) => {
            const slotIdx = Number(trEl.dataset.traySlot);
            let proxyEl = null;

            function clearProxy() {
              if (proxyEl && proxyEl.parentNode) proxyEl.parentNode.removeChild(proxyEl);
              proxyEl = null;
            }

            function onTapSelect() {
              if (solved || items.some((it) => it.slotIdx === slotIdx)) return;
              selectedTraySlot = selectedTraySlot === slotIdx ? null : slotIdx;
              syncTrayAndTools(svg);
              if (selectedTraySlot !== null) {
                ctx.playPickup();
                ctx.setFeedback('idle', 'الآن المس السلة بالأسفل لرمي الغرض فيها، أو اسحبه مباشرة.');
              }
            }

            trEl.addEventListener('keydown', (ev) => {
              if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault();
                if (solved || items.some((it) => it.slotIdx === slotIdx)) return;
                addFromSlot(slotIdx, svg, { fromDrag: false });
              }
            });

            trEl.addEventListener('pointerdown', (ev) => {
              if (solved || items.some((it) => it.slotIdx === slotIdx)) return;
              if (ev.button !== undefined && ev.button !== 0 && ev.pointerType === 'mouse') return;
              ev.preventDefault();
              const pt = P1.getSvgPoint(svg, ev.clientX, ev.clientY);
              activeDrag = {
                slotIdx,
                pointerId: ev.pointerId,
                startClientX: ev.clientX,
                startClientY: ev.clientY,
                lastX: pt.x,
                lastY: pt.y,
                vx: 0,
                vy: 0,
                moved: false
              };
              try {
                trEl.setPointerCapture(ev.pointerId);
              } catch (_) {
                /* Ignore */
              }
            });

            trEl.addEventListener('pointermove', (ev) => {
              if (!activeDrag || activeDrag.slotIdx !== slotIdx || activeDrag.pointerId !== ev.pointerId) return;
              const dx = ev.clientX - activeDrag.startClientX;
              const dy = ev.clientY - activeDrag.startClientY;
              const pt = P1.getSvgPoint(svg, ev.clientX, ev.clientY);

              if (!activeDrag.moved && Math.hypot(dx, dy) > 8) {
                activeDrag.moved = true;
                selectedTraySlot = slotIdx;
                trEl.setAttribute('data-dragging', 'true');
                ctx.playPickup();
                if (dragLayer) {
                  proxyEl = createSvgItemNode(activeStamp, 'g1n-drag-proxy');
                  dragLayer.appendChild(proxyEl);
                }
              }
              if (activeDrag.moved) {
                activeDrag.vx = Math.max(-16, Math.min(16, pt.x - activeDrag.lastX));
                activeDrag.vy = Math.max(-16, Math.min(16, pt.y - activeDrag.lastY));
                activeDrag.lastX = pt.x;
                activeDrag.lastY = pt.y;
                if (proxyEl) {
                  const tilt = Math.max(-18, Math.min(18, activeDrag.vx * 1.4));
                  proxyEl.setAttribute(
                    'transform',
                    'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') scale(1.26) rotate(' + tilt.toFixed(1) + ')'
                  );
                }
                if (basketDrop) {
                  basketDrop.setAttribute('data-hover', String(isNearBasket(pt)));
                }
              }
            });

            function finishDrag(ev) {
              if (!activeDrag || activeDrag.slotIdx !== slotIdx || activeDrag.pointerId !== ev.pointerId) return;
              const dragInfo = activeDrag;
              activeDrag = null;
              trEl.setAttribute('data-dragging', 'false');
              clearProxy();
              try {
                trEl.releasePointerCapture(ev.pointerId);
              } catch (_) {
                /* Ignore */
              }
              if (basketDrop) basketDrop.setAttribute('data-hover', 'false');

              if (!dragInfo.moved) {
                onTapSelect();
                return;
              }
              const pt = P1.getSvgPoint(svg, ev.clientX, ev.clientY);
              if (isNearBasket(pt)) {
                addFromSlot(slotIdx, svg, {
                  fromDrag: true,
                  fromPt: pt,
                  vx: dragInfo.vx,
                  vy: dragInfo.vy
                });
              } else {
                selectedTraySlot = null;
                syncTrayAndTools(svg);
                ctx.setFeedback('idle', 'اسحب الغرض إلى السلة بالأسفل أو المسه ثم المس السلة.');
              }
            }

            trEl.addEventListener('pointerup', finishDrag);
            trEl.addEventListener('pointercancel', finishDrag);
          });

          /* Tap an item inside basket to pop it out OR tap basket to drop selected / jostle */
          if (basketDrop) {
            const onBasketActivate = (ev) => {
              const itemEl = ev.target && ev.target.closest ? ev.target.closest('[data-basket-item]') : null;
              if (itemEl) {
                if (solved) return;
                const sIdx = Number(itemEl.getAttribute('data-slot-idx'));
                removeBySlotIdx(sIdx, svg);
                return;
              }
              if (selectedTraySlot !== null && !solved) {
                addFromSlot(selectedTraySlot, svg, { fromDrag: false });
                return;
              }
              if (items.length > 0 && physicsInst) {
                jostleDir = -jostleDir;
                physicsInst.jostle(jostleDir);
                ctx.playPickup();
              } else if (!solved) {
                ctx.setFeedback('idle', 'اسحب غرضًا من الأعلى إلى السلة أو المسه أولًا.');
              }
            };
            basketDrop.addEventListener('click', onBasketActivate);
            basketDrop.addEventListener('keydown', (ev) => {
              if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault();
                onBasketActivate(ev);
              }
            });
          }
        }

        function renderWorkView(speakPrompt) {
          destroyPhysics();
          const prompt =
            cfg.target === 1
              ? 'احمل شيئًا واحدًا وضعه في سلة العدد 1.'
              : 'احمل ' + cfg.quantityPhrase + ' وضعها في سلة العدد ' + cfg.target + '.';
          const spoken =
            cfg.target === 1
              ? 'احمل شيئًا واحدًا وضعه في سلة العدد واحد.'
              : 'احمل ' + cfg.quantityPhrase + ' وضعها في سلة العدد ' + wordInfo.ar + '.';

          ctx.setPrompt(prompt, spoken, {
            stepIndex: cfg.colIndex,
            totalSteps: 3,
            stepLabel: cfg.posLabel + ' · السلة ' + cfg.target
          });

          const toolsHtml = STAMP_TOOLS.map((t) => {
            const sel = activeStamp === t.key;
            return (
              '<button type="button" class="g1-btn g1n-stamp-btn g1n-interactive" data-stamp-tool="' +
              t.key +
              '" aria-pressed="' +
              String(sel) +
              '" data-selected="' +
              String(sel) +
              '">' +
              global.G1N123Art.renderStampSVG(t.key, 24) +
              '<span>' +
              t.label +
              '</span></button>'
            );
          }).join('');

          const usedSlots = items.map((it) => it.slotIdx);

          ctx.stageEl.innerHTML =
            '<div class="g1n-ns-wrap">' +
            renderMiniHeader() +
            '<div class="g1n-stamp-bar" role="group" aria-label="اختر نوع الأغراض">' +
            toolsHtml +
            '</div>' +
            '<div class="g1n-basket-scene-box">' +
            global.G1N123Art.renderNumberBasketScene({
              target: cfg.target,
              activeStamp,
              usedSlots,
              solved
            }) +
            '</div>' +
            '<div class="g1n-tracer-tools">' +
            '<button type="button" class="g1-btn g1n-tool-btn g1n-interactive" id="g1n-ns-add">إسقاط في السلة</button>' +
            '<button type="button" class="g1-btn g1n-tool-btn g1n-interactive" id="g1n-ns-undo"' +
            (items.length === 0 || solved ? ' disabled' : '') +
            '>تراجع</button>' +
            '<button type="button" class="g1-btn g1n-tool-btn g1n-interactive" id="g1n-ns-clear"' +
            (items.length === 0 || solved ? ' disabled' : '') +
            '>إفراغ</button>' +
            '</div>' +
            '</div>';

          const svg = ctx.stageEl.querySelector('#g1n-basket-svg');
          physicsInst = attachBasketPhysics(svg, items);
          bindBasketScene(svg);
          syncTrayAndTools(svg);

          ctx.stageEl.querySelectorAll('[data-stamp-tool]').forEach((btn) => {
            btn.addEventListener('click', () => {
              activeStamp = btn.dataset.stampTool;
              ctx.stageEl.querySelectorAll('[data-stamp-tool]').forEach((b) => {
                const isSel = b.dataset.stampTool === activeStamp;
                b.setAttribute('aria-pressed', String(isSel));
                b.setAttribute('data-selected', String(isSel));
              });
              syncTrayAndTools(svg);
            });
          });

          const addBtn = ctx.stageEl.querySelector('#g1n-ns-add');
          const undoBtn = ctx.stageEl.querySelector('#g1n-ns-undo');
          const clearBtn = ctx.stageEl.querySelector('#g1n-ns-clear');
          if (addBtn) {
            addBtn.addEventListener('click', () => {
              const useSlot = selectedTraySlot !== null ? selectedTraySlot : getNextFreeSlot();
              addFromSlot(useSlot, svg, { fromDrag: false });
            });
          }
          if (undoBtn) {
            undoBtn.addEventListener('click', () => {
              if (solved || !items.length) return;
              const last = items[items.length - 1];
              removeBySlotIdx(last.slotIdx, svg);
            });
          }
          if (clearBtn) {
            clearBtn.addEventListener('click', () => {
              if (solved || !items.length) return;
              items = [];
              selectedTraySlot = null;
              saveColItems();
              ctx.playSoftDrop();
              if (physicsInst) physicsInst.clearAll();
              syncTrayAndTools(svg);
              ctx.setFeedback('idle', 'أفرغت السلة. اسحب العدد المطلوب من الأعلى.');
            });
          }

          if (solved) {
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'متابعة',
              disabled: false,
              onClick: () => {
                if (cfg.showCompletedTableAfter && !showFullTable) {
                  showFullTable = true;
                  renderFullTableView();
                } else {
                  ctx.goNext();
                }
              }
            });
          } else {
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: items.length === 0,
              onClick: handleCheck
            });
          }

          if (speakPrompt) {
            ctx.speakAuto(spoken);
            ctx.setFeedback('idle', 'اسحب الغرض من الرف وأسقطه في السلة، ثم اضغط «تحقّق».');
          }
        }

        function pulsePlacedItems() {
          clearTimers();
          if (!physicsInst) return;
          const total = physicsInst.getBodyCount();
          for (let i = 0; i < total; i += 1) {
            scheduleNsTimer(() => {
              if (physicsInst) physicsInst.pulseBody(i);
              ctx.playStepHop(i + 1);
            }, i * 560);
          }
        }

        function handleCheck() {
          if (items.length === 0 || solved) return;
          if (items.length === cfg.target) {
            solved = true;
            selectedTraySlot = null;
            saveColItems();
            ctx.playSuccess();
            ctx.markSlideCompleted({ independent: !usedHelp, assisted: usedHelp });
            if (cfg.showCompletedTableAfter) {
              showFullTable = true;
              renderFullTableView();
            } else {
              if (physicsInst) physicsInst.celebrate();
              const svg = ctx.stageEl.querySelector('#g1n-basket-svg');
              syncTrayAndTools(svg);
              ctx.setPrimaryAction({
                mode: 'continue',
                label: 'متابعة',
                disabled: false,
                onClick: () => ctx.goNext()
              });
              ctx.setFeedback(
                'correct',
                'أحسنت! وضعت في السلة ' + cfg.target + ' (' + wordInfo.ar + ') في ' + cfg.posLabel + '.',
                { speak: true }
              );
            }
          } else {
            wrongCount += 1;
            ctx.playHint();
            if (physicsInst) physicsInst.jostle(wrongCount % 2 ? 1 : -1);
            if (wrongCount === 1) {
              ctx.setFeedback('hint', 'عدّ أشياءك في السلة مرة أخرى.', { speak: true });
            } else {
              usedHelp = true;
              const diffMsg =
                items.length < cfg.target
                  ? 'في السلة أقل من المطلوب. اسحب ما ينقص لتصل إلى ' + cfg.target + '.'
                  : 'في السلة أكثر من المطلوب. المس غرضًا داخل السلة أو اضغط «تراجع» لتصل إلى ' + cfg.target + '.';
              ctx.setFeedback('hint', diffMsg, { speak: true });
              pulsePlacedItems();
            }
            ctx.setPrimaryAction({
              mode: 'retry',
              label: 'حاول مجددًا',
              disabled: false,
              onClick: () => {
                ctx.setFeedback('idle', 'عدّل الأغراض في السلة ثم اضغط «تحقّق».');
                ctx.setPrimaryAction({
                  mode: 'check',
                  label: 'تحقّق',
                  disabled: items.length === 0,
                  onClick: handleCheck
                });
              }
            });
          }
        }

        function renderFullTableView() {
          destroyPhysics();
          const allCols = ctx.getTableColumns();
          const prompt = 'انظر إلى جدولك المكتمل: 3، 1، 2!';
          ctx.setPrompt(prompt, 'أحسنت! أكملت الجدول كاملًا للأعداد ثلاثة وواحد واثنان.', {
            stepIndex: 2,
            totalSteps: 3,
            stepLabel: 'الجدول مكتمل'
          });

          const colsHtml = TABLE_COLUMNS.map((c) => {
            const list =
              Array.isArray(allCols[c.num]) && allCols[c.num].length === c.num
                ? allCols[c.num]
                : Array.from({ length: c.num }, () => ({ kind: 'flower' }));
            return (
              '<div class="g1n-full-col">' +
              '<div class="g1n-full-head"><bdi dir="ltr">' +
              c.num +
              '</bdi></div>' +
              '<div class="g1n-full-body">' +
              list
                .map(
                  (it) =>
                    '<span class="g1n-mini-stamp">' +
                    global.G1N123Art.renderStampSVG(it.kind, 32) +
                    '</span>'
                )
                .join('') +
              '</div>' +
              '</div>'
            );
          }).join('');

          ctx.stageEl.innerHTML =
            '<div class="g1n-ns-wrap is-complete">' +
            '<div class="g1n-full-table" role="region" aria-label="الجدول المكتمل من اليمين إلى اليسار: 3، 1، 2">' +
            colsHtml +
            '</div>' +
            '</div>';

          ctx.playFanfare();
          ctx.setFeedback(
            'correct',
            'عمل رائع! حملت أغراض الأعداد 3 و1 و2 إلى السلال وحفظتها في الجدول.',
            { speak: true }
          );
          ctx.setPrimaryAction({
            mode: 'continue',
            label: 'متابعة',
            disabled: false,
            onClick: () => ctx.goNext()
          });
        }

        if (showFullTable) renderFullTableView();
        else renderWorkView(true);

        return () => {
          destroyPhysics();
          if (nsPulseBag) nsPulseBag.clear();
          else clearTimers();
        };
      }
    };
  }

  /* ========================================================================
     TEMPLATE 6: Home Activity («جهّز صينية الضيافة» — Screen 15, p. 11)
     - 3 sequential spoon groups: 3, 2, 1 (shuffled cleanly when replaying full activity).
     - Each group: Count & Choose -> Write & Read -> «ترتيب جديد» + «هل تغيّر العدد؟» (conservation).
     - Concise family guidance + calm final summary + «إنهاء الدرس» CTA.
     ======================================================================== */
  function createHomeSpoonsScreen() {
    const GROUP_ORDERS = [
      [3, 2, 1],
      [2, 1, 3],
      [1, 3, 2]
    ];

    return {
      id: 'g1_n123_s15_home_spoons',
      title: 'النشاط المنزلي: جهّز صينية الضيافة',
      mount(ctx) {
        const P1 = getPart1();
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        let orderVariant = Number(savedData.orderVariant) || 0;
        let groups = GROUP_ORDERS[orderVariant % GROUP_ORDERS.length];
        let groupIdx = Math.max(0, Math.min(3, Number(savedData.groupIdx) || 0)); // 3 = final summary
        let phase = Math.max(0, Math.min(2, Number(savedData.phase) || 0)); // 0=count, 1=write, 2=rearrange
        let layoutIdx = 0;
        let hasRearranged = false;
        let tappedOrder = [];
        let chosenNum = null;
        let choiceStateMap = {};
        let chosenSame = null; // 'same' | 'changed'
        let conservationState = {};
        let phaseSolved = false;
        let usedHelp = Boolean(saved && saved.assisted);
        let tracerInst = null;
        let spoonPhysics = null;
        let spTimers = [];
        const spBag =
          global.G1TimerBag && typeof global.G1TimerBag.create === 'function'
            ? global.G1TimerBag.create()
            : null;
        if (spBag && ctx.timers && typeof ctx.timers.addCleanup === 'function') {
          ctx.timers.addCleanup(() => spBag.clear());
        }

        function scheduleSpTimer(fn, delay) {
          if (spBag) return spBag.setTimeout(fn, delay);
          const id = global.setTimeout(fn, delay);
          spTimers.push(id);
          return id;
        }

        function clearTimers() {
          if (spBag) {
            spBag.reset();
            return;
          }
          spTimers.forEach((t) => global.clearTimeout(t));
          spTimers = [];
        }

        function destroyTracer() {
          if (tracerInst && typeof tracerInst.cleanup === 'function') {
            tracerInst.cleanup();
          }
          tracerInst = null;
        }

        function destroySpoonPhysics() {
          if (spoonPhysics && typeof spoonPhysics.cleanup === 'function') {
            spoonPhysics.cleanup();
          }
          spoonPhysics = null;
        }

        function persist() {
          ctx.updateSlideData({ orderVariant, groupIdx, phase });
        }

        function currentCount() {
          return groups[Math.min(2, groupIdx)] || 3;
        }

        function attachSpoonTrayPhysics(svg, count, startLayoutIdx, optsPhysics) {
          const Art = global.G1N123Art;
          const meta = Art.SPOON_TRAY_META;
          const variants = meta.layouts[count] || meta.layouts[1];
          const initCoords = variants[startLayoutIdx % variants.length];
          const rippleLayer = svg.querySelector('#g1n-tray-ripple-layer');
          const spoonLayer = svg.querySelector('#g1n-tray-spoon-layer');
          const reducedMotion = Boolean(
            global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
          );

          const states = initCoords.map((pt, idx) => ({
            idx,
            x: pt.x,
            y: pt.y,
            rot: pt.rot,
            vx: 0,
            vy: 0,
            omega: 0,
            scale: meta.spoonScale,
            targetX: pt.x,
            targetY: pt.y,
            targetRot: pt.rot,
            springActive: false,
            el: svg.querySelector('#g1n-spoon-' + idx)
          }));

          let dragState = null;
          let rafId = 0;
          let activeFrames = 0;
          let lastTs = 0;
          let lastClinkAt = 0;

          function spawnRipple(x, y) {
            if (!rippleLayer || reducedMotion) return;
            const c = document.createElementNS(SVG_NS, 'circle');
            c.setAttribute('cx', x.toFixed(1));
            c.setAttribute('cy', y.toFixed(1));
            c.setAttribute('r', '10');
            c.setAttribute('fill', 'none');
            c.setAttribute('stroke', 'var(--g1-primary-border)');
            c.setAttribute('stroke-width', '2.5');
            c.setAttribute('class', 'g1n-pierce-burst');
            rippleLayer.appendChild(c);
            scheduleSpTimer(() => {
              if (c.parentNode) c.parentNode.removeChild(c);
            }, 460);
          }

          function syncDom() {
            for (const st of states) {
              if (!st.el) continue;
              st.el.setAttribute(
                'transform',
                'translate(' +
                  st.x.toFixed(1) +
                  ' ' +
                  st.y.toFixed(1) +
                  ') scale(' +
                  st.scale.toFixed(3) +
                  ') rotate(' +
                  st.rot.toFixed(1) +
                  ')'
              );
              const badge = st.el.querySelector('.g1n-spoon-badge');
              if (badge) {
                badge.setAttribute('transform', 'rotate(' + (-st.rot).toFixed(1) + ')');
              }
            }
          }

          function shortestAngleDelta(fromDeg, toDeg) {
            let d = (toDeg - fromDeg) % 360;
            if (d > 180) d -= 360;
            if (d < -180) d += 360;
            return d;
          }

          function stepPhysics(dtMs) {
            const step = Math.min(1.8, Math.max(0.5, (dtMs || 16.67) / 16.67));
            const b = meta.bounds;
            const nowMs = Date.now();

            for (const st of states) {
              if (dragState && dragState.idx === st.idx && dragState.moved) continue;

              if (st.springActive) {
                const dx = st.targetX - st.x;
                const dy = st.targetY - st.y;
                const dr = shortestAngleDelta(st.rot, st.targetRot);
                st.vx = (st.vx + dx * 0.14 * step) * Math.pow(0.76, step);
                st.vy = (st.vy + dy * 0.14 * step) * Math.pow(0.76, step);
                st.omega = (st.omega + dr * 0.15 * step) * Math.pow(0.75, step);
                st.x += st.vx * step;
                st.y += st.vy * step;
                st.rot += st.omega * step;
                if (
                  Math.abs(dx) < 0.7 &&
                  Math.abs(dy) < 0.7 &&
                  Math.abs(dr) < 1 &&
                  Math.hypot(st.vx, st.vy) < 0.35
                ) {
                  st.x = st.targetX;
                  st.y = st.targetY;
                  st.rot = st.targetRot;
                  st.vx = 0;
                  st.vy = 0;
                  st.omega = 0;
                  st.springActive = false;
                }
              } else {
                st.vx *= Math.pow(0.9, step);
                st.vy *= Math.pow(0.9, step);
                st.omega *= Math.pow(0.89, step);
                st.x += st.vx * step;
                st.y += st.vy * step;
                st.rot += st.omega * step;
              }

              st.scale += (meta.spoonScale - st.scale) * 0.22 * step;

              /* Elastic wooden tray rim collisions */
              let hitRim = false;
              if (st.x < b.minX) {
                st.x = b.minX;
                st.vx = Math.abs(st.vx) * 0.56;
                st.omega += 4;
                hitRim = true;
              } else if (st.x > b.maxX) {
                st.x = b.maxX;
                st.vx = -Math.abs(st.vx) * 0.56;
                st.omega -= 4;
                hitRim = true;
              }
              if (st.y < b.minY) {
                st.y = b.minY;
                st.vy = Math.abs(st.vy) * 0.56;
                hitRim = true;
              } else if (st.y > b.maxY) {
                st.y = b.maxY;
                st.vy = -Math.abs(st.vy) * 0.56;
                hitRim = true;
              }
              if (hitRim && Math.hypot(st.vx, st.vy) > 1.8 && nowMs - lastClinkAt > 180) {
                lastClinkAt = nowMs;
                spawnRipple(st.x, st.y);
                ctx.playSoftDrop();
              }
            }

            /* Spoon-to-spoon elastic collision separation */
            const minSep = 74;
            for (let iter = 0; iter < 2; iter += 1) {
              for (let i = 0; i < states.length; i += 1) {
                for (let j = i + 1; j < states.length; j += 1) {
                  const sA = states[i];
                  const sB = states[j];
                  if (dragState && dragState.moved && (dragState.idx === sA.idx || dragState.idx === sB.idx)) {
                    continue;
                  }
                  const dx = sB.x - sA.x;
                  const dy = sB.y - sA.y;
                  const dist = Math.hypot(dx, dy) || 0.01;
                  if (dist < minSep) {
                    const overlap = (minSep - dist) * 0.5;
                    const nx = dx / dist;
                    const ny = dy / dist;
                    sA.x = Math.max(b.minX, Math.min(b.maxX, sA.x - nx * overlap));
                    sA.y = Math.max(b.minY, Math.min(b.maxY, sA.y - ny * overlap));
                    sB.x = Math.max(b.minX, Math.min(b.maxX, sB.x + nx * overlap));
                    sB.y = Math.max(b.minY, Math.min(b.maxY, sB.y + ny * overlap));
                    const rvx = sB.vx - sA.vx;
                    const rvy = sB.vy - sA.vy;
                    const sepVel = rvx * nx + rvy * ny;
                    if (sepVel < 0) {
                      const imp = -sepVel * 0.65;
                      sA.vx -= nx * imp;
                      sA.vy -= ny * imp;
                      sB.vx += nx * imp;
                      sB.vy += ny * imp;
                      sA.omega -= nx * 3.5;
                      sB.omega += nx * 3.5;
                      if (-sepVel > 2.2 && nowMs - lastClinkAt > 180) {
                        lastClinkAt = nowMs;
                        spawnRipple((sA.x + sB.x) * 0.5, (sA.y + sB.y) * 0.5);
                        ctx.playPickup();
                      }
                    }
                  }
                }
              }
            }
          }

          function tick(ts) {
            if (!svg.isConnected) {
              rafId = 0;
              return;
            }
            const dt = lastTs ? ts - lastTs : 16.67;
            lastTs = ts;
            stepPhysics(dt);
            syncDom();
            activeFrames -= 1;
            if (activeFrames > 0) {
              rafId = global.requestAnimationFrame(tick);
            } else {
              rafId = 0;
              lastTs = 0;
            }
          }

          function wake(frames) {
            if (reducedMotion) {
              for (const st of states) {
                if (st.springActive) {
                  st.x = st.targetX;
                  st.y = st.targetY;
                  st.rot = st.targetRot;
                  st.springActive = false;
                }
                st.vx = 0;
                st.vy = 0;
                st.omega = 0;
                st.scale = meta.spoonScale;
              }
              syncDom();
              return;
            }
            activeFrames = Math.max(activeFrames, frames || 110);
            if (!rafId) {
              lastTs = 0;
              rafId = global.requestAnimationFrame(tick);
            }
          }

          /* Bind pointer grab + flick + tap interactions directly on each spoon */
          states.forEach((st) => {
            const spEl = st.el;
            if (!spEl) return;

            spEl.addEventListener('pointerdown', (ev) => {
              if (ev.button !== undefined && ev.button !== 0 && ev.pointerType === 'mouse') return;
              ev.preventDefault();
              const pt = P1.getSvgPoint(svg, ev.clientX, ev.clientY);
              dragState = {
                idx: st.idx,
                pointerId: ev.pointerId,
                startClientX: ev.clientX,
                startClientY: ev.clientY,
                offsetX: st.x - pt.x,
                offsetY: st.y - pt.y,
                lastX: st.x,
                lastY: st.y,
                vx: 0,
                vy: 0,
                moved: false
              };
              try {
                spEl.setPointerCapture(ev.pointerId);
              } catch (_) {
                /* Ignore */
              }
            });

            spEl.addEventListener('pointermove', (ev) => {
              if (!dragState || dragState.idx !== st.idx || dragState.pointerId !== ev.pointerId) return;
              const dx = ev.clientX - dragState.startClientX;
              const dy = ev.clientY - dragState.startClientY;
              if (!dragState.moved && Math.hypot(dx, dy) > 8) {
                dragState.moved = true;
                st.springActive = false;
                spEl.setAttribute('data-dragging', 'true');
                if (spoonLayer && spEl.parentNode === spoonLayer) {
                  spoonLayer.appendChild(spEl);
                }
                ctx.playPickup();
              }
              if (dragState.moved) {
                const pt = P1.getSvgPoint(svg, ev.clientX, ev.clientY);
                const nx = Math.max(46, Math.min(414, pt.x + dragState.offsetX));
                const ny = Math.max(54, Math.min(296, pt.y + dragState.offsetY));
                dragState.vx = Math.max(-16, Math.min(16, nx - dragState.lastX));
                dragState.vy = Math.max(-16, Math.min(16, ny - dragState.lastY));
                dragState.lastX = nx;
                dragState.lastY = ny;
                st.x = nx;
                st.y = ny;
                st.scale = 1.32;
                st.omega = dragState.vx * 0.45;
                st.rot += st.omega * 0.25;
                syncDom();
              }
            });

            function endSpoonPointer(ev) {
              if (!dragState || dragState.idx !== st.idx || dragState.pointerId !== ev.pointerId) return;
              const info = dragState;
              dragState = null;
              spEl.setAttribute('data-dragging', 'false');
              try {
                spEl.releasePointerCapture(ev.pointerId);
              } catch (_) {
                /* Ignore */
              }

              if (!info.moved) {
                if (typeof optsPhysics.onSpoonTap === 'function') {
                  optsPhysics.onSpoonTap(st.idx, st);
                }
                return;
              }

              /* Release with real throw momentum bounded inside the wooden platter */
              const b = meta.bounds;
              st.x = Math.max(b.minX, Math.min(b.maxX, st.x));
              st.y = Math.max(b.minY, Math.min(b.maxY, st.y));
              st.vx = info.vx * 0.72;
              st.vy = info.vy * 0.72;
              st.omega = info.vx * 0.9;
              spawnRipple(st.x, st.y);
              ctx.playSoftDrop();
              wake(110);
              if (typeof optsPhysics.onSpoonMoved === 'function') {
                optsPhysics.onSpoonMoved(st.idx, st);
              }
            }

            spEl.addEventListener('pointerup', endSpoonPointer);
            spEl.addEventListener('pointercancel', endSpoonPointer);
            spEl.addEventListener('keydown', (ev) => {
              if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault();
                if (typeof optsPhysics.onSpoonTap === 'function') {
                  optsPhysics.onSpoonTap(st.idx, st);
                }
              }
            });
          });

          syncDom();

          return {
            wobbleSpoon(idx, strength) {
              const st = states[idx];
              if (!st) return;
              spawnRipple(st.x, st.y);
              if (reducedMotion) return;
              st.targetX = st.x;
              st.targetY = st.y;
              st.targetRot = st.rot;
              st.springActive = true;
              st.scale = 1.34;
              st.omega += (idx % 2 === 0 ? -1 : 1) * Math.min(6, (strength || 10) * 0.45);
              st.vy -= 4.2;
              wake(65);
            },
            nudgeAndSpin(idx) {
              const st = states[idx];
              if (!st) return;
              spawnRipple(st.x, st.y);
              if (reducedMotion) {
                st.rot = (st.rot + 24) % 360;
                syncDom();
                return;
              }
              const dir = idx % 2 === 0 ? 1 : -1;
              st.vx += dir * 6.5;
              st.vy += (idx === 1 ? 5.2 : -4.8);
              st.omega += dir * 18;
              st.scale = 1.3;
              wake(115);
            },
            rearrangeTo(nextLayoutIdx) {
              const nextCoords = variants[nextLayoutIdx % variants.length];
              states.forEach((st, i) => {
                const t = nextCoords[i] || nextCoords[0];
                st.targetX = t.x;
                st.targetY = t.y;
                st.targetRot = t.rot;
                if (reducedMotion) {
                  st.x = t.x;
                  st.y = t.y;
                  st.rot = t.rot;
                  st.springActive = false;
                } else {
                  st.springActive = true;
                  st.vx += (t.x - st.x) * 0.11;
                  st.vy += (t.y - st.y) * 0.11 - 2.4;
                  st.omega += shortestAngleDelta(st.rot, t.rot) * 0.12;
                  st.scale = 1.28;
                }
              });
              /* Synchronous immediate step so DOM transform changes instantaneously on trigger */
              if (!reducedMotion) {
                stepPhysics(24);
              }
              syncDom();
              wake(120);
            },
            cleanup() {
              if (rafId) global.cancelAnimationFrame(rafId);
              rafId = 0;
              dragState = null;
            }
          };
        }

        function syncSpoonBadges(svg) {
          if (!svg) return;
          svg.querySelectorAll('.g1n-spoon-item').forEach((spEl) => {
            const idx = Number(spEl.dataset.spoonIdx);
            const pos = tappedOrder.indexOf(idx);
            const num = pos >= 0 ? pos + 1 : 0;
            spEl.setAttribute('data-counted', String(num > 0));
            spEl.setAttribute(
              'aria-label',
              'ملعقة ' + (idx + 1) + (num > 0 ? '، تم عدّها ' + num : '، اسحبها أو المسها')
            );
            const badge = spEl.querySelector('.g1n-spoon-badge');
            const txt = spEl.querySelector('.g1n-spoon-badge-txt');
            if (badge) badge.setAttribute('opacity', num > 0 ? '1' : '0');
            if (txt) txt.textContent = num > 0 ? String(num) : '';
          });
        }

        function renderCountPhase(speakPrompt) {
          destroyTracer();
          destroySpoonPhysics();
          const count = currentCount();
          const prompt = 'عدّ الملاعق في الصينية، ثم اختر عددها.';
          ctx.setPrompt(prompt, prompt, {
            stepIndex: groupIdx,
            totalSteps: 3,
            stepLabel: 'المجموعة ' + (groupIdx + 1) + ' من 3 · العدّ'
          });

          function renderCountCards() {
            const tray = ctx.stageEl.querySelector('#g1n-sp-cards');
            if (!tray) return;
            tray.innerHTML = P1.renderNumCardsHtml([1, 2, 3], chosenNum, choiceStateMap);
            tray.querySelectorAll('[data-num-choice]').forEach((btn) => {
              btn.addEventListener('click', () => {
                if (phaseSolved) return;
                chosenNum = Number(btn.dataset.numChoice);
                choiceStateMap = {};
                renderCountCards();
                ctx.setPrimaryAction({
                  mode: 'check',
                  label: 'تحقّق',
                  disabled: false,
                  onClick: handleCountCheck
                });
                ctx.setFeedback('idle', 'اضغط «تحقّق» لفحص عدد الملاعق.');
              });
            });
          }

          function handleCountCheck() {
            if (chosenNum === count) {
              phaseSolved = true;
              choiceStateMap = { [chosenNum]: 'correct' };
              ctx.playSuccess();
              renderCountCards();
              ctx.setPrimaryAction({
                mode: 'continue',
                label: 'متابعة',
                disabled: false,
                onClick: () => {
                  phaseSolved = false;
                  phase = 1;
                  persist();
                  renderWritePhase(true);
                }
              });
              ctx.setFeedback(
                'correct',
                'أحسنت! يوجد في الصينية ' + count + ' (' + P1.NUM_WORDS[count].ar + '). الآن نكتب العدد.',
                { speak: true }
              );
            } else {
              usedHelp = true;
              choiceStateMap = { [chosenNum]: 'wrong' };
              renderCountCards();
              ctx.playHint();
              ctx.setFeedback('hint', 'عدّ الملاعق داخل الصينية ببطء مرة أخرى.', { speak: true });
              ctx.setPrimaryAction({
                mode: 'retry',
                label: 'حاول مجددًا',
                disabled: false,
                onClick: () => {
                  chosenNum = null;
                  choiceStateMap = {};
                  renderCountCards();
                  ctx.setPrimaryAction({
                    mode: 'check',
                    label: 'تحقّق',
                    disabled: true,
                    onClick: handleCountCheck
                  });
                }
              });
            }
          }

          ctx.stageEl.setAttribute('data-scene-kind', 'warm');
          ctx.stageEl.innerHTML =
            '<div class="g1n-scene-wrap">' +
            global.G1N123Art.renderSpoonTrayScene(count, layoutIdx, tappedOrder) +
            '</div>' +
            '<div class="g1n-stage-tray" id="g1n-sp-cards"></div>';

          const svg = ctx.stageEl.querySelector('#g1n-tray-svg');
          spoonPhysics = attachSpoonTrayPhysics(svg, count, layoutIdx, {
            onSpoonTap(idx) {
              if (phaseSolved) return;
              const existing = tappedOrder.indexOf(idx);
              if (existing >= 0) {
                tappedOrder.splice(existing, 1);
                ctx.playSoftDrop();
              } else {
                tappedOrder.push(idx);
                ctx.playStepHop(tappedOrder.length);
              }
              syncSpoonBadges(svg);
              if (spoonPhysics) spoonPhysics.wobbleSpoon(idx, 12);
              if (tappedOrder.length > 0) {
                ctx.setFeedback(
                  'idle',
                  'عدّدت ' + tappedOrder.length + ' الآن. اختر بطاقة العدد بالأسفل واضغط «تحقّق».'
                );
              }
            }
          });

          renderCountCards();

          if (phaseSolved) {
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'متابعة',
              disabled: false,
              onClick: () => {
                phaseSolved = false;
                phase = 1;
                persist();
                renderWritePhase(true);
              }
            });
          } else {
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: chosenNum === null,
              onClick: handleCountCheck
            });
          }

          if (speakPrompt) {
            ctx.speakAuto(prompt);
            ctx.setFeedback('idle', 'المس كل ملعقة لتعدّها أو اسحبها في الصينية، ثم اختر العدد.');
          }
        }

        function renderWritePhase(speakPrompt) {
          destroyTracer();
          destroySpoonPhysics();
          ctx.stageEl.setAttribute('data-scene-kind', 'default');
          const count = currentCount();
          const wordInfo = P1.NUM_WORDS[count];
          const prompt = 'اكتب العدد ' + count + ' واقرأه: ' + wordInfo.ar + '.';
          ctx.setPrompt(prompt, 'اكتب العدد ' + wordInfo.plain, {
            stepIndex: groupIdx,
            totalSteps: 3,
            stepLabel: 'المجموعة ' + (groupIdx + 1) + ' من 3 · الكتابة'
          });

          ctx.stageEl.innerHTML =
            '<div class="g1n-status-bar">' +
            '<span class="g1n-pill">العدد <bdi dir="ltr">' +
            count +
            '</bdi> · ' +
            wordInfo.ar +
            '</span>' +
            '<button type="button" class="g1-btn g1n-tool-btn g1n-interactive" id="g1n-sp-read">اسمع القراءة</button>' +
            '</div>' +
            '<div class="g1n-stage-body" id="g1n-sp-tracer"></div>';

          const readBtn = ctx.stageEl.querySelector('#g1n-sp-read');
          if (readBtn) readBtn.addEventListener('click', () => ctx.speakNow(wordInfo.plain));

          tracerInst = (global.G1DigitTracer || global.G1N123Tracer).mount(ctx.stageEl.querySelector('#g1n-sp-tracer'), {
            digit: count,
            tier: 'faded',
            onStrokeChange(info) {
              if (phaseSolved) return;
              ctx.setPrimaryAction({
                mode: 'check',
                label: 'تحقّق',
                disabled: !info.hasInk,
                onClick: handleWriteCheck
              });
            }
          });

          function handleWriteCheck() {
            const res = tracerInst.evaluate();
            if (res.ok) {
              phaseSolved = true;
              ctx.playSuccess();
              ctx.setFeedback('correct', 'رائع! كتبت العدد ' + count + '. الآن جرّب تحريك وتغيير مكان الملاعق.', {
                speak: true
              });
              ctx.setPrimaryAction({
                mode: 'continue',
                label: 'متابعة',
                disabled: false,
                onClick: () => {
                  phaseSolved = false;
                  phase = 2;
                  layoutIdx = 0;
                  hasRearranged = false;
                  chosenSame = null;
                  conservationState = {};
                  persist();
                  renderRearrangePhase(true);
                }
              });
            } else {
              ctx.playHint();
              ctx.setFeedback('hint', res.message, { speak: true });
              ctx.setPrimaryAction({
                mode: 'retry',
                label: 'حاول مجددًا',
                disabled: false,
                onClick: () => {
                  tracerInst.clear();
                  tracerInst.playDemo();
                  ctx.setPrimaryAction({
                    mode: 'check',
                    label: 'تحقّق',
                    disabled: true,
                    onClick: handleWriteCheck
                  });
                }
              });
            }
          }

          ctx.setPrimaryAction({
            mode: 'check',
            label: 'تحقّق',
            disabled: true,
            onClick: handleWriteCheck
          });

          if (speakPrompt) {
            ctx.speakAuto('اكتب العدد ' + wordInfo.plain + ' واقرأه');
            ctx.setFeedback('idle', 'اكتب العدد على السطور ثم اضغط «تحقّق».');
          }
        }

        function renderRearrangePhase(speakPrompt) {
          destroyTracer();
          destroySpoonPhysics();
          const count = currentCount();

          function updateRearrangePrompt(shouldSpeak) {
            const prompt = hasRearranged
              ? 'غيّرنا مكان الملاعق في الصينية. هل تغيّر العدد؟'
              : 'اسحب الملاعق أو اضغط «ترتيب جديد» لتغيير مكانها.';
            ctx.setPrompt(prompt, prompt, {
              stepIndex: groupIdx,
              totalSteps: 3,
              stepLabel: 'المجموعة ' + (groupIdx + 1) + ' من 3 · ثبات العدد'
            });
            if (shouldSpeak) ctx.speakAuto(prompt);
          }

          function handleConsCheck() {
            if (chosenSame === 'same') {
              phaseSolved = true;
              conservationState = { same: 'correct' };
              ctx.playSuccess();
              renderConsCards();
              for (let i = 0; i < count; i += 1) {
                scheduleSpTimer(() => {
                  if (spoonPhysics) spoonPhysics.wobbleSpoon(i, 12);
                }, i * 160);
              }
              ctx.setPrimaryAction({
                mode: 'continue',
                label: 'متابعة',
                disabled: false,
                onClick: () => {
                  phaseSolved = false;
                  groupIdx += 1;
                  phase = 0;
                  chosenNum = null;
                  choiceStateMap = {};
                  tappedOrder = [];
                  layoutIdx = 0;
                  hasRearranged = false;
                  persist();
                  if (groupIdx < 3) {
                    renderCountPhase(true);
                  } else {
                    renderSummary();
                  }
                }
              });
              ctx.setFeedback(
                'correct',
                'ممتاز! تحريك الملاعق وتغيير ترتيبها لا يغيّر عددها، بقي العدد ' + count + '.',
                { speak: true }
              );
            } else {
              usedHelp = true;
              conservationState = { changed: 'wrong' };
              renderConsCards();
              ctx.playHint();
              for (let i = 0; i < count; i += 1) {
                scheduleSpTimer(() => {
                  if (spoonPhysics) spoonPhysics.wobbleSpoon(i, 14);
                  ctx.playStepHop(i + 1);
                }, i * 520);
              }
              ctx.setFeedback(
                'hint',
                'عدّ الملاعق مرة أخرى بعد تغيير مكانها. هل أضفنا أو أخذنا أي ملعقة؟',
                { speak: true }
              );
              ctx.setPrimaryAction({
                mode: 'retry',
                label: 'حاول مجددًا',
                disabled: false,
                onClick: () => {
                  chosenSame = null;
                  conservationState = {};
                  renderConsCards();
                  ctx.setPrimaryAction({
                    mode: 'check',
                    label: 'تحقّق',
                    disabled: true,
                    onClick: handleConsCheck
                  });
                }
              });
            }
          }

          function renderConsCards() {
            const slot = ctx.stageEl.querySelector('#g1n-sp-cons-slot');
            if (!slot) return;
            if (!hasRearranged) {
              slot.innerHTML = '';
              return;
            }
            slot.innerHTML =
              '<div class="g1n-cards-row" role="group" aria-label="هل تغير العدد؟">' +
              '<button type="button" class="g1n-num-card g1n-choice-wide g1n-interactive" data-cons="same" aria-pressed="' +
              String(chosenSame === 'same') +
              '" data-selected="' +
              String(chosenSame === 'same') +
              '"' +
              (conservationState.same ? ' data-state="' + conservationState.same + '"' : '') +
              '>لا، بقي العدد نفسه</button>' +
              '<button type="button" class="g1n-num-card g1n-choice-wide g1n-interactive" data-cons="changed" aria-pressed="' +
              String(chosenSame === 'changed') +
              '" data-selected="' +
              String(chosenSame === 'changed') +
              '"' +
              (conservationState.changed === 'wrong' ? ' aria-invalid="true" data-state="wrong"' : '') +
              '>نعم، تغيّر العدد</button>' +
              '</div>';

            slot.querySelectorAll('[data-cons]').forEach((btn) => {
              btn.addEventListener('click', () => {
                if (phaseSolved) return;
                chosenSame = btn.dataset.cons;
                conservationState = {};
                renderConsCards();
                ctx.setPrimaryAction({
                  mode: 'check',
                  label: 'تحقّق',
                  disabled: false,
                  onClick: handleConsCheck
                });
                ctx.setFeedback('idle', 'اضغط «تحقّق» لفحص إجابتك.');
              });
            });
          }

          function markRearranged(speakChangePrompt) {
            const wasFirst = !hasRearranged;
            hasRearranged = true;
            if (wasFirst) {
              renderConsCards();
              updateRearrangePrompt(Boolean(speakChangePrompt));
              ctx.setFeedback('idle', 'أحسنت! غيّرت ترتيب الملاعق، أجب الآن ثم اضغط «تحقّق».');
            }
          }

          updateRearrangePrompt(false);

          ctx.stageEl.setAttribute('data-scene-kind', 'warm');
          ctx.stageEl.innerHTML =
            '<div class="g1n-scene-wrap">' +
            global.G1N123Art.renderSpoonTrayScene(count, layoutIdx, []) +
            '</div>' +
            '<div class="g1n-stage-tray">' +
            '<div class="g1n-tracer-tools">' +
            '<button type="button" class="g1-btn g1n-tool-btn g1n-interactive" id="g1n-rearrange-btn">ترتيب جديد</button>' +
            '</div>' +
            '<div id="g1n-sp-cons-slot"></div>' +
            '</div>';

          const svg = ctx.stageEl.querySelector('#g1n-tray-svg');
          spoonPhysics = attachSpoonTrayPhysics(svg, count, layoutIdx, {
            onSpoonTap(idx) {
              if (phaseSolved) return;
              if (spoonPhysics) spoonPhysics.nudgeAndSpin(idx);
              ctx.playPickup();
              markRearranged(true);
            },
            onSpoonMoved() {
              if (phaseSolved) return;
              markRearranged(true);
            }
          });

          const rearrBtn = ctx.stageEl.querySelector('#g1n-rearrange-btn');
          if (rearrBtn) {
            rearrBtn.addEventListener('click', () => {
              if (phaseSolved) return;
              layoutIdx = (layoutIdx + 1) % 3;
              if (layoutIdx === 0) layoutIdx = 1;
              if (spoonPhysics) spoonPhysics.rearrangeTo(layoutIdx);
              ctx.playPickup();
              markRearranged(true);
            });
          }

          renderConsCards();

          if (phaseSolved) {
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'متابعة',
              disabled: false,
              onClick: () => {
                phaseSolved = false;
                groupIdx += 1;
                phase = 0;
                chosenNum = null;
                choiceStateMap = {};
                tappedOrder = [];
                layoutIdx = 0;
                hasRearranged = false;
                persist();
                if (groupIdx < 3) renderCountPhase(true);
                else renderSummary();
              }
            });
          } else {
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: !hasRearranged || !chosenSame,
              onClick: handleConsCheck
            });
          }

          if (speakPrompt) {
            updateRearrangePrompt(true);
            ctx.setFeedback('idle', 'حرّك الملاعق بيدك أو اضغط «ترتيب جديد» ولاحظ هل يتغيّر عددها.');
          }
        }

        function renderSummary() {
          destroyTracer();
          destroySpoonPhysics();
          ctx.stageEl.setAttribute('data-scene-kind', 'default');
          ctx.markSlideCompleted({ independent: !usedHelp, assisted: usedHelp });
          const summary = ctx.getLessonSummary();
          const prompt = 'أحسنت! أنهيت درس الأعداد: 1، 2، 3!';
          ctx.setPrompt(prompt, 'أحسنت! أنهيت درس الأعداد واحد واثنان وثلاثة بنجاح.', {
            stepIndex: 2,
            totalSteps: 3,
            stepLabel: 'ختام الدرس'
          });

          ctx.stageEl.innerHTML =
            '<div class="g1n-summary-card">' +
            '<h3 class="g1n-summary-title">إنجاز رائع في درس الأعداد <bdi dir="ltr">1</bdi>، <bdi dir="ltr">2</bdi>، <bdi dir="ltr">3</bdi></h3>' +
            '<div class="g1n-stat-row">' +
            '<span class="g1n-pill">الشاشات المكتملة: <bdi dir="ltr">' +
            summary.completedCount +
            ' / ' +
            summary.totalSlides +
            '</bdi></span>' +
            '<span class="g1n-pill">إنجاز مستقل: <bdi dir="ltr">' +
            summary.independentCount +
            '</bdi></span>' +
            '<span class="g1n-pill">إنجاز بمساعدة: <bdi dir="ltr">' +
            summary.assistedCount +
            '</bdi></span>' +
            '</div>' +
            '<p class="g1n-family-note"><strong>نشاط للأسرة في المنزل:</strong> كوّنوا ثلاث مجموعات بملاعق حقيقية: الأولى فيها 3 ملاعق، والثانية ملعقتان، والثالثة ملعقة واحدة، ثم اطلبوا إلى طفلكم عدّ كل مجموعة وكتابة عددها وقراءته وتغيير ترتيبها.</p>' +
            '<button type="button" class="g1-btn g1n-tool-btn g1n-interactive" id="g1n-home-shuffle-replay">إعادة النشاط بترتيب مجموعات جديد</button>' +
            '</div>';

          const replayBtn = ctx.stageEl.querySelector('#g1n-home-shuffle-replay');
          if (replayBtn) {
            replayBtn.addEventListener('click', () => {
              orderVariant = (orderVariant + 1) % GROUP_ORDERS.length;
              groups = GROUP_ORDERS[orderVariant];
              groupIdx = 0;
              phase = 0;
              chosenNum = null;
              choiceStateMap = {};
              tappedOrder = [];
              layoutIdx = 0;
              hasRearranged = false;
              phaseSolved = false;
              persist();
              renderCountPhase(true);
            });
          }

          ctx.playFanfare();
          ctx.setFeedback('correct', 'عمل بطولي! يمكنك إعادة نشاط الملاعق أو إنهاء الدرس الآن.', {
            speak: true
          });
          ctx.setPrimaryAction({
            mode: 'finish',
            label: 'إنهاء الدرس',
            disabled: false,
            onClick: () => ctx.finishLesson()
          });
        }

        if (groupIdx >= 3) renderSummary();
        else if (phase === 0) renderCountPhase(true);
        else if (phase === 1) renderWritePhase(true);
        else renderRearrangePhase(true);

        return () => {
          destroyTracer();
          destroySpoonPhysics();
          if (spBag) spBag.clear();
          else clearTimers();
        };
      }
    };
  }

  global.G1N123Templates2 = {
    createBirdHouseScreen,
    createNumberSenseScreen,
    createHomeSpoonsScreen
  };
})(window);
