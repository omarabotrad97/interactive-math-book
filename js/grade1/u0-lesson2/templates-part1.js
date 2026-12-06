/* ==========================================================================
   Lesson 2 Reusable Templates (Part 1): Screens 1-7
   - Butterfly Meadow Matching & Counting (Screens 1-3)
   - Seashell Necklace, Numeral Reading & Guided Tracing (Screens 4-6)
   - Ant Teacher: Oral Reading + Auto-Graded Listening (Screen 7)
   ========================================================================== */

(function attachG1N123TemplatesPart1(global) {
  const NUM_WORDS = {
    1: { ar: 'واحِدٌ', plain: 'واحد' },
    2: { ar: 'اثْنانِ', plain: 'اثنان' },
    3: { ar: 'ثَلاثَةٌ', plain: 'ثلاثة' }
  };

  function getSvgPoint(svg, clientX, clientY) {
    return global.G1EngineChrome ? global.G1EngineChrome.getSvgPoint(svg, clientX, clientY) : { x: 0, y: 0 };
  }

  function renderNumCardsHtml(order, selectedVal, stateMap) {
    return global.G1NumberCards && typeof global.G1NumberCards.renderHtml === 'function'
      ? global.G1NumberCards.renderHtml(order, selectedVal, stateMap, { words: NUM_WORDS })
      : '';
  }

  /* ========================================================================
     TEMPLATE 1: Butterfly Meadow («أوصلني إلى زهرتي» — Screens 1, 2, 3)
     ======================================================================== */
  function createButterflyScreen(cfg) {
    const COLOR_META = {
      yellow: { name: 'الصفراء', single: 'صفراء', swatchCls: 'is-yellow', patternHint: 'ذات النقاط' },
      blue: { name: 'الزرقاء', single: 'زرقاء', swatchCls: 'is-blue', patternHint: 'ذات الخطوط' },
      red: { name: 'الحمراء', single: 'حمراء', swatchCls: 'is-red', patternHint: 'ذات المعينات' }
    };
    const meta = COLOR_META[cfg.color] || COLOR_META.yellow;
    const cardOrder = cfg.cardOrder || [1, 2, 3];

    return {
      id: cfg.id,
      title: cfg.title,
      mount(ctx) {
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        let landedMap = Object.assign({}, savedData.landedMap || {}); // { bfId: flowerIdx }
        let selectedBfId = null;
        let step = Object.keys(landedMap).length >= cfg.targetCount ? 1 : 0;
        let chosenNum = null;
        let choiceStateMap = {};
        let wrongChoiceCount = 0;
        let usedHelp = Boolean(saved && saved.assisted);
        let step1Solved = Boolean(saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted'));
        let activeDrag = null;
        let pulseTimers = [];
        const pulseBag =
          global.G1TimerBag && typeof global.G1TimerBag.create === 'function'
            ? global.G1TimerBag.create()
            : null;
        if (pulseBag && ctx.timers && typeof ctx.timers.addCleanup === 'function') {
          ctx.timers.addCleanup(() => pulseBag.clear());
        }

        function schedulePulse(fn, delay) {
          if (pulseBag) return pulseBag.setTimeout(fn, delay);
          const id = global.setTimeout(fn, delay);
          pulseTimers.push(id);
          return id;
        }

        function clearTimers() {
          if (pulseBag) {
            pulseBag.reset();
            return;
          }
          pulseTimers.forEach((t) => global.clearTimeout(t));
          pulseTimers = [];
        }

        function getLandedCount() {
          return Object.keys(landedMap).length;
        }

        function isFlowerOccupied(flIdx) {
          return Object.values(landedMap).includes(flIdx);
        }

        function saveProgress() {
          ctx.updateSlideData({ landedMap, step });
        }

        function syncScenePositions(svg) {
          const flowers = global.G1N123Art.MEADOW_FLOWERS;
          const bfEls = svg.querySelectorAll('.g1n-butterfly-group');
          bfEls.forEach((el) => {
            const id = el.dataset.bfId;
            const landedFl = landedMap[id];
            if (typeof landedFl === 'number') {
              const fl = flowers[landedFl];
              el.setAttribute('transform', 'translate(' + fl.x + ' ' + (fl.y - 16) + ') scale(1.16)');
              el.setAttribute('data-landed', 'true');
              el.setAttribute('data-selected', 'false');
              el.setAttribute('tabindex', '-1');
            } else {
              el.setAttribute(
                'transform',
                'translate(' + el.dataset.homeX + ' ' + el.dataset.homeY + ') scale(1.16)'
              );
              el.setAttribute('data-landed', 'false');
              el.setAttribute('data-selected', String(selectedBfId === id));
              el.setAttribute('tabindex', '0');
            }
          });

          svg.querySelectorAll('.g1n-flower-drop').forEach((flEl) => {
            const idx = Number(flEl.dataset.flowerIdx);
            const occ = isFlowerOccupied(idx);
            flEl.setAttribute('data-occupied', String(occ));
            flEl.setAttribute('data-ready', String(Boolean(selectedBfId && !occ && step === 0)));
            const chk = flEl.querySelector('.g1n-flower-check');
            if (chk) chk.setAttribute('opacity', occ ? '1' : '0');
          });
        }

        function landButterfly(bfId, flIdx, svg) {
          if (step !== 0) return;
          if (landedMap[bfId] !== undefined) return; // Never count same butterfly twice
          if (isFlowerOccupied(flIdx)) {
            ctx.playHint();
            ctx.setFeedback('hint', 'هذه الزهرة عليها فراشة بالفعل. اختر زهرة فارغة.', { speak: true });
            return;
          }
          landedMap[bfId] = flIdx;
          selectedBfId = null;
          const countNow = getLandedCount();
          syncScenePositions(svg);
          saveProgress();

          ctx.playStepHop(countNow);
          const countWord = NUM_WORDS[countNow] ? NUM_WORDS[countNow].plain : String(countNow);

          if (countNow < cfg.targetCount) {
            ctx.setFeedback('correct', countWord + '! أوصل الفراشة التالية إلى زهرة أخرى.', {
              speak: true
            });
            updateStatusPill();
          } else {
            step = 1;
            saveProgress();
            renderView(false);
            ctx.setFeedback('correct', countWord + '! الآن اختر العدد المناسب ثم اضغط «تحقّق».', {
              speak: true
            });
          }
        }

        function triggerWrongButterfly(bfEl) {
          const bfColor = bfEl.dataset.color;
          const cName = (COLOR_META[bfColor] && COLOR_META[bfColor].single) || '';
          bfEl.setAttribute('data-nudge', 'idle');
          void bfEl.getBoundingClientRect();
          bfEl.setAttribute('data-nudge', 'play');
          ctx.playHint();
          ctx.setFeedback(
            'hint',
            'هذه فراشة ' + cName + '. نبحث الآن عن الفراشة ' + meta.name + ' (' + meta.patternHint + ').',
            { speak: true }
          );
        }

        function updateStatusPill() {
          const pill = ctx.stageEl.querySelector('#g1n-bf-status');
          if (!pill) return;
          pill.innerHTML =
            '<span class="g1n-pill-swatch ' +
            meta.swatchCls +
            '" aria-hidden="true"></span>' +
            '<span>المطلوب: ' +
            cfg.targetBadge +
            '</span>';
        }

        function pulseLandedFlowers(svg) {
          clearTimers();
          const occupied = Object.values(landedMap);
          occupied.forEach((flIdx, orderIdx) => {
            const flEl = svg.querySelector('.g1n-flower-drop[data-flower-idx="' + flIdx + '"]');
            if (!flEl) return;
            schedulePulse(() => {
              flEl.setAttribute('data-pulse', 'true');
              ctx.playStepHop(orderIdx + 1);
              schedulePulse(() => flEl.setAttribute('data-pulse', 'false'), 620);
            }, orderIdx * 700);
          });
        }

        function renderView(shouldSpeakPrompt) {
          const isStep0 = step === 0;
          const promptText = isStep0 ? cfg.promptStep1 : cfg.promptStep2;
          ctx.setPrompt(promptText, promptText, {
            stepIndex: step,
            totalSteps: 2,
            stepLabel: isStep0 ? 'الخطوة 1: أوصل الفراشات' : 'الخطوة 2: اختر العدد'
          });

          ctx.stageEl.setAttribute('data-scene-kind', 'sky');
          ctx.stageEl.innerHTML =
            (isStep0
              ? '<div class="g1n-status-bar is-overlay"><div class="g1n-pill" id="g1n-bf-status"></div></div>'
              : '') +
            '<div class="g1n-scene-wrap">' +
            global.G1N123Art.renderButterflyMeadowScene(cfg.targetCount) +
            '</div>' +
            (step === 1
              ? '<div class="g1n-stage-tray" id="g1n-bf-cards-slot">' +
                renderNumCardsHtml(cardOrder, chosenNum, choiceStateMap) +
                '</div>'
              : '');

          updateStatusPill();
          const svg = ctx.stageEl.querySelector('#g1n-meadow-svg');
          syncScenePositions(svg);

          if (isStep0) {
            bindMeadowInteractions(svg);
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: true,
              onClick: () => {}
            });
          } else {
            bindNumberCards(svg);
            if (step1Solved) {
              ctx.setPrimaryAction({
                mode: 'continue',
                label: 'متابعة',
                disabled: false,
                onClick: () => ctx.goNext()
              });
            } else {
              ctx.setPrimaryAction({
                mode: 'check',
                label: 'تحقّق',
                disabled: chosenNum === null,
                onClick: () => handleCheckChoice(svg)
              });
            }
          }

          if (shouldSpeakPrompt) {
            ctx.speakAuto(promptText);
          }
        }

        function bindMeadowInteractions(svg) {
          const flowers = global.G1N123Art.MEADOW_FLOWERS;

          svg.querySelectorAll('.g1n-butterfly-group').forEach((bfEl) => {
            const bfId = bfEl.dataset.bfId;
            const bfColor = bfEl.dataset.color;

            function onSelectTap() {
              if (step !== 0 || landedMap[bfId] !== undefined) return;
              if (bfColor !== cfg.color) {
                triggerWrongButterfly(bfEl);
                return;
              }
              selectedBfId = selectedBfId === bfId ? null : bfId;
              syncScenePositions(svg);
              if (selectedBfId) {
                ctx.playPickup();
                ctx.setFeedback('idle', 'الآن المس زهرة فارغة لتقف عليها الفراشة.');
              }
            }

            bfEl.addEventListener('keydown', (ev) => {
              if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault();
                onSelectTap();
              }
            });

            bfEl.addEventListener('pointerdown', (ev) => {
              if (step !== 0 || landedMap[bfId] !== undefined) return;
              if (ev.button !== undefined && ev.button !== 0 && ev.pointerType === 'mouse') return;
              ev.preventDefault();
              if (bfColor !== cfg.color) {
                triggerWrongButterfly(bfEl);
                return;
              }
              const startPt = getSvgPoint(svg, ev.clientX, ev.clientY);
              activeDrag = {
                bfEl,
                bfId,
                pointerId: ev.pointerId,
                startClientX: ev.clientX,
                startClientY: ev.clientY,
                moved: false,
                startPt
              };
              try {
                bfEl.setPointerCapture(ev.pointerId);
              } catch (_) {
                /* Ignore */
              }
              bfEl.setAttribute('data-dragging', 'true');
            });

            bfEl.addEventListener('pointermove', (ev) => {
              if (!activeDrag || activeDrag.bfId !== bfId || activeDrag.pointerId !== ev.pointerId) return;
              const dx = ev.clientX - activeDrag.startClientX;
              const dy = ev.clientY - activeDrag.startClientY;
              if (!activeDrag.moved && Math.hypot(dx, dy) > 9) {
                activeDrag.moved = true;
                selectedBfId = bfId;
                ctx.playPickup();
              }
              if (activeDrag.moved) {
                const pt = getSvgPoint(svg, ev.clientX, ev.clientY);
                bfEl.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') scale(1.16)');
                svg.querySelectorAll('.g1n-flower-drop').forEach((flEl) => {
                  const idx = Number(flEl.dataset.flowerIdx);
                  const fl = flowers[idx];
                  const near = !isFlowerOccupied(idx) && Math.hypot(pt.x - fl.x, pt.y - fl.y) <= 58;
                  flEl.setAttribute('data-hover', String(near));
                });
              }
            });

            function finishDrag(ev) {
              if (!activeDrag || activeDrag.bfId !== bfId || activeDrag.pointerId !== ev.pointerId) return;
              const wasMoved = activeDrag.moved;
              bfEl.setAttribute('data-dragging', 'false');
              try {
                bfEl.releasePointerCapture(ev.pointerId);
              } catch (_) {
                /* Ignore */
              }
              svg.querySelectorAll('.g1n-flower-drop').forEach((flEl) => flEl.setAttribute('data-hover', 'false'));
              activeDrag = null;

              if (!wasMoved) {
                onSelectTap();
                return;
              }
              const pt = getSvgPoint(svg, ev.clientX, ev.clientY);
              let bestIdx = -1;
              let bestD = 66;
              flowers.forEach((fl) => {
                if (isFlowerOccupied(fl.idx)) return;
                const d = Math.hypot(pt.x - fl.x, pt.y - fl.y);
                if (d < bestD) {
                  bestD = d;
                  bestIdx = fl.idx;
                }
              });
              if (bestIdx >= 0) {
                landButterfly(bfId, bestIdx, svg);
              } else {
                syncScenePositions(svg);
                ctx.setFeedback('idle', 'أفلت الفراشة فوق زهرة فارغة أو المس الزهرة مباشرة.');
              }
            }

            bfEl.addEventListener('pointerup', finishDrag);
            bfEl.addEventListener('pointercancel', finishDrag);
          });

          svg.querySelectorAll('.g1n-flower-drop').forEach((flEl) => {
            const idx = Number(flEl.dataset.flowerIdx);
            const onFlowerActivate = () => {
              if (step !== 0) return;
              if (!selectedBfId) {
                ctx.setFeedback('idle', 'اختر أولًا فراشة ' + meta.single + ' ثم المس الزهرة.');
                return;
              }
              landButterfly(selectedBfId, idx, svg);
            };
            flEl.addEventListener('click', onFlowerActivate);
            flEl.addEventListener('keydown', (ev) => {
              if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault();
                onFlowerActivate();
              }
            });
          });
        }

        function bindNumberCards(svg) {
          const slot = ctx.stageEl.querySelector('#g1n-bf-cards-slot');
          if (!slot) return;
          slot.querySelectorAll('[data-num-choice]').forEach((btn) => {
            btn.addEventListener('click', () => {
              if (step1Solved) return;
              chosenNum = Number(btn.dataset.numChoice);
              choiceStateMap = {};
              slot.innerHTML = renderNumCardsHtml(cardOrder, chosenNum, choiceStateMap);
              bindNumberCards(svg);
              ctx.setFeedback('idle', 'اضغط «تحقّق» لفحص إجابتك.');
              ctx.setPrimaryAction({
                mode: 'check',
                label: 'تحقّق',
                disabled: false,
                onClick: () => handleCheckChoice(svg)
              });
            });
          });
        }

        function handleCheckChoice(svg) {
          if (chosenNum === null || step1Solved) return;
          if (chosenNum === cfg.targetCount) {
            step1Solved = true;
            choiceStateMap = { [chosenNum]: 'correct' };
            const slot = ctx.stageEl.querySelector('#g1n-bf-cards-slot');
            if (slot) slot.innerHTML = renderNumCardsHtml(cardOrder, chosenNum, choiceStateMap);
            ctx.playSuccess();
            const msg =
              'أحسنت! عدَدتَ كل فراشة مرة واحدة، والعدد هو ' +
              cfg.targetCount +
              ' (' +
              NUM_WORDS[cfg.targetCount].plain +
              ').';
            ctx.setFeedback('correct', msg, { speak: true });
            ctx.markSlideCompleted({ independent: !usedHelp, assisted: usedHelp });
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'متابعة',
              disabled: false,
              onClick: () => ctx.goNext()
            });
          } else {
            wrongChoiceCount += 1;
            choiceStateMap = { [chosenNum]: 'wrong' };
            const slot = ctx.stageEl.querySelector('#g1n-bf-cards-slot');
            if (slot) {
              slot.innerHTML = renderNumCardsHtml(cardOrder, chosenNum, choiceStateMap);
              bindNumberCards(svg);
            }
            ctx.playHint();
            if (wrongChoiceCount === 1) {
              ctx.setFeedback('hint', 'انظر إلى الفراشات التي على الزهور وعدّها بهدوء مرة أخرى.', {
                speak: true
              });
            } else {
              usedHelp = true;
              ctx.setFeedback('hint', 'شاهد الزهور المضيئة وعدّ معها، ثم اختر العدد الصحيح.', {
                speak: true
              });
              pulseLandedFlowers(svg);
            }
            ctx.setPrimaryAction({
              mode: 'retry',
              label: 'حاول مجددًا',
              disabled: false,
              onClick: () => {
                chosenNum = null;
                choiceStateMap = {};
                if (slot) {
                  slot.innerHTML = renderNumCardsHtml(cardOrder, chosenNum, choiceStateMap);
                  bindNumberCards(svg);
                }
                ctx.setFeedback('idle', 'اختر بطاقة العدد المناسب ثم اضغط «تحقّق».');
                ctx.setPrimaryAction({
                  mode: 'check',
                  label: 'تحقّق',
                  disabled: true,
                  onClick: () => handleCheckChoice(svg)
                });
              }
            });
          }
        }

        renderView(true);
        if (step1Solved) {
          ctx.setFeedback('correct', 'أنجزت هذه الشاشة بنجاح! اضغط «متابعة» للانتقال إلى الشاشة التالية.');
        } else if (step === 1) {
          ctx.setFeedback('idle', 'اختر بطاقة العدد المناسب ثم اضغط «تحقّق».');
        } else {
          ctx.setFeedback('idle', 'المس الفراشة المطلوبة ثم المس زهرة، أو اسحبها إلى الزهرة.');
        }

        return () => {
          if (pulseBag) pulseBag.clear();
          else clearTimers();
        };
      }
    };
  }

  /* ========================================================================
     TEMPLATE 2: Seashell Necklace + Read + Trace («اصنع عقدك واكتب عددك» — Screens 4-6)
     ======================================================================== */
  function createShellScreen(cfg) {
    const cardOrder = cfg.cardOrder || [1, 2, 3];
    const wordInfo = NUM_WORDS[cfg.count];

    return {
      id: cfg.id,
      title: cfg.title,
      mount(ctx) {
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        let placedIds = Array.isArray(savedData.placedIds) ? savedData.placedIds.slice(0, cfg.count) : [];
        let subStep = Math.max(0, Math.min(2, Number(savedData.subStep) || 0));
        if (placedIds.length < cfg.count && subStep > 0) subStep = 0;
        let selectedShellId = null;
        let chosenNum = null;
        let choiceStateMap = {};
        let symbolConfirmed = Boolean(savedData.symbolConfirmed);
        let wrongSymbolCount = 0;
        let usedHelp = Boolean(saved && saved.assisted);
        let tracerInst = null;
        let physicsInst = null;
        let traceSolved = Boolean(saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted'));

        function destroyTracer() {
          if (tracerInst && typeof tracerInst.cleanup === 'function') {
            tracerInst.cleanup();
          }
          tracerInst = null;
        }

        function destroyPhysics() {
          if (physicsInst && typeof physicsInst.cleanup === 'function') {
            physicsInst.cleanup();
          }
          physicsInst = null;
        }

        function persistSub() {
          ctx.updateSlideData({ placedIds, subStep, symbolConfirmed });
        }

        function attachShellCordPhysics(svg, currentPlacedIds) {
          const Art = global.G1N123Art;
          const meta = Art.CORD_META;
          const N = meta.nodeCount;
          const slots = meta.slotsByCount[cfg.count] || meta.slotsByCount[1];
          const holeOffset = Math.abs(meta.holeLocalY) * meta.placedScale;
          const reducedMotion = Boolean(
            global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
          );

          const nodes = Art.computeEquilibriumCordNodes(cfg.count, currentPlacedIds.length);
          const cordBack = svg.querySelector('#g1n-cord-back');
          const cordStitch = svg.querySelector('#g1n-cord-back-stitch');
          const cordZone = svg.querySelector('#g1n-cord-zone');

          const attached = [];
          const pendulums = {};
          currentPlacedIds.forEach((shId, idx) => {
            const el = svg.querySelector('.g1n-shell-item[data-shell-id="' + shId + '"]');
            if (!el) return;
            attached.push({ slotIdx: idx, nodeIdx: slots[idx] || slots[0], el });
            pendulums[idx] = { angle: 0, angVel: reducedMotion ? 0 : (idx % 2 === 0 ? 1.8 : -1.8) };
          });

          let dragMagnet = null;
          let pullState = null;
          let rafId = 0;
          let activeFrames = reducedMotion ? 0 : currentPlacedIds.length ? 36 : 0;

          function syncDOM() {
            const cordD = Art.buildCordSplinePath(nodes);
            if (cordBack) cordBack.setAttribute('d', cordD);
            if (cordStitch) cordStitch.setAttribute('d', cordD);

            for (let sIdx = 0; sIdx < attached.length; sIdx += 1) {
              const item = attached[sIdx];
              const k = item.nodeIdx;
              const geom = Art.getCordHoleGeometry(nodes, k);
              const pend = pendulums[item.slotIdx] || { angle: 0 };
              item.el.setAttribute(
                'transform',
                'translate(' +
                  geom.holeX.toFixed(1) +
                  ' ' +
                  geom.holeY.toFixed(1) +
                  ') rotate(' +
                  pend.angle.toFixed(2) +
                  ') translate(0 ' +
                  holeOffset.toFixed(2) +
                  ') scale(' +
                  meta.placedScale +
                  ')'
              );
              const frontSlot = svg.querySelector('.g1n-cord-front-slot[data-front-slot="' + item.slotIdx + '"]');
              if (frontSlot) {
                frontSlot.setAttribute('opacity', '1');
                const tip = frontSlot.querySelector('.g1n-cord-hole-tip');
                const rope = frontSlot.querySelector('.g1n-cord-front-rope');
                const st = frontSlot.querySelector('.g1n-cord-front-stitch');
                if (tip) {
                  tip.setAttribute('cx', geom.holeX.toFixed(1));
                  tip.setAttribute('cy', geom.holeY.toFixed(1));
                }
                if (rope) rope.setAttribute('d', geom.frontD);
                if (st) st.setAttribute('d', geom.frontD);
              }
            }
          }

          function stepPhysics() {
            let energy = 0;
            for (let i = 1; i < N - 1; i += 1) {
              const nd = nodes[i];
              if (pullState && pullState.nodeIdx === i) {
                nd.vx = (pullState.x - nd.x) * 0.45;
                nd.vy = (pullState.y - nd.y) * 0.45;
                nd.x += nd.vx;
                nd.y += nd.vy;
                energy += 1;
                continue;
              }
              let fx = 0;
              let fy = 0.44 * nd.mass;
              /* Gentle restoring x centering so rope glides naturally without sideways pileups */
              const targetX = meta.leftX + ((meta.rightX - meta.leftX) * i) / (N - 1);
              fx += (targetX - nd.x) * 0.018;
              if (dragMagnet && dragMagnet.nodeIdx === i) {
                fx += (dragMagnet.x - nd.x) * 0.16;
                fy += (dragMagnet.y - nd.y) * 0.18;
                energy += 1;
              }
              nd.vx = (nd.vx + fx / nd.mass) * 0.91;
              nd.vy = (nd.vy + fy / nd.mass) * 0.91;
              nd.x += nd.vx;
              nd.y += nd.vy;
              energy += Math.abs(nd.vx) + Math.abs(nd.vy);
            }

            /* Distance & boundary constraints */
            for (let iter = 0; iter < 10; iter += 1) {
              nodes[0].x = meta.leftX;
              nodes[0].y = meta.leftY;
              nodes[N - 1].x = meta.rightX;
              nodes[N - 1].y = meta.rightY;
              for (let i = 0; i < N - 1; i += 1) {
                const a = nodes[i];
                const b = nodes[i + 1];
                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const dist = Math.hypot(dx, dy) || 0.001;
                const diff = (dist - meta.segLen) / dist;
                const wA = i === 0 ? 0 : 1 / a.mass;
                const wB = i + 1 === N - 1 ? 0 : 1 / b.mass;
                const wSum = wA + wB;
                if (wSum <= 0) continue;
                const corrX = dx * diff;
                const corrY = dy * diff;
                if (i > 0) {
                  a.x += corrX * (wA / wSum);
                  a.y += corrY * (wA / wSum);
                }
                if (i + 1 < N - 1) {
                  b.x -= corrX * (wB / wSum);
                  b.y -= corrY * (wB / wSum);
                }
              }
            }

            for (let i = 1; i < N - 1; i += 1) {
              if (nodes[i].y < meta.leftY + 4) {
                nodes[i].y = meta.leftY + 4;
                if (nodes[i].vy < 0) nodes[i].vy *= -0.3;
              }
              if (nodes[i].y > 176) {
                nodes[i].y = 176;
                if (nodes[i].vy > 0) nodes[i].vy *= -0.35;
              }
              if (nodes[i].x < meta.leftX + 8) nodes[i].x = meta.leftX + 8;
              if (nodes[i].x > meta.rightX - 8) nodes[i].x = meta.rightX - 8;
            }

            /* Update pendulum swing angles smoothly around each shell hole */
            for (let sIdx = 0; sIdx < attached.length; sIdx += 1) {
              const item = attached[sIdx];
              const nd = nodes[item.nodeIdx];
              const prev = nodes[item.nodeIdx - 1];
              const next = nodes[item.nodeIdx + 1];
              const slopeAngle = Math.atan2(next.y - prev.y, next.x - prev.x) * (180 / Math.PI) * 0.28;
              const pend = pendulums[item.slotIdx] || (pendulums[item.slotIdx] = { angle: 0, angVel: 0 });
              const targetAngle = Math.max(-12, Math.min(12, slopeAngle - nd.vx * 1.9));
              pend.angVel = (pend.angVel + (targetAngle - pend.angle) * 0.16) * 0.86;
              pend.angle = Math.max(-16, Math.min(16, pend.angle + pend.angVel));
              energy += Math.abs(pend.angVel);
            }

            syncDOM();
            return energy;
          }

          function tick() {
            const energy = stepPhysics();
            if (activeFrames > 0) activeFrames -= 1;
            if (!reducedMotion && (energy > 0.045 || activeFrames > 0 || dragMagnet || pullState)) {
              rafId = global.requestAnimationFrame(tick);
            } else {
              rafId = 0;
            }
          }

          function wake(minFrames) {
            if (reducedMotion) {
              syncDOM();
              return;
            }
            activeFrames = Math.max(activeFrames, minFrames || 45);
            if (!rafId) {
              rafId = global.requestAnimationFrame(tick);
            }
          }

          /* Interactive cord plucking directly on #g1n-cord-zone */
          function findNearestNode(x, y) {
            let best = 8;
            let bestD = Infinity;
            for (let i = 1; i < N - 1; i += 1) {
              const d = Math.hypot(nodes[i].x - x, nodes[i].y - y);
              if (d < bestD) {
                bestD = d;
                best = i;
              }
            }
            return best;
          }

          if (cordZone) {
            cordZone.addEventListener('pointerdown', (ev) => {
              if (ev.button !== undefined && ev.button !== 0 && ev.pointerType === 'mouse') return;
              const pt = getSvgPoint(svg, ev.clientX, ev.clientY);
              const idx = findNearestNode(pt.x, pt.y);
              pullState = {
                pointerId: ev.pointerId,
                nodeIdx: idx,
                x: Math.max(meta.leftX + 16, Math.min(meta.rightX - 16, pt.x)),
                y: Math.max(meta.leftY + 10, Math.min(182, pt.y))
              };
              cordZone.setAttribute('data-pulling', 'true');
              try {
                cordZone.setPointerCapture(ev.pointerId);
              } catch (_) {
                /* Ignore */
              }
              wake(60);
            });

            cordZone.addEventListener('pointermove', (ev) => {
              if (!pullState || pullState.pointerId !== ev.pointerId) return;
              const pt = getSvgPoint(svg, ev.clientX, ev.clientY);
              pullState.x = Math.max(meta.leftX + 16, Math.min(meta.rightX - 16, pt.x));
              pullState.y = Math.max(meta.leftY + 10, Math.min(182, pt.y));
              wake(45);
            });

            const endPull = (ev) => {
              if (!pullState || pullState.pointerId !== ev.pointerId) return;
              cordZone.setAttribute('data-pulling', 'false');
              try {
                cordZone.releasePointerCapture(ev.pointerId);
              } catch (_) {
                /* Ignore */
              }
              pullState = null;
              wake(90);
            };
            cordZone.addEventListener('pointerup', endPull);
            cordZone.addEventListener('pointercancel', endPull);
          }

          /* Allow gently bouncing shells already threaded on the cord */
          svg.addEventListener('pointerdown', (ev) => {
            const placedEl = ev.target.closest('.g1n-shell-item[data-placed="true"]');
            if (!placedEl) return;
            const sIdx = Number(placedEl.dataset.slotIdx);
            const ndIdx = slots[sIdx];
            if (typeof ndIdx === 'number' && nodes[ndIdx]) {
              nodes[ndIdx].vy += 6.5;
              nodes[ndIdx].vx += sIdx % 2 === 0 ? -2.2 : 2.2;
              if (pendulums[sIdx]) pendulums[sIdx].angVel += sIdx % 2 === 0 ? -4.2 : 4.2;
              ctx.playPickup();
              wake(75);
            }
          });

          syncDOM();
          if (activeFrames > 0) wake(activeFrames);

          return {
            attachShell(slotIdx, shId, el, vxHint) {
              const ndIdx = slots[slotIdx] || slots[0];
              if (nodes[ndIdx]) {
                nodes[ndIdx].mass = 4.4;
                if (!reducedMotion) {
                  nodes[ndIdx].vy += 11.5;
                  nodes[ndIdx].vx += Math.max(-4.5, Math.min(4.5, vxHint || (slotIdx % 2 === 0 ? -1.8 : 1.8)));
                }
              }
              if (reducedMotion) {
                const eq = Art.computeEquilibriumCordNodes(cfg.count, slotIdx + 1);
                for (let i = 0; i < N; i += 1) {
                  nodes[i].x = eq[i].x;
                  nodes[i].y = eq[i].y;
                  nodes[i].mass = eq[i].mass;
                }
              }
              attached.push({ slotIdx, nodeIdx: ndIdx, el });
              pendulums[slotIdx] = { angle: 0, angVel: reducedMotion ? 0 : (slotIdx % 2 === 0 ? -4.6 : 4.6) };
              dragMagnet = null;
              if (cordZone) cordZone.setAttribute('data-near', 'false');
              wake(110);
            },
            setDragMagnet(slotIdx, ptOrNull) {
              if (cordZone) cordZone.setAttribute('data-near', String(Boolean(ptOrNull)));
              if (!ptOrNull) {
                dragMagnet = null;
                return;
              }
              const ndIdx = slots[slotIdx] || slots[0];
              dragMagnet = {
                nodeIdx: ndIdx,
                x: Math.max(meta.leftX + 20, Math.min(meta.rightX - 20, ptOrNull.x)),
                y: Math.max(meta.leftY + 16, Math.min(168, ptOrNull.y - 14))
              };
              wake(30);
            },
            cleanup() {
              if (rafId) global.cancelAnimationFrame(rafId);
              rafId = 0;
              dragMagnet = null;
              pullState = null;
            }
          };
        }

        function renderStep0(speakPrompt) {
          destroyTracer();
          destroyPhysics();
          const prompt = cfg.promptStep0;
          ctx.setPrompt(prompt, prompt, {
            stepIndex: 0,
            totalSteps: 3,
            stepLabel: '1 · اصنع العقد'
          });
          ctx.stageEl.setAttribute('data-scene-kind', 'warm');
          ctx.stageEl.innerHTML =
            '<div class="g1n-scene-wrap">' +
            global.G1N123Art.renderShellNecklaceScene(cfg.count, cfg.color, placedIds) +
            '</div>';

          const svg = ctx.stageEl.querySelector('#g1n-shell-svg');
          const cordZone = svg.querySelector('#g1n-cord-zone');
          physicsInst = attachShellCordPhysics(svg, placedIds);

          function syncStep0Controls() {
            const allPlaced = placedIds.length >= cfg.count;
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'متابعة',
              disabled: !allPlaced,
              onClick: () => {
                subStep = 1;
                persistSub();
                renderStep1(true);
              }
            });
          }

          function placeShell(shellId, dropVelX) {
            if (placedIds.includes(shellId)) return;
            const slotIdx = placedIds.length;
            placedIds.push(shellId);
            selectedShellId = null;
            persistSub();

            const shEl = svg.querySelector('.g1n-shell-item[data-shell-id="' + shellId + '"]');
            if (shEl) {
              shEl.setAttribute('data-placed', 'true');
              shEl.setAttribute('data-pierced', 'true');
              shEl.setAttribute('data-just-pierced', 'false');
              shEl.setAttribute('data-dragging', 'false');
              shEl.setAttribute('data-slot-idx', String(slotIdx));
              shEl.setAttribute('tabindex', '-1');
              shEl.setAttribute('aria-label', 'صدفة ' + (slotIdx + 1) + ' مثقوبة على الخيط');
              void shEl.getBoundingClientRect();
              shEl.setAttribute('data-just-pierced', 'true');
              if (physicsInst) {
                physicsInst.attachShell(slotIdx, shellId, shEl, dropVelX);
              }
            }

            const cnt = placedIds.length;
            ctx.playStepHop(cnt);
            const wordNow = NUM_WORDS[cnt] ? NUM_WORDS[cnt].plain : String(cnt);
            syncStep0Controls();
            if (cnt >= cfg.count) {
              ctx.setFeedback('correct', wordNow + '! ثُقبت الصدفة ودخلت في الخيط. اضغط «متابعة».', {
                speak: true
              });
            } else {
              ctx.setFeedback('correct', wordNow + '! انقل الصدفة التالية لتُثقب وتُوضع في الخيط.', {
                speak: true
              });
            }
          }

          svg.querySelectorAll('.g1n-shell-item').forEach((shEl) => {
            const shId = shEl.dataset.shellId;
            if (placedIds.includes(shId)) return;

            let dragState = null;

            const selectOrPlace = () => {
              if (placedIds.includes(shId)) return;
              placeShell(shId, 0);
            };

            shEl.addEventListener('keydown', (ev) => {
              if (ev.key === 'Enter' || ev.key === ' ') {
                ev.preventDefault();
                selectOrPlace();
              }
            });

            shEl.addEventListener('pointerdown', (ev) => {
              if (placedIds.includes(shId)) return;
              if (ev.button !== undefined && ev.button !== 0 && ev.pointerType === 'mouse') return;
              ev.preventDefault();
              dragState = {
                pointerId: ev.pointerId,
                startX: ev.clientX,
                startY: ev.clientY,
                lastX: ev.clientX,
                velX: 0,
                moved: false
              };
              shEl.setAttribute('data-dragging', 'true');
              try {
                shEl.setPointerCapture(ev.pointerId);
              } catch (_) {
                /* Ignore */
              }
            });

            shEl.addEventListener('pointermove', (ev) => {
              if (!dragState || dragState.pointerId !== ev.pointerId) return;
              dragState.velX = ev.clientX - dragState.lastX;
              dragState.lastX = ev.clientX;
              if (!dragState.moved && Math.hypot(ev.clientX - dragState.startX, ev.clientY - dragState.startY) > 10) {
                dragState.moved = true;
                selectedShellId = shId;
                ctx.playPickup();
              }
              if (dragState.moved) {
                const pt = getSvgPoint(svg, ev.clientX, ev.clientY);
                shEl.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ') scale(1.26)');
                if (physicsInst) {
                  physicsInst.setDragMagnet(placedIds.length, pt.y <= 246 ? pt : null);
                }
              }
            });

            const finish = (ev) => {
              if (!dragState || dragState.pointerId !== ev.pointerId) return;
              const moved = dragState.moved;
              const vx = dragState.velX;
              dragState = null;
              shEl.setAttribute('data-dragging', 'false');
              try {
                shEl.releasePointerCapture(ev.pointerId);
              } catch (_) {
                /* Ignore */
              }
              if (physicsInst) physicsInst.setDragMagnet(placedIds.length, null);
              if (!moved) {
                selectOrPlace();
                return;
              }
              const pt = getSvgPoint(svg, ev.clientX, ev.clientY);
              if (pt.y <= 248) {
                placeShell(shId, vx * 0.35);
              } else {
                const origIdx = Number(shId.replace('shell-', '')) || 0;
                const trayXs = cfg.count === 1 ? [230] : cfg.count === 2 ? [150, 310] : [100, 230, 360];
                shEl.setAttribute('transform', 'translate(' + (trayXs[origIdx] || 230) + ' 332) scale(1.26)');
                ctx.setFeedback('idle', 'اسحب الصدفة فوق الخيط بالأعلى أو المسها مباشرة.');
              }
            };
            shEl.addEventListener('pointerup', finish);
            shEl.addEventListener('pointercancel', finish);
          });

          if (cordZone) {
            cordZone.addEventListener('click', () => {
              if (selectedShellId && !placedIds.includes(selectedShellId)) {
                placeShell(selectedShellId, 0);
              }
            });
          }

          syncStep0Controls();

          if (speakPrompt) {
            ctx.speakAuto(prompt);
            if (placedIds.length < cfg.count) {
              ctx.setFeedback('idle', 'المس الصدفة أو اسحبها إلى الخيط لتُثقب وتُعلّق عليه.');
            }
          }
        }

        function renderStep1(speakPrompt) {
          destroyTracer();
          destroyPhysics();
          const prompt = symbolConfirmed
            ? 'اقرأ العدد: ' + cfg.count + ' (' + wordInfo.ar + ')'
            : 'كم صدفة في عقدك؟ اختر العدد المناسب ثم اضغط «تحقّق».';
          ctx.setPrompt(prompt, symbolConfirmed ? 'العدد ' + wordInfo.plain : prompt, {
            stepIndex: 1,
            totalSteps: 3,
            stepLabel: '2 · العدد والقراءة'
          });

          const revealHtml = symbolConfirmed
            ? '<div class="g1n-word-reveal">' +
              '<span class="g1n-word-num"><bdi dir="ltr">' +
              cfg.count +
              '</bdi></span>' +
              '<span class="g1n-word-ar">' +
              wordInfo.ar +
              '</span>' +
              '<button type="button" class="g1-btn g1n-tool-btn g1n-interactive" id="g1n-shell-read-btn">اسمع القراءة</button>' +
              '</div>'
            : '<div id="g1n-shell-cards">' +
              renderNumCardsHtml(cardOrder, chosenNum, choiceStateMap) +
              '</div>';

          ctx.stageEl.setAttribute('data-scene-kind', 'warm');
          ctx.stageEl.innerHTML =
            '<div class="g1n-scene-wrap">' +
            global.G1N123Art.renderShellNecklaceScene(cfg.count, cfg.color, placedIds) +
            '</div>' +
            '<div class="g1n-stage-tray">' +
            revealHtml +
            '</div>';

          const step1Svg = ctx.stageEl.querySelector('#g1n-shell-svg');
          if (step1Svg) {
            physicsInst = attachShellCordPhysics(step1Svg, placedIds);
          }

          if (symbolConfirmed) {
            const readBtn = ctx.stageEl.querySelector('#g1n-shell-read-btn');
            if (readBtn) {
              readBtn.addEventListener('click', () => {
                ctx.speakNow(wordInfo.plain);
              });
            }
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'متابعة',
              disabled: false,
              onClick: () => {
                subStep = 2;
                persistSub();
                renderStep2(true);
              }
            });
          } else {
            ctx.stageEl.querySelectorAll('[data-num-choice]').forEach((btn) => {
              btn.addEventListener('click', () => {
                chosenNum = Number(btn.dataset.numChoice);
                choiceStateMap = {};
                renderStep1(false);
                ctx.setFeedback('idle', 'اضغط «تحقّق» لفحص اختيارك.');
              });
            });
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: chosenNum === null,
              onClick: handleSymbolCheck
            });
          }

          if (speakPrompt) {
            ctx.speakAuto(symbolConfirmed ? wordInfo.plain : prompt);
            if (!symbolConfirmed) {
              ctx.setFeedback('idle', 'عدّ الأصداف على الخيط واختر العدد المطابق.');
            }
          }
        }

        function handleSymbolCheck() {
          if (chosenNum === null) return;
          if (chosenNum === cfg.count) {
            symbolConfirmed = true;
            persistSub();
            ctx.playSuccess();
            renderStep1(false);
            ctx.setFeedback('correct', 'رائع! العدد هو ' + cfg.count + ' ويُقرأ: ' + wordInfo.ar + '.', {
              speak: true
            });
          } else {
            wrongSymbolCount += 1;
            choiceStateMap = { [chosenNum]: 'wrong' };
            renderStep1(false);
            ctx.playHint();
            if (wrongSymbolCount === 1) {
              ctx.setFeedback('hint', 'عدّ الأصداف على الخيط مرة أخرى بهدوء.', { speak: true });
            } else {
              usedHelp = true;
              ctx.setFeedback(
                'hint',
                'انظر إلى كل صدفة على الخيط وعدّها بصوت هادئ، ثم اختر العدد الصحيح.',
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

        function renderStep2(speakPrompt) {
          destroyTracer();
          destroyPhysics();
          ctx.stageEl.setAttribute('data-scene-kind', 'default');
          const prompt = 'مرّر قلمك على العدد ' + cfg.count + ' من النقطة الزرقاء.';
          ctx.setPrompt(prompt, prompt, {
            stepIndex: 2,
            totalSteps: 3,
            stepLabel: '3 · اكتب العدد'
          });
          ctx.stageEl.innerHTML = '<div class="g1n-stage-body" id="g1n-shell-tracer-slot"></div>';
          const slot = ctx.stageEl.querySelector('#g1n-shell-tracer-slot');

          tracerInst = (global.G1DigitTracer || global.G1N123Tracer).mount(slot, {
            digit: cfg.count,
            tier: 'guided',
            onStrokeChange(info) {
              if (traceSolved) return;
              ctx.setPrimaryAction({
                mode: 'check',
                label: 'تحقّق',
                disabled: !info.hasInk,
                onClick: handleTraceCheck
              });
            },
            onDemo() {
              ctx.setFeedback('idle', 'تابع النقطة المضيئة، ثم ارسم مثلها على المسار.');
            }
          });

          if (traceSolved) {
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'متابعة',
              disabled: false,
              onClick: () => ctx.goNext()
            });
          } else {
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: true,
              onClick: handleTraceCheck
            });
          }

          if (speakPrompt) {
            ctx.speakAuto(prompt);
            ctx.setFeedback('idle', 'ابدأ من النقطة الزرقاء واتبع السهم، أو اضغط «شاهد الحركة».');
          }
        }

        function handleTraceCheck() {
          if (!tracerInst) return;
          const res = tracerInst.evaluate();
          if (res.ok) {
            traceSolved = true;
            ctx.playSuccess();
            ctx.setFeedback('correct', res.message, { speak: true });
            ctx.markSlideCompleted({
              independent: !usedHelp && !res.usedHelp,
              assisted: usedHelp || Boolean(res.usedHelp)
            });
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'متابعة',
              disabled: false,
              onClick: () => ctx.goNext()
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
                ctx.setFeedback('idle', 'شاهد الحركة ثم اكتب العدد من النقطة الزرقاء.');
                ctx.setPrimaryAction({
                  mode: 'check',
                  label: 'تحقّق',
                  disabled: true,
                  onClick: handleTraceCheck
                });
              }
            });
          }
        }

        if (subStep === 0) renderStep0(true);
        else if (subStep === 1) renderStep1(true);
        else renderStep2(true);

        return () => {
          destroyTracer();
          destroyPhysics();
        };
      }
    };
  }

  /* ========================================================================
     TEMPLATE 3: Ant Teacher («أنت معلّم النملة» — Screen 7: أتحدث + أستمع وأختار)
     Strictly separates oral participation from auto-graded listening checks!
     ======================================================================== */
  function createAntTeacherScreen() {
    const ORAL_CARDS = [1, 2, 3];
    const LISTEN_ROUNDS = [
      { target: 2, order: [3, 2, 1] },
      { target: 3, order: [1, 3, 2] },
      { target: 1, order: [2, 1, 3] }
    ];

    return {
      id: 'g1_n123_s07_ant_talk',
      title: 'أتحدث: أنت معلّم النملة',
      mount(ctx) {
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        /* Steps 0..2 = Oral reading cards 1,2,3; Steps 3..5 = Listening rounds 0,1,2 */
        let stepIdx = Math.max(0, Math.min(5, Number(savedData.stepIdx) || 0));
        let oralPracticed = new Set(Array.isArray(savedData.oralPracticed) ? savedData.oralPracticed : []);
        let listeningSolved = new Set(Array.isArray(savedData.listeningSolved) ? savedData.listeningSolved : []);
        let chosenNum = null;
        let choiceStateMap = {};
        let roundSolved = false;
        let roundErrors = 0;
        let usedHelp = Boolean(saved && saved.assisted);
        let showedModel = false;

        function persist() {
          ctx.updateSlideData({
            stepIdx,
            oralPracticed: Array.from(oralPracticed),
            listeningSolved: Array.from(listeningSolved)
          });
        }

        function renderOralStep(speakPrompt) {
          const digit = ORAL_CARDS[stepIdx];
          const w = NUM_WORDS[digit];
          const prompt = 'اقرأ هذا العدد للنملة بصوتك.';
          ctx.setPrompt(prompt, 'تقول النملة: اقرأ لي هذا العدد', {
            stepIndex: stepIdx,
            totalSteps: 6,
            stepLabel: 'أتحدث ' + (stepIdx + 1) + ' من 3'
          });

          ctx.stageEl.innerHTML =
            '<div class="g1n-ant-layout">' +
            '<div class="g1n-ant-stage-row">' +
            global.G1N123Art.renderAntMascotSVG({ speaking: showedModel }) +
            '<div class="g1n-ant-bubble">اقرأ لي هذا العدد</div>' +
            '</div>' +
            '<div class="g1n-big-flashcard" aria-label="بطاقة العدد ' +
            digit +
            '">' +
            global.G1N123Art.renderTextbookNumeralSVG(digit, {
              className: 'g1n-big-flashcard-svg',
              showLines: true
            }) +
            (showedModel
              ? '<span class="g1n-word-ar">' + w.ar + '</span>'
              : '<span class="g1n-step-label">اقرأه بصوتك أولًا، ثم استمع للمقارنة</span>') +
            '</div>' +
            '<button type="button" class="g1-btn g1n-tool-btn g1n-interactive" id="g1n-ant-model-btn">اسمع نموذج النطق للمقارنة</button>' +
            '</div>';

          const modelBtn = ctx.stageEl.querySelector('#g1n-ant-model-btn');
          if (modelBtn) {
            modelBtn.addEventListener('click', () => {
              showedModel = true;
              oralPracticed.add(digit);
              persist();
              renderOralStep(false);
              ctx.speakNow(w.plain);
              ctx.setFeedback('idle', 'قارن قراءتك مع النطق: ' + w.ar + '. عند الجاهزية اضغط «متابعة».');
            });
          }

          /* Note: Advancing oral step records participation ONLY, never auto-graded reading mastery! */
          ctx.setPrimaryAction({
            mode: 'continue',
            label: 'متابعة',
            disabled: false,
            onClick: () => {
              oralPracticed.add(digit);
              showedModel = false;
              stepIdx += 1;
              persist();
              if (stepIdx < 3) {
                renderOralStep(true);
              } else {
                renderListenStep(true);
              }
            }
          });

          if (speakPrompt) {
            ctx.speakAuto('اقرأ لي هذا العدد');
            ctx.setFeedback('idle', 'اقرأ العدد بصوت واضح، ويمكنك سماع النموذج للمقارنة.');
          }
        }

        function renderListenStep(speakPrompt) {
          const rIdx = stepIdx - 3;
          const round = LISTEN_ROUNDS[rIdx];
          const w = NUM_WORDS[round.target];
          const prompt = 'استمع للنملة واختر بطاقة العدد الذي تنطقه.';
          ctx.setPrompt(prompt, 'استمع واختر العدد: ' + w.plain, {
            stepIndex: stepIdx,
            totalSteps: 6,
            stepLabel: 'أستمع وأختار ' + (rIdx + 1) + ' من 3'
          });

          ctx.stageEl.innerHTML =
            '<div class="g1n-ant-layout">' +
            '<div class="g1n-ant-stage-row">' +
            global.G1N123Art.renderAntMascotSVG({ speaking: true }) +
            '<div class="g1n-ant-bubble">' +
            '<span>اختر العدد: </span><strong>' +
            w.ar +
            '</strong>' +
            '</div>' +
            '</div>' +
            '<button type="button" class="g1-btn g1n-tool-btn g1n-interactive" id="g1n-ant-replay">أعد سماع الصوت</button>' +
            '<div id="g1n-ant-choices">' +
            renderNumCardsHtml(round.order, chosenNum, choiceStateMap) +
            '</div>' +
            '</div>';

          const replayBtn = ctx.stageEl.querySelector('#g1n-ant-replay');
          if (replayBtn) {
            replayBtn.addEventListener('click', () => {
              ctx.speakNow(w.plain);
            });
          }

          ctx.stageEl.querySelectorAll('[data-num-choice]').forEach((btn) => {
            btn.addEventListener('click', () => {
              if (roundSolved) return;
              chosenNum = Number(btn.dataset.numChoice);
              choiceStateMap = {};
              renderListenStep(false);
              ctx.setFeedback('idle', 'اضغط «تحقّق» لفحص اختيارك.');
            });
          });

          if (roundSolved) {
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'متابعة',
              disabled: false,
              onClick: () => {
                roundSolved = false;
                chosenNum = null;
                choiceStateMap = {};
                roundErrors = 0;
                if (stepIdx < 5) {
                  stepIdx += 1;
                  persist();
                  renderListenStep(true);
                } else {
                  ctx.goNext();
                }
              }
            });
          } else {
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: chosenNum === null,
              onClick: handleListenCheck
            });
          }

          if (speakPrompt) {
            ctx.speakAuto('اختر العدد ' + w.plain);
            ctx.setFeedback('idle', 'استمع للنملة، ثم اختر بطاقة العدد واضغط «تحقّق».');
          }
        }

        function handleListenCheck() {
          const rIdx = stepIdx - 3;
          const round = LISTEN_ROUNDS[rIdx];
          if (chosenNum === null) return;
          if (chosenNum === round.target) {
            roundSolved = true;
            choiceStateMap = { [chosenNum]: 'correct' };
            listeningSolved.add(rIdx);
            persist();
            ctx.playSuccess();
            renderListenStep(false);
            ctx.setFeedback(
              'correct',
              'أحسنت! اخترت البطاقة الصحيحة للعدد ' + NUM_WORDS[round.target].ar + '.',
              { speak: true }
            );
            if (listeningSolved.size >= LISTEN_ROUNDS.length) {
              ctx.markSlideCompleted({
                independent: !usedHelp,
                assisted: usedHelp,
                extra: {
                  oralParticipationOnly: true,
                  oralCardsPracticed: oralPracticed.size,
                  listeningAutoGraded: true
                }
              });
            }
          } else {
            roundErrors += 1;
            choiceStateMap = { [chosenNum]: 'wrong' };
            renderListenStep(false);
            ctx.playHint();
            if (roundErrors === 1) {
              ctx.setFeedback('hint', 'استمع للعدد مرة أخرى ثم جرّب بطاقة مختلفة.', { speak: true });
            } else {
              usedHelp = true;
              ctx.setFeedback(
                'hint',
                'تلميح: العدد المطلوب هو «' + NUM_WORDS[round.target].ar + '». أعد الاستماع واختره.',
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
                renderListenStep(false);
                ctx.speakNow(NUM_WORDS[round.target].plain);
                ctx.setFeedback('idle', 'اختر بطاقة العدد ثم اضغط «تحقّق».');
              }
            });
          }
        }

        if (stepIdx < 3) renderOralStep(true);
        else renderListenStep(true);

        return () => {};
      }
    };
  }

  global.G1N123Templates1 = {
    NUM_WORDS,
    getSvgPoint,
    renderNumCardsHtml,
    createButterflyScreen,
    createShellScreen,
    createAntTeacherScreen
  };
})(window);
