/* ==========================================================================
   Grade 1 Unit 0 Lesson 5: Templates Part 1
   - Helpers & TimerBag access
   - Slide 1: Concrete Warm-Up (5 + 1 -> 6 before numeral symbol)
   - Slides 2-4: Explore Mixed 21 Cars (6 red, 7 green, 8 blue)
       * Phone: full 3x7 preview + row switcher + single 4+3 row drill (no color grouping)
       * Desktop >=768px: full 3x7 interactive mixed scene
       * Stationary during counting, no double counting, preserved counts across rows
   - Slides 5-7: Learn 6, 7, 8 (stars count + textbook stroke writing)
   - Slide 12: Problem Solving p. 17 (6 slots: 2 prefilled + add 4 smiling faces)
   ========================================================================== */

(function attachG1Lesson5Part1(global) {
  'use strict';

  const ART = () => global.G1Lesson5Art;
  const DEFAULT_NUM_WORDS = {
    0: { ar: 'صِفْرٌ', plain: 'صفر' },
    1: { ar: 'واحِدٌ', plain: 'واحد' },
    2: { ar: 'اثْنانِ', plain: 'اثنان' },
    3: { ar: 'ثَلاثَةٌ', plain: 'ثلاثة' },
    4: { ar: 'أَرْبَعَةٌ', plain: 'أربعة' },
    5: { ar: 'خَمْسَةٌ', plain: 'خمسة' },
    6: { ar: 'سِتَّةٌ', plain: 'ستة' },
    7: { ar: 'سَبْعَةٌ', plain: 'سبعة' },
    8: { ar: 'ثَمانِيَةٌ', plain: 'ثمانية' },
    9: { ar: 'تِسْعَةٌ', plain: 'تسعة' },
    10: { ar: 'عَشَرَةٌ', plain: 'عشرة' }
  };

  function createTimerBag() {
    if (global.G1TimerBag && typeof global.G1TimerBag.create === 'function') {
      return global.G1TimerBag.create();
    }
    const timers = new Set();
    const rafs = new Set();
    const unsubs = [];
    const cleanups = [];
    return {
      setTimeout(fn, ms) {
        const id = global.setTimeout(() => {
          timers.delete(id);
          fn();
        }, ms);
        timers.add(id);
        return id;
      },
      requestAnimationFrame(fn) {
        const id = global.requestAnimationFrame((t) => {
          rafs.delete(id);
          fn(t);
        });
        rafs.add(id);
        return id;
      },
      on(target, type, fn, opts) {
        if (!target || typeof target.addEventListener !== 'function') return () => {};
        target.addEventListener(type, fn, opts);
        const off = () => target.removeEventListener(type, fn, opts);
        unsubs.push(off);
        return off;
      },
      addCleanup(fn) {
        if (typeof fn === 'function') cleanups.push(fn);
      },
      reset() {
        timers.forEach((id) => global.clearTimeout(id));
        timers.clear();
        rafs.forEach((id) => global.cancelAnimationFrame(id));
        rafs.clear();
        while (unsubs.length) {
          try {
            unsubs.pop()();
          } catch (_) {}
        }
        while (cleanups.length) {
          try {
            cleanups.pop()();
          } catch (_) {}
        }
      },
      clear() {
        this.reset();
      }
    };
  }

  function isReducedMotion() {
    return Boolean(global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  /* ========================================================================
     SLIDE 1: Warm-Up (5 items + add 1 item -> visually 6 BEFORE numeral)
     ======================================================================== */
  function buildWarmupSixSlide() {
    return {
      id: 'l5_warmup_six_concrete',
      title: 'التهيئة: خمسةٌ وواحدٌ ستّةٌ',
      mount(ctx) {
        const bag = createTimerBag();
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        let solved = Boolean(
          saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted')
        );
        let stageStep = solved ? 1 : Number(savedData.stageStep) === 1 ? 1 : 0;
        let addedSixth = solved || Boolean(savedData.addedSixth) || stageStep === 1;

        const scaffold = global.G1CountScaffoldActivity.createScaffoldController(ctx, {
          id: 'l5_warmup_six_concrete',
          minVal: 0,
          maxVal: 10,
          choiceOrder: [5, 6, 7, 8],
          words: DEFAULT_NUM_WORDS,
          helperTitle: 'عُدّ المكعبات: 5 صفراء ثم 1 أخضر = سِتَّةٌ.',
          helperTokens: '<span class="g1z-helper-token"><bdi dir="ltr">5 + 1 = 6</bdi></span>'
        });

        function persist(extra) {
          scaffold.persist(Object.assign({ stageStep, addedSixth }, extra || {}));
        }

        function createWarmupPhysics(svgEl) {
          const cradle = svgEl.querySelector('#g1n5-warmup-tray-cradle');
          const sparksLayer = svgEl.querySelector('#g1n5-warmup-sparks');
          const amberEls = Array.from(svgEl.querySelectorAll('.g1n5-wu-amber'));
          const amberOrig = [
            { x: 46, y: 54 },
            { x: 94, y: 54 },
            { x: 142, y: 54 },
            { x: 190, y: 54 },
            { x: 238, y: 54 }
          ];
          const TARGET_X = 138;
          const FLOOR_Y = 112;
          const REST_X = 298;
          const REST_Y = 106;
          const LEFT_WALL = 38;
          const RIGHT_WALL = 238;

          let disposed = false;
          let rafScheduled = false;
          let lastTime = 0;
          bag.addCleanup(() => {
            disposed = true;
            body = null;
          });
          let trayY = 0;
          let trayVy = 0;
          let trayTilt = 0;
          let trayTiltV = 0;
          const amberY = [0, 0, 0, 0, 0];
          const amberVy = [0, 0, 0, 0, 0];
          const splashes = [];
          let body = null;

          function clamp(v, lo, hi) {
            return Math.max(lo, Math.min(hi, v));
          }

          function spawnSplash(cx, cy) {
            if (!sparksLayer) return;
            const ns = 'http://www.w3.org/2000/svg';
            const g = svgEl.ownerDocument.createElementNS(ns, 'g');
            const ring = svgEl.ownerDocument.createElementNS(ns, 'ellipse');
            ring.setAttribute('cx', cx.toFixed(1));
            ring.setAttribute('cy', cy.toFixed(1));
            ring.setAttribute('rx', '10');
            ring.setAttribute('ry', '4');
            ring.setAttribute('fill', 'none');
            ring.setAttribute('stroke', 'var(--g1n5-spark-gold)');
            ring.setAttribute('stroke-width', '2.2');
            g.appendChild(ring);

            const sparks = [];
            for (let i = 0; i < 6; i += 1) {
              const ang = (-Math.PI * 0.9) + (i / 5) * (Math.PI * 0.8);
              const spd = 2.1 + (i % 2) * 1.15;
              const dot = svgEl.ownerDocument.createElementNS(ns, 'circle');
              dot.setAttribute('r', i % 2 === 0 ? '3' : '2.3');
              dot.setAttribute('fill', i % 2 === 0 ? 'var(--g1n5-spark-gold)' : 'var(--g1n5-cube-new-hi)');
              dot.setAttribute('cx', cx.toFixed(1));
              dot.setAttribute('cy', (cy - 2).toFixed(1));
              g.appendChild(dot);
              sparks.push({ dot, x: cx, y: cy - 2, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 1.2 });
            }
            sparksLayer.appendChild(g);
            splashes.push({ g, ring, sparks, life: 0 });
          }

          function applyVisuals() {
            if (cradle) {
              if (Math.abs(trayY) > 0.05 || Math.abs(trayTilt) > 0.05) {
                cradle.setAttribute(
                  'transform',
                  'translate(0 ' + trayY.toFixed(2) + ') rotate(' + trayTilt.toFixed(2) + ' 138 82)'
                );
              } else {
                cradle.removeAttribute('transform');
              }
            }
            for (let i = 0; i < amberEls.length; i += 1) {
              const p = amberOrig[i];
              amberEls[i].setAttribute('transform', 'translate(' + p.x + ' ' + (p.y + amberY[i]).toFixed(2) + ')');
            }
            if (body && body.el) {
              body.el.setAttribute('transform', 'translate(' + body.x.toFixed(1) + ' ' + body.y.toFixed(1) + ')');
              const inner = body.el.querySelector('.g1n5-cube-inner');
              if (inner) {
                const sx = (body.scale * (1 + body.squash)).toFixed(3);
                const sy = (body.scale * (1 - body.squash * 0.82)).toFixed(3);
                if (Math.abs(Number(sx) - 1) > 0.005 || Math.abs(Number(sy) - 1) > 0.005 || Math.abs(body.angle) > 0.2) {
                  inner.setAttribute('transform', 'rotate(' + body.angle.toFixed(1) + ') scale(' + sx + ' ' + sy + ')');
                } else {
                  inner.removeAttribute('transform');
                }
              }
              const shadow = body.el.querySelector('.g1n5-cube-shadow');
              if (shadow) {
                const lift = body.mode === 'drop' ? Math.max(0, FLOOR_Y - body.y) : 0;
                const shScale = Math.max(0.45, 1 - lift * 0.007);
                shadow.setAttribute('rx', (17 * shScale).toFixed(1));
                shadow.setAttribute('opacity', Math.max(0.22, 1 - lift * 0.01).toFixed(2));
              }
            }
          }

          function step(now) {
            rafScheduled = false;
            if (disposed) return;
            const dtMs = lastTime ? now - lastTime : 16.67;
            lastTime = now;
            const dt = clamp(dtMs / 16.67, 0.5, 1.85);

            trayVy += -0.22 * trayY * dt;
            trayVy *= Math.pow(0.76, dt);
            trayY = clamp(trayY + trayVy * dt, -8, 12);

            trayTiltV += -0.18 * trayTilt * dt;
            trayTiltV *= Math.pow(0.78, dt);
            trayTilt = clamp(trayTilt + trayTiltV * dt, -6, 6);

            let activeCount = Math.abs(trayY) > 0.08 || Math.abs(trayVy) > 0.08 || Math.abs(trayTilt) > 0.08 ? 1 : 0;

            for (let i = 0; i < amberY.length; i += 1) {
              amberVy[i] += -0.26 * amberY[i] * dt;
              amberVy[i] *= Math.pow(0.74, dt);
              amberY[i] = clamp(amberY[i] + amberVy[i] * dt, -8, 6);
              if (Math.abs(amberY[i]) > 0.06 || Math.abs(amberVy[i]) > 0.06) activeCount += 1;
            }

            if (body) {
              if (body.mode === 'return') {
                body.vx += (REST_X - body.x) * 0.22 * dt;
                body.vy += (REST_Y - body.y) * 0.22 * dt;
                body.vx *= Math.pow(0.74, dt);
                body.vy *= Math.pow(0.74, dt);
                body.x += body.vx * dt;
                body.y += body.vy * dt;
                body.angle *= Math.pow(0.76, dt);
                body.scale += (1 - body.scale) * 0.2 * dt;
                body.squash *= Math.pow(0.76, dt);

                if (Math.hypot(REST_X - body.x, REST_Y - body.y) < 0.6 && Math.hypot(body.vx, body.vy) < 0.2) {
                  body.x = REST_X;
                  body.y = REST_Y;
                  body.angle = 0;
                  body.scale = 1;
                  body.squash = 0;
                  applyVisuals();
                  body = null;
                } else {
                  activeCount += 1;
                }
              } else {
                body.vy += 0.54 * dt;
                body.vx *= Math.pow(0.992, dt);
                body.x += body.vx * dt;
                body.y += body.vy * dt;
                body.angle += body.omega * dt;
                body.scale += (1 - body.scale) * 0.16 * dt;
                body.squash *= Math.pow(0.78, dt);

                if (body.y > 42) {
                  if (body.x < LEFT_WALL) {
                    body.x = LEFT_WALL;
                    body.vx = Math.abs(body.vx) * 0.42 + 0.4;
                    body.omega += 1.5;
                  } else if (body.x > RIGHT_WALL) {
                    body.x = RIGHT_WALL;
                    body.vx = -Math.abs(body.vx) * 0.42 - 0.4;
                    body.omega -= 1.5;
                  }
                }

                if (body.y >= FLOOR_Y) {
                  const impact = body.vy;
                  body.y = FLOOR_Y;
                  if (impact > 1.2) {
                    body.vy = -impact * 0.34;
                    body.squash = Math.min(0.22, impact * 0.024);
                    trayVy += Math.min(4.6, impact * 0.45);
                    trayTiltV += ((body.x - TARGET_X) / 56) * Math.min(3.4, impact * 0.38);
                    if (!body.bouncedOnce) {
                      body.bouncedOnce = true;
                      for (let i = 0; i < amberVy.length; i += 1) {
                        const dist = Math.abs(amberOrig[i].x - TARGET_X);
                        amberVy[i] = -(2.4 - Math.min(1.6, dist * 0.012));
                      }
                      spawnSplash(body.x, FLOOR_Y + 14);
                      ctx.playSoftDrop();
                    }
                  } else {
                    body.vy = 0;
                  }
                  body.vx += (TARGET_X - body.x) * 0.095 * dt;
                  body.vx *= Math.pow(0.74, dt);
                  body.omega *= Math.pow(0.62, dt);
                  body.angle += (0 - body.angle) * 0.26 * dt;
                } else {
                  body.vx += (TARGET_X - body.x) * 0.025 * dt;
                  body.omega *= Math.pow(0.92, dt);
                }

                if (
                  Math.abs(body.vy) > 0.18 ||
                  Math.abs(body.vx) > 0.12 ||
                  Math.abs(FLOOR_Y - body.y) > 0.5 ||
                  Math.abs(TARGET_X - body.x) > 0.8 ||
                  Math.abs(body.angle) > 0.4 ||
                  body.squash > 0.01
                ) {
                  activeCount += 1;
                } else {
                  body.x = TARGET_X;
                  body.y = FLOOR_Y;
                  body.angle = 0;
                  body.scale = 1;
                  body.squash = 0;
                  applyVisuals();
                  body = null;
                }
              }
            }

            for (let i = splashes.length - 1; i >= 0; i -= 1) {
              const sp = splashes[i];
              sp.life += 0.072 * dt;
              if (sp.life >= 1) {
                if (sp.g.parentNode) sp.g.parentNode.removeChild(sp.g);
                splashes.splice(i, 1);
                continue;
              }
              activeCount += 1;
              sp.ring.setAttribute('rx', (10 + sp.life * 26).toFixed(1));
              sp.ring.setAttribute('ry', (4 + sp.life * 7).toFixed(1));
              sp.ring.setAttribute('opacity', ((1 - sp.life) * 0.88).toFixed(2));
              for (let k = 0; k < sp.sparks.length; k += 1) {
                const pt = sp.sparks[k];
                pt.vy += 0.22 * dt;
                pt.x += pt.vx * dt;
                pt.y += pt.vy * dt;
                pt.dot.setAttribute('cx', pt.x.toFixed(1));
                pt.dot.setAttribute('cy', pt.y.toFixed(1));
                pt.dot.setAttribute('opacity', ((1 - sp.life) * 0.92).toFixed(2));
              }
            }

            applyVisuals();
            if (activeCount > 0 || splashes.length > 0) {
              wake();
            } else {
              trayY = 0;
              trayTilt = 0;
              applyVisuals();
            }
          }

          function wake() {
            if (disposed || rafScheduled) return;
            rafScheduled = true;
            lastTime = 0;
            bag.requestAnimationFrame(step);
          }

          return {
            launchDrop(el, dropMeta) {
              if (!el) return;
              const fromDrag = Boolean(dropMeta && dropMeta.fromDrag);
              let startX = REST_X;
              let startY = REST_Y - 6;
              let vx = 0;
              let vy = 0;
              let angle = 0;
              let omega = 0;
              let scale = 1.06;

              if (fromDrag) {
                startX = clamp(Number(dropMeta.x) || TARGET_X, LEFT_WALL, 310);
                startY = clamp(Number(dropMeta.y) || 70, 22, FLOOR_Y - 6);
                vx = clamp((Number(dropMeta.vx) || 0) * 0.44, -5.5, 5.5) + (TARGET_X - startX) * 0.085;
                vy = clamp((Number(dropMeta.vy) || 1.4) * 0.36, -3.2, 4.8);
                angle = clamp(Number(dropMeta.angle) || vx * 1.5, -22, 22);
                omega = vx * 0.85;
              } else {
                const frames = 22;
                vx = (TARGET_X - REST_X) / frames;
                vy = (FLOOR_Y - startY - 0.5 * 0.54 * frames * frames) / frames;
                angle = -10;
                omega = 1.15;
              }

              body = {
                el,
                mode: 'drop',
                x: startX,
                y: startY,
                vx,
                vy,
                angle,
                omega,
                scale,
                squash: 0,
                bouncedOnce: false
              };
              applyVisuals();
              wake();
            },
            launchReturn(el, fromX, fromY) {
              if (!el) return;
              body = {
                el,
                mode: 'return',
                x: clamp(Number(fromX) || REST_X, 18, 326),
                y: clamp(Number(fromY) || REST_Y, 18, 146),
                vx: 0,
                vy: 0,
                angle: 0,
                omega: 0,
                scale: 1.05,
                squash: 0.08,
                bouncedOnce: false
              };
              applyVisuals();
              wake();
            }
          };
        }

        function render(speakPrompt) {
          bag.reset();
          ctx.setSteps(2, stageStep);
          ctx.setStageSceneKind('default');

          if (stageStep === 0) {
            const pText = 'تَهْيِئَةٌ: أَمامَنا 5 مُكَعَّباتٍ، احْمِلِ الْمُكَعَّبَ السّادِسَ وَضَعْهُ مَعَها لِتَرى كَيْفَ يَتَغَيَّرُ الْمَجْموعُ:';
            ctx.setPrompt(pText, { speak: speakPrompt, speakText: pText });
            let selectedCube = false;

            ctx.stageEl.innerHTML =
              '<div class="g1n5-stack">' +
              '<div class="g1n5-top-bar">' +
              '<span class="g1n5-target-chip" id="g1n5-warmup-top-chip">المجموعة الآن: <bdi dir="ltr">' + (addedSixth ? '6' : '5') + '</bdi> (' +
              (addedSixth ? 'خَمْسَةٌ وَواحِدٌ صارتْ سِتَّةً' : 'خَمْسَةٌ في الصِّينِيَّةِ') + ')</span>' +
              '</div>' +
              '<div class="g1z-scene-box" id="g1n5-warmup-scene">' +
              ART().renderWarmupSceneSvg({ addedSixth, selected: false }) +
              '</div>' +
              '<div class="g1n5-count-pill" id="g1n5-warmup-bot-pill">' +
              (addedSixth
                ? 'أصبحت المجموعة ستّة عناصر متكاملة'
                : 'اسحب المكعب الأخضر أو اضغطه ثم ضعه في الصينية') +
              '</div>' +
              '</div>';

            const warmupSvg = ctx.stageEl.querySelector('.g1n5-warmup-svg');
            const physics = warmupSvg ? createWarmupPhysics(warmupSvg) : null;

            function applyWarmupAddedUi() {
              const topChip = ctx.stageEl.querySelector('#g1n5-warmup-top-chip');
              if (topChip) {
                topChip.innerHTML = 'المجموعة الآن: <bdi dir="ltr">6</bdi> (خَمْسَةٌ وَواحِدٌ صارتْ سِتَّةً)';
              }
              const botPill = ctx.stageEl.querySelector('#g1n5-warmup-bot-pill');
              if (botPill) botPill.textContent = 'أصبحت المجموعة ستّة عناصر متكاملة';
              ctx.setFeedback('correct', 'رائع! خمسةٌ ومعها واحدٌ صارتْ سِتَّةً. والآن لنتعرّف رمز هذا العدد.');
              ctx.setPrimaryAction({
                mode: 'continue',
                label: 'اكتشف الرمز',
                disabled: false,
                onClick() {
                  stageStep = 1;
                  persist();
                  ctx.playStepHop(1);
                  render(true);
                }
              });
            }

            function triggerAdd(dropMeta, viaKeyboard) {
              if (addedSixth) return;
              addedSixth = true;
              selectedCube = false;
              persist();
              ctx.playDrop();
              ctx.speakNow('خمسة وواحد صارت ستة');
              applyWarmupAddedUi();

              const sixthEl = ctx.stageEl.querySelector('#g1n5-warmup-sixth-pos');
              const dropZoneEl = ctx.stageEl.querySelector('#g1n5-warmup-drop-zone');
              const cueRect = ctx.stageEl.querySelector('#g1n5-warmup-slot-cue');
              const cuePlus = ctx.stageEl.querySelector('#g1n5-warmup-slot-plus');

              if (dropZoneEl) {
                dropZoneEl.removeAttribute('tabindex');
                dropZoneEl.removeAttribute('role');
                dropZoneEl.setAttribute('data-hover', 'false');
                dropZoneEl.setAttribute('aria-hidden', 'true');
              }
              if (cueRect) cueRect.setAttribute('opacity', '0');
              if (cuePlus) cuePlus.setAttribute('opacity', '0');

              if (!sixthEl || !physics || isReducedMotion()) {
                render(false);
              } else {
                sixthEl.removeAttribute('tabindex');
                sixthEl.removeAttribute('role');
                sixthEl.setAttribute('data-selected', 'false');
                sixthEl.setAttribute('aria-hidden', 'true');
                physics.launchDrop(sixthEl, dropMeta);
              }

              if (viaKeyboard) {
                const cta = ctx.stageEl.ownerDocument.getElementById('g1n5-primary-btn');
                if (cta && !cta.disabled) cta.focus();
              }
            }

            if (!addedSixth && warmupSvg && global.G1SvgDragDrop && typeof global.G1SvgDragDrop.attach === 'function') {
              let lastDragSvgX = 298;
              let lastDragSvgY = 106;

              global.G1SvgDragDrop.attach(warmupSvg, {
                bag,
                itemSelector: '.g1n5-warmup-sixth',
                dropSelector: '.g1n5-warmup-drop',
                itemAttr: 'data-warmup-add',
                dragThreshold: 7,
                dragScale: 1.08,
                dragTilt: true,
                getSelected: () => (selectedCube ? 'true' : null),
                isDropped(svgPt, rect, clientX, clientY) {
                  if (svgPt) {
                    lastDragSvgX = svgPt.x;
                    lastDragSvgY = svgPt.y;
                  }
                  if (rect && clientX >= rect.left - 12 && clientX <= rect.right + 12 && clientY >= rect.top - 12 && clientY <= rect.bottom + 12) {
                    return true;
                  }
                  return Boolean(svgPt && svgPt.x >= 10 && svgPt.x <= 264 && svgPt.y >= 12 && svgPt.y <= 150);
                },
                onSelectItem(_id, viaKeyboard) {
                  if (addedSixth) return;
                  selectedCube = !selectedCube;
                  const cubeEl = warmupSvg.querySelector('#g1n5-warmup-sixth-pos');
                  const dropEl = warmupSvg.querySelector('#g1n5-warmup-drop-zone');
                  if (cubeEl) {
                    cubeEl.setAttribute('data-selected', String(selectedCube));
                    cubeEl.setAttribute('aria-pressed', String(selectedCube));
                  }
                  if (dropEl) {
                    dropEl.setAttribute('data-hover', String(selectedCube));
                  }
                  ctx.playPickup();
                  ctx.setFeedback(
                    selectedCube ? 'hint' : 'idle',
                    selectedCube
                      ? 'الآن اضغط داخل الصينية الخشبية لوضع المكعب السادس مع الخمسة!'
                      : 'اسحب المكعب الأخضر إلى الصينية أو اضغط الزر لإضافته.'
                  );
                  if (viaKeyboard && dropEl && selectedCube) {
                    dropEl.focus();
                  }
                },
                onDropItem(_id, viaKeyboard, dropMeta) {
                  triggerAdd(dropMeta, viaKeyboard);
                },
                onDragEnd() {
                  if (addedSixth) return;
                  ctx.playSoftDrop();
                  const cubeEl = warmupSvg.querySelector('#g1n5-warmup-sixth-pos');
                  if (physics && cubeEl && !isReducedMotion()) {
                    physics.launchReturn(cubeEl, lastDragSvgX, lastDragSvgY);
                  }
                  const msg = 'أفلتَ المكعب داخل الصينية الخشبية ليصبح المجموع ستة.';
                  ctx.setFeedback('hint', msg);
                  ctx.speakNow(msg);
                }
              });

              const dropZoneEl = warmupSvg.querySelector('#g1n5-warmup-drop-zone');
              if (dropZoneEl) {
                bag.on(dropZoneEl, 'click', () => {
                  if (addedSixth || selectedCube) return;
                  ctx.playHint();
                  const msg = 'اسحب المكعب الأخضر بيدك أو اضغطه أولًا ثم ضعه هنا.';
                  ctx.setFeedback('hint', msg);
                  ctx.speakNow(msg);
                });
              }
            }

            if (!addedSixth) {
              ctx.setFeedback('idle', 'اسحب المكعب الأخضر وضعه مع المجموعة داخل الصينية، أو اضغط الزر لإضافته.');
              ctx.setPrimaryAction({
                mode: 'check',
                label: 'أضف عنصرًا واحدًا',
                disabled: false,
                onClick: () => triggerAdd({ fromDrag: false }, false)
              });
            } else {
              ctx.setFeedback('correct', 'رائع! خمسةٌ ومعها واحدٌ صارتْ سِتَّةً. والآن لنتعرّف رمز هذا العدد.');
              ctx.setPrimaryAction({
                mode: 'continue',
                label: 'اكتشف الرمز',
                disabled: false,
                onClick() {
                  stageStep = 1;
                  persist();
                  ctx.playStepHop(1);
                  render(true);
                }
              });
            }
            return;
          }

          /* Stage 1: Now introduce symbol 6 after child saw 5+1 -> 6 */
          const symPrompt = 'هٰذا الرَّمْزُ يُعَبِّرُ عَنْ سِتَّةٍ (<bdi dir="ltr">6</bdi>): اخْتَرِ الْعَدَدَ 6 ثُمَّ تَحَقَّقْ:';
          ctx.setPrompt('هذا الرمز يعبّر عن ستة (6): اختر العدد 6 ثم تحقّق:', {
            speak: speakPrompt,
            speakText: 'هذا الرمز يعبّر عن ستة. اختر العدد ستة ثم تحقق'
          });

          const hasScaffold = Boolean(scaffold.state.visualHelperOpen || scaffold.state.guidedChoicesVisible);
          ctx.stageEl.innerHTML =
            '<div class="g1z-layout' + (hasScaffold ? ' has-scaffold' : '') + '">' +
            '<div class="g1n5-top-bar">' +
            '<span class="g1n5-target-chip">العدد الجديد: <bdi dir="ltr">6</bdi> · سِتَّةٌ</span>' +
            '<span class="g1n5-count-pill"><span>5</span> + <span>1</span> = <bdi dir="ltr">6</bdi></span>' +
            '</div>' +
            '<div class="g1z-scene-box">' +
            ART().renderWarmupSceneSvg({ addedSixth: true }) +
            '</div>' +
            scaffold.renderEntryHtml({ locked: solved }) +
            '</div>';

          scaffold.bindEntryEvents(ctx.stageEl, bag, {
            isLocked: () => solved,
            onChange: () => persist(),
            onHelp: () => {
              persist();
              ctx.setFeedback('hint', 'تذكّر: أضفنا 1 إلى 5 فأصبح المجموع سِتَّةً (6).');
            },
            onRender: (spk) => render(spk)
          });

          if (solved) {
            ctx.setFeedback('correct', 'ممتاز! عرفتَ أنَّ 5 ومعها 1 تساوي 6 (سِتَّةٌ).');
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'التالي',
              disabled: false,
              onClick: () => ctx.goNext()
            });
          } else {
            ctx.setFeedback('idle', 'حرّك العداد من 0 إلى 6 ثم اضغط تحقّق.');
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: scaffold.state.pickedVal === null,
              onClick() {
                scaffold.submitGuess(6, {
                  onCorrect() {
                    solved = true;
                    persist();
                    ctx.markSlideCompleted({
                      independent: !scaffold.state.usedHelp,
                      assisted: scaffold.state.usedHelp
                    });
                    ctx.playSuccess();
                    ctx.setFeedback('correct', 'أحسنت! هذا هو العدد سِتَّةٌ (6).');
                    ctx.speakNow('أحسنت! ستة');
                    ctx.setPrimaryAction({
                      mode: 'continue',
                      label: 'التالي',
                      disabled: false,
                      onClick: () => ctx.goNext()
                    });
                  },
                  onScaffoldError(_st, isErr2) {
                    persist();
                    ctx.playHint();
                    const msg = isErr2
                      ? 'استعن بالبطاقات المرشدة واختر 6.'
                      : 'عُدّ المكعبات الستة: 5 في الصف العلوي و1 في السفلي.';
                    ctx.setFeedback('hint', msg);
                    ctx.speakNow(msg);
                    render(false);
                  }
                });
              }
            });
          }
        }

        render(true);
        return () => bag.clear();
      }
    };
  }

  /* ========================================================================
     SLIDES 2-4: Explore p. 16 Mixed 21 Cars (6 red / 7 green / 8 blue)
     - Single unified mixed car grid: 3 cols (320px), 4 cols (380px+), 7 cols (768px+)
     - Zero row tabs, zero spoiled row totals, zero dual mini-map clutter
     - Direct tap-to-count auto-syncs selected count with the answer readout
     - Scroll-safe tap guard & 2-level non-spoiling error scaffolding
     ======================================================================== */
  function createCarsExploreSlide(cfg) {
    const targetColor = cfg.targetColor;
    const colorMeta = ART().CAR_COLOR_META[targetColor];
    const targetCount = colorMeta.total;

    return {
      id: cfg.id,
      title: cfg.title,
      mount(ctx) {
        const bag = createTimerBag();
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        let solved = Boolean(
          saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted')
        );
        let countedIds = Array.isArray(savedData.countedIds) ? savedData.countedIds.slice() : [];
        let entryDone = false;
        let tapCtrl = null;

        const scaffold = global.G1CountScaffoldActivity.createScaffoldController(ctx, {
          id: cfg.id,
          minVal: 0,
          maxVal: 10,
          choiceOrder: [5, 6, 7, 8],
          words: DEFAULT_NUM_WORDS,
          helperTitle: 'ابْحَثْ عَنْ سَيّارَةٍ ' + colorMeta.ar + '، وَالمَسْها كَيْ تَتَذَكَّرَ أَنَّكَ عَدَدْتَها.',
          helperTokens: ''
        });
        if (solved) {
          scaffold.state.pickedVal = targetCount;
        } else if (typeof savedData.pickedVal !== 'number' || !Number.isFinite(savedData.pickedVal)) {
          scaffold.state.pickedVal = countedIds.length;
        }

        function persist(extra) {
          scaffold.persist(Object.assign({ countedIds }, extra || {}));
        }

        function getHelperTokensHtml() {
          return (
            '<span class="g1z-helper-token">عَدَدْتَ الآنَ: <bdi dir="ltr" id="g1n5-helper-counted-' +
            cfg.id +
            '">' +
            String(countedIds.length) +
            '</bdi></span>'
          );
        }

        function buildStatusMessage(errFlag, customDiag) {
          if (solved) {
            return 'رائع! عدد السيارات ال' + colorMeta.ar + ' هو ' + String(targetCount) + '.';
          }
          if (errFlag && customDiag) return customDiag;
          if (scaffold.state.visualHelperOpen) {
            return scaffold.state.guidedChoicesVisible
              ? 'عُدَّ السيارات التي علّمتها، ثم اختر العدد المناسب من البطاقات.'
              : 'ابْحَثْ عَنْ سَيّارَةٍ ' + colorMeta.ar + ' مُضاءة، وَالمَسْها لعدّها.';
          }
          if (countedIds.length === targetCount) {
            return 'أحسنت! علّمتَ ' + String(countedIds.length) + ' سيارات ' + colorMeta.ar + ' — اضغط تحقّق الآن.';
          }
          if (countedIds.length > 0) {
            return 'عَدَدْتَ ' + String(countedIds.length) + ' — تابع لمس السيارات ال' + colorMeta.ar + ' ثم اضغط تحقّق.';
          }
          return 'المس كل سيارة ' + colorMeta.ar + ' لتعدّها، ثم اضغط تحقّق.';
        }

        function syncCarHelpersAndDialInPlace() {
          const countedPillNum = ctx.stageEl.querySelector('#g1n5-cars-tapped-num');
          if (countedPillNum) countedPillNum.textContent = String(countedIds.length);

          const helperCountNum = ctx.stageEl.querySelector('#g1n5-helper-counted-' + cfg.id);
          if (helperCountNum) helperCountNum.textContent = String(countedIds.length);

          const clearBtn = ctx.stageEl.querySelector('#g1n5-clear-cars-' + cfg.id);
          if (clearBtn) clearBtn.hidden = solved || countedIds.length === 0;

          const val = scaffold.state.pickedVal === null ? 0 : scaffold.state.pickedVal;
          const readout = ctx.stageEl.querySelector('#g1z-dial-readout-' + cfg.id);
          if (readout) {
            readout.setAttribute('aria-label', 'العدد المختار ' + String(val));
            const bdi = readout.querySelector('bdi');
            if (bdi) bdi.textContent = String(val);
            else readout.textContent = String(val);
          }
          const minusBtn = ctx.stageEl.querySelector('#g1z-dial-minus-' + cfg.id);
          const plusBtn = ctx.stageEl.querySelector('#g1z-dial-plus-' + cfg.id);
          if (minusBtn) minusBtn.disabled = solved || val <= 0;
          if (plusBtn) plusBtn.disabled = solved || val >= 10;

          ctx.stageEl.querySelectorAll('.g1n-num-card').forEach((cardBtn) => {
            const cVal = Number(cardBtn.getAttribute('data-num-choice'));
            const isSel = val === cVal;
            cardBtn.setAttribute('aria-pressed', String(isSel));
            cardBtn.setAttribute('data-selected', String(isSel));
            if (isSel) cardBtn.removeAttribute('aria-invalid');
          });

          const helperOpen = Boolean(scaffold.state.visualHelperOpen);
          ctx.stageEl.querySelectorAll('.g1n5-car-tile').forEach((tile) => {
            const id = tile.getAttribute('data-car-id');
            const color = tile.getAttribute('data-car-color');
            const isCounted = countedIds.indexOf(id) >= 0;
            const isTargetHalo = helperOpen && color === targetColor && !isCounted;
            tile.classList.toggle('is-helper-target', isTargetHalo);
            const ring = tile.querySelector('.g1n5-helper-car-ring');
            if (ring) ring.setAttribute('opacity', isTargetHalo ? '1' : '0');
          });
        }

        function runEntryWheelMotion() {
          if (entryDone || isReducedMotion()) {
            entryDone = true;
            return;
          }
          const carWraps = Array.from(ctx.stageEl.querySelectorAll('.g1n5-car-entry-wrap'));
          const wheelRots = Array.from(ctx.stageEl.querySelectorAll('.g1n5-car-wheel-rot'));
          if (!carWraps.length) {
            entryDone = true;
            return;
          }
          const travelPx = 14;
          const wheelR = 6.8;
          const start = global.performance.now();
          const dur = 400;

          function tick(now) {
            if (entryDone) return;
            const raw = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - raw, 3);
            const curDx = travelPx * (1 - eased);
            const rotDeg = (curDx / wheelR) * (180 / Math.PI);
            for (let i = 0; i < carWraps.length; i += 1) {
              carWraps[i].setAttribute('transform', 'translate(' + curDx.toFixed(1) + ' 0)');
            }
            for (let j = 0; j < wheelRots.length; j += 1) {
              wheelRots[j].setAttribute('transform', 'rotate(' + rotDeg.toFixed(1) + ')');
            }
            if (raw < 1) {
              bag.requestAnimationFrame(tick);
            } else {
              entryDone = true;
              for (let i = 0; i < carWraps.length; i += 1) {
                carWraps[i].removeAttribute('transform');
              }
              for (let j = 0; j < wheelRots.length; j += 1) {
                wheelRots[j].removeAttribute('transform');
              }
            }
          }

          bag.requestAnimationFrame(tick);
        }

        function render(speakPrompt) {
          if (tapCtrl && typeof tapCtrl.destroy === 'function') {
            tapCtrl.destroy();
            tapCtrl = null;
          }
          bag.reset();
          ctx.setSteps(0, 0);
          ctx.setStageSceneKind('default');
          ctx.setPrompt(cfg.prompt, { speak: speakPrompt, speakText: cfg.speakPrompt || cfg.prompt });

          const hasScaffold = Boolean(scaffold.state.visualHelperOpen || scaffold.state.guidedChoicesVisible);
          const helperTokens = getHelperTokensHtml();
          const helperTitle = scaffold.state.guidedChoicesVisible
            ? 'عُدَّ السَّيّارَاتِ الَّتي عَلَّمْتَها، ثُمَّ اخْتَرِ الْعَدَدَ.'
            : 'ابْحَثْ عَنْ سَيّارَةٍ ' + colorMeta.ar + '، وَالمَسْها كَيْ تَتَذَكَّرَ أَنَّكَ عَدَدْتَها.';

          const carsHtml = ART().ALL_CARS.map((car) => {
            const cIdx = countedIds.indexOf(car.id);
            const cNum = cIdx >= 0 ? cIdx + 1 : 0;
            const cMeta = ART().CAR_COLOR_META[car.color] || ART().CAR_COLOR_META.red;
            const isTargetHalo = Boolean(scaffold.state.visualHelperOpen && car.color === targetColor && cNum === 0);
            const ariaTxt =
              cNum > 0 ? 'سيارة ' + cMeta.ar + '، مرقّمة ' + String(cNum) : 'سيارة ' + cMeta.ar + ': اضغط للعد';

            return (
              '<button type="button" class="g1n5-car-tile' +
              (isTargetHalo ? ' is-helper-target' : '') +
              '" data-count-item="' +
              car.id +
              '" data-car-id="' +
              car.id +
              '" data-car-color="' +
              car.color +
              '" data-count-label="سيارة ' +
              cMeta.ar +
              '" data-counted="' +
              String(cNum > 0) +
              '" aria-pressed="' +
              String(cNum > 0) +
              '" aria-label="' +
              ariaTxt +
              '">' +
              ART().renderSingleCarTileSvg({
                car,
                countNum: cNum,
                showHelperHalo: isTargetHalo
              }) +
              '</button>'
            );
          }).join('');

          ctx.stageEl.innerHTML =
            '<div class="g1n5-stack' + (hasScaffold ? ' has-scaffold' : '') + '">' +
            '<div class="g1n5-top-bar">' +
            '<span class="g1n5-target-chip">' +
            '<span class="g1n5-color-dot is-' + targetColor + '" aria-hidden="true"></span>' +
            '<span>المطلوب: السيارات ال' + colorMeta.ar + '</span>' +
            '</span>' +
            '<div class="g1n5-top-actions">' +
            '<span class="g1n5-count-pill">عَدَدْتَ: <bdi dir="ltr" id="g1n5-cars-tapped-num">' +
            String(countedIds.length) +
            '</bdi></span>' +
            '<button type="button" class="g1n5-clear-btn" id="g1n5-clear-cars-' +
            cfg.id +
            '"' +
            (solved || countedIds.length === 0 ? ' hidden' : '') +
            '>مسح العدّ</button>' +
            '</div>' +
            '</div>' +
            '<div class="g1n5-road-card">' +
            '<div class="g1n5-cars-grid" id="g1n5-cars-grid" role="group" aria-label="مشهد السيارات المختلطة (21 سيارة)">' +
            carsHtml +
            '</div>' +
            '</div>' +
            scaffold.renderEntryHtml({
              locked: solved,
              helperTitle,
              helperTokens
            }) +
            '</div>';

          const gridEl = ctx.stageEl.querySelector('#g1n5-cars-grid');
          if (gridEl && global.G1CountScaffoldActivity && typeof global.G1CountScaffoldActivity.attachTapToCount === 'function') {
            tapCtrl = global.G1CountScaffoldActivity.attachTapToCount(gridEl, {
              bag,
              ctx,
              words: DEFAULT_NUM_WORDS,
              itemSelector: '.g1n5-car-tile',
              idAttr: 'data-count-item',
              allowToggle: false,
              scrollGuardPx: 10,
              getTappedIds: () => countedIds.slice(),
              setTappedIds(nextIds) {
                countedIds = nextIds.slice();
                scaffold.state.pickedVal = countedIds.length;
                scaffold.state.invalidCardVal = null;
                persist();
              },
              isLocked: () => solved,
              canCount(_id, el) {
                if (solved || !el) return false;
                return el.getAttribute('data-car-color') === targetColor;
              },
              formatAriaLabel(el, userNum) {
                const cKey = el.getAttribute('data-car-color');
                const cMeta = ART().CAR_COLOR_META[cKey] || ART().CAR_COLOR_META.red;
                return userNum > 0
                  ? 'سيارة ' + cMeta.ar + '، مرقّمة ' + String(userNum)
                  : 'سيارة ' + cMeta.ar + ': اضغط للعد';
              },
              onAlreadyCounted(_id, existingNum, el, viaKeyboard) {
                const msg = 'هذه السيارة ال' + colorMeta.ar + ' مرقّمة مسبقًا برقم ' + String(existingNum) + '.';
                ctx.setFeedback('hint', msg);
                if (viaKeyboard && el) el.focus();
              },
              onRejected(_id, el, viaKeyboard) {
                const wrongColor = el ? el.getAttribute('data-car-color') : '';
                const wrongMeta = ART().CAR_COLOR_META[wrongColor];
                if (el) {
                  el.setAttribute('data-nudge', 'true');
                  bag.setTimeout(() => {
                    if (el) el.setAttribute('data-nudge', 'false');
                  }, 440);
                }
                ctx.playHint();
                const wrongMsg =
                  'هذه سيارة ' +
                  (wrongMeta ? wrongMeta.ar : 'مختلفة') +
                  '؛ المس السيارات ال' +
                  colorMeta.ar +
                  ' فقط.';
                ctx.setFeedback('hint', wrongMsg);
                ctx.speakNow(wrongMsg);
                if (viaKeyboard && el) el.focus();
              },
              onChange() {
                syncCarHelpersAndDialInPlace();
                ctx.setFeedback('idle', buildStatusMessage(false));
              }
            });
          }

          const clearBtn = ctx.stageEl.querySelector('#g1n5-clear-cars-' + cfg.id);
          if (clearBtn) {
            bag.on(clearBtn, 'click', () => {
              if (solved || countedIds.length === 0) return;
              countedIds = [];
              scaffold.state.pickedVal = 0;
              scaffold.state.invalidCardVal = null;
              persist();
              if (tapCtrl && typeof tapCtrl.sync === 'function') tapCtrl.sync();
              syncCarHelpersAndDialInPlace();
              ctx.playSoftDrop();
              ctx.setFeedback('idle', buildStatusMessage(false));
            });
          }

          scaffold.bindEntryEvents(ctx.stageEl, bag, {
            isLocked: () => solved,
            onChange: () => persist(),
            onHelp: () => {
              persist();
              ctx.setFeedback('hint', buildStatusMessage(true));
            },
            onRender: (spk) => {
              entryDone = true;
              render(spk);
            }
          });

          if (!entryDone) {
            runEntryWheelMotion();
          }

          if (solved) {
            ctx.setFeedback('correct', buildStatusMessage(false));
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'التالي',
              disabled: false,
              onClick: () => ctx.goNext()
            });
          } else {
            if (scaffold.state.errCount > 0 && scaffold.state.visualHelperOpen) {
              ctx.setFeedback('hint', buildStatusMessage(true));
            } else {
              ctx.setFeedback('idle', buildStatusMessage(false));
            }
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: scaffold.state.pickedVal === null,
              onClick: verifyCarsCount
            });
          }
        }

        function verifyCarsCount() {
          if (solved || scaffold.state.pickedVal === null) return;
          const guess = scaffold.state.pickedVal;
          scaffold.submitGuess(targetCount, {
            onCorrect() {
              solved = true;
              persist();
              ctx.markSlideCompleted({
                independent: !scaffold.state.usedHelp,
                assisted: scaffold.state.usedHelp
              });
              ctx.playSuccess();
              const okMsg = 'ممتاز! عدد السيارات ال' + colorMeta.ar + ' هو ' + String(targetCount) + '.';
              ctx.setFeedback('correct', okMsg);
              ctx.speakNow(okMsg);
              ctx.setPrimaryAction({
                mode: 'continue',
                label: 'التالي',
                disabled: false,
                onClick: () => ctx.goNext()
              });
            },
            onScaffoldError(_st, isErr2) {
              entryDone = true;
              persist();
              ctx.playHint();
              let diag;
              if (isErr2) {
                diag = 'عُدَّ السيارات التي علّمتها، ثم اختر العدد المناسب من البطاقات.';
              } else if (guess < targetCount) {
                diag = 'بقيت سيارة ' + colorMeta.ar + ' لم تُعدّ! المس السيارات المضاءة.';
              } else {
                diag = 'العدد المختار أكبر! المس كل سيارة ' + colorMeta.ar + ' لتعدّها بدقة.';
              }
              ctx.setFeedback('hint', diag);
              ctx.speakNow(diag);
              render(false);
              if (isErr2) {
                const cardsDock = ctx.stageEl.querySelector('#g1z-guided-cards-' + cfg.id);
                if (cardsDock && typeof cardsDock.scrollIntoView === 'function') {
                  cardsDock.scrollIntoView({ block: 'nearest' });
                }
              }
            }
          });
        }

        render(true);
        return () => {
          entryDone = true;
          if (tapCtrl && typeof tapCtrl.destroy === 'function') {
            tapCtrl.destroy();
            tapCtrl = null;
          }
          bag.clear();
        };
      }
    };
  }

  /* ========================================================================
     SLIDE 12: Problem Solving p. 17 (6 slots: 2 prefilled + add 4 smiling faces)
     ======================================================================== */
  function buildSolveFacesSixSlide() {
    return {
      id: 'l5_solve_faces_six',
      title: 'أحل المسألة: أكمل الوجوه إلى 6',
      mount(ctx) {
        const bag = createTimerBag();
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        let solved = Boolean(
          saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted')
        );
        let filledSlots = Array.isArray(savedData.filledSlots)
          ? [...new Set(savedData.filledSlots.map(Number).filter((n) => n >= 0 && n < 6))]
          : solved
            ? [0, 1, 2, 3, 4, 5]
            : [0, 1];
        if (!filledSlots.includes(0)) filledSlots.unshift(0);
        if (!filledSlots.includes(1)) filledSlots.splice(1, 0, 1);

        let selectedFace = null;
        let lastSettledSlot = -1;
        let errNote = '';

        function persist() {
          ctx.saveSlideState({ filledSlots });
        }

        function placeFaceInSlot(slotIdx, viaKeyboard, skipAnimation) {
          if (solved) return;
          if (slotIdx < 0 || slotIdx >= 6) return;

          if (filledSlots.includes(slotIdx)) {
            ctx.playHint();
            errNote = 'هذه الخانة ممتلئة بالفعل! اختر خانة فارغة.';
            ctx.setFeedback('hint', errNote);
            ctx.speakNow(errNote);
            return;
          }

          filledSlots.push(slotIdx);
          selectedFace = null;
          lastSettledSlot = skipAnimation || isReducedMotion() ? -1 : slotIdx;
          errNote = '';
          persist();
          ctx.playDrop();

          const totalNow = filledSlots.length;
          const w = DEFAULT_NUM_WORDS[totalNow];
          ctx.speakNow(w ? w.ar : String(totalNow));

          if (totalNow === 6) {
            solved = true;
            persist();
            ctx.markSlideCompleted({ independent: true, assisted: false });
            ctx.playSuccess();
          }

          render(false);

          /* Preserve focus cleanly on keyboard placement or completion without focus flash on pointer tap */
          const visibleSvg = Array.from(ctx.stageEl.querySelectorAll('.g1n5-faces-svg')).find(
            (s) => s.getBoundingClientRect().width > 0
          );
          if (totalNow === 6) {
            const cta = ctx.stageEl.ownerDocument.getElementById('g1n5-primary-btn');
            if (cta) cta.focus();
          } else if (viaKeyboard && visibleSvg) {
            const tok = visibleSvg.querySelector('.g1n5-face-token');
            if (tok && typeof tok.focus === 'function') tok.focus();
          }
        }

        function findSlotHitInSvg(svgEl, clientX, clientY) {
          let hitIdx = -1;
          let hitFilled = false;
          svgEl.querySelectorAll('.g1n5-face-slot').forEach((slotEl) => {
            const idx = Number(slotEl.getAttribute('data-face-slot'));
            const r = slotEl.getBoundingClientRect();
            if (
              r.width > 0 &&
              clientX >= r.left - 8 &&
              clientX <= r.right + 8 &&
              clientY >= r.top - 8 &&
              clientY <= r.bottom + 8
            ) {
              hitIdx = idx;
              hitFilled = slotEl.getAttribute('data-filled') === 'true';
            }
          });
          return { hitIdx, hitFilled };
        }

        function bindFacesSvg(svgEl) {
          if (!svgEl) return;

          if (!solved && global.G1SvgDragDrop && typeof global.G1SvgDragDrop.attach === 'function') {
            let dragTargetSlot = -1;
            let dragOverFilled = false;

            global.G1SvgDragDrop.attach(svgEl, {
              bag,
              itemSelector: '.g1n5-face-token',
              dropSelector: '.g1n5-face-slot-proxy-unused',
              itemAttr: 'data-face-token',
              dragThreshold: 8,
              dragScale: 1.04,
              isDropped(_svgPt, _rect, clientX, clientY) {
                const hit = findSlotHitInSvg(svgEl, clientX, clientY);
                dragTargetSlot = hit.hitIdx;
                dragOverFilled = hit.hitFilled;
                svgEl.querySelectorAll('.g1n5-face-slot').forEach((slotEl) => {
                  const sIdx = Number(slotEl.getAttribute('data-face-slot'));
                  const isTargetEmpty = !hit.hitFilled && sIdx === hit.hitIdx;
                  slotEl.setAttribute('data-hover', String(isTargetEmpty));
                });
                return hit.hitIdx >= 0 && !hit.hitFilled;
              },
              getSelected: () => selectedFace,
              onSelectItem(tokenId, viaKbd) {
                selectedFace = selectedFace === tokenId ? null : tokenId;
                svgEl.querySelectorAll('.g1n5-face-token').forEach((tEl) => {
                  const isMatch = tEl.getAttribute('data-face-token') === selectedFace;
                  tEl.setAttribute('data-selected', String(isMatch));
                  tEl.setAttribute('aria-pressed', String(isMatch));
                });
                ctx.playPickup();
                if (viaKbd) {
                  const tok = svgEl.querySelector('.g1n5-face-token[data-face-token="' + tokenId + '"]');
                  if (tok) tok.focus();
                }
              },
              onDropItem(_tokenId, viaKbd) {
                let targetSlot = dragTargetSlot;
                if (targetSlot < 0 || dragOverFilled) {
                  const firstEmpty = svgEl.querySelector('.g1n5-face-slot[data-filled="false"]');
                  targetSlot = firstEmpty ? Number(firstEmpty.getAttribute('data-face-slot')) : -1;
                }
                dragTargetSlot = -1;
                dragOverFilled = false;
                if (targetSlot >= 0) {
                  placeFaceInSlot(targetSlot, viaKbd, false);
                }
              },
              onDragEnd() {
                const blockedSlotIdx = dragOverFilled ? dragTargetSlot : -1;
                svgEl.querySelectorAll('.g1n5-face-slot').forEach((slotEl) => {
                  slotEl.setAttribute('data-hover', 'false');
                });
                if (dragOverFilled) {
                  if (blockedSlotIdx >= 0) {
                    const bEl = svgEl.querySelector('.g1n5-face-slot[data-face-slot="' + blockedSlotIdx + '"]');
                    if (bEl && !isReducedMotion()) {
                      bEl.setAttribute('data-nudge', 'true');
                      bag.setTimeout(() => {
                        if (bEl) bEl.setAttribute('data-nudge', 'false');
                      }, 440);
                    }
                  }
                  ctx.playHint();
                  errNote = 'هذه الخانة ممتلئة بالفعل! اختر خانة فارغة.';
                  ctx.setFeedback('hint', errNote);
                  ctx.speakNow(errNote);
                }
                dragTargetSlot = -1;
                dragOverFilled = false;
              }
            });
          }

          /* Bind explicit Tap-to-Place & Keyboard Enter/Space on ALL 6 slots */
          svgEl.querySelectorAll('.g1n5-face-slot').forEach((slotEl) => {
            const slotIdx = Number(slotEl.getAttribute('data-face-slot'));
            const isFilled = slotEl.getAttribute('data-filled') === 'true';

            bag.on(slotEl, 'click', () => {
              if (solved) return;
              if (isFilled) {
                if (!isReducedMotion()) {
                  slotEl.setAttribute('data-nudge', 'true');
                  bag.setTimeout(() => {
                    if (slotEl) slotEl.setAttribute('data-nudge', 'false');
                  }, 440);
                }
                ctx.playHint();
                errNote = 'هذه الخانة ممتلئة بالفعل! اختر خانة فارغة.';
                ctx.setFeedback('hint', errNote);
                ctx.speakNow(errNote);
                return;
              }
              if (selectedFace) {
                placeFaceInSlot(slotIdx, false, false);
              } else {
                const hintSel = 'اضغط على الوجه الضاحك أسفل الشبكة أولًا أو اسحبه إلى هذه الخانة.';
                ctx.playHint();
                ctx.setFeedback('hint', hintSel);
                ctx.speakNow(hintSel);
              }
            });

            if (!isFilled) {
              bag.on(slotEl, 'keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  if (solved) return;
                  if (selectedFace) {
                    placeFaceInSlot(slotIdx, true, false);
                  } else {
                    const msg = 'اختر الوجه الضاحك أولًا بمفتاح الإدخال ثم ضعه في الخانة الفارغة.';
                    ctx.playHint();
                    ctx.setFeedback('hint', msg);
                    ctx.speakNow(msg);
                  }
                }
              });
            }
          });
        }

        function render(speakPrompt) {
          bag.reset();
          ctx.setSteps(0, 0);
          ctx.setStageSceneKind('default');
          const promptText = 'أُكْمِلُ الرَّسْمَ لِيُصْبِحَ عَدَدُ الْوُجوهِ 6:';
          ctx.setPrompt(promptText, { speak: speakPrompt, speakText: promptText });

          const addedCount = Math.max(0, filledSlots.length - 2);
          const svgs = ART().renderFacesProblemSvg({
            filledSlots,
            lastSettledSlot,
            selectedFace
          });

          ctx.stageEl.innerHTML =
            '<div class="g1n5-stack">' +
            '<div class="g1n5-top-bar">' +
            '<span class="g1n5-target-chip">الْحِسُّ الْعَدَدِيُّ: <bdi dir="ltr">2 + ' + String(addedCount) + ' = ' + String(filledSlots.length) + '</bdi></span>' +
            '<span class="g1n5-count-pill">الوجوه الآن: <bdi dir="ltr" id="g1n5-faces-count-num">' + String(filledSlots.length) + ' / 6</bdi></span>' +
            '</div>' +
            '<div class="g1n5-faces-wrap">' +
            svgs.mobileHtml +
            svgs.desktopHtml +
            '</div>' +
            '</div>';

          ctx.stageEl.querySelectorAll('.g1n5-faces-svg').forEach(bindFacesSvg);

          if (solved) {
            ctx.setFeedback('correct', 'ممتاز! أضفتَ 4 وجوه إلى الوجهين فأصبح المجموع 6 وجوه.');
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'التالي',
              disabled: false,
              onClick: () => ctx.goNext()
            });
          } else {
            ctx.setFeedback(
              errNote ? 'hint' : 'idle',
              errNote || 'اسحب الوجه أو انقره ثم ضعه في إحدى الخانات الفارغة حتى تصبح الوجوه 6.'
            );
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'أكمل وضع 6 وجوه',
              disabled: true,
              onClick: () => {}
            });
          }
        }

        render(true);
        return () => bag.clear();
      }
    };
  }

  /* ========================================================================
     SLIDES 5-7: Learn 6, 7, 8 (Stars Count -> Textbook Stroke Guided Write)
     ======================================================================== */
  function createLearnNumeralSlide(cfg) {
    const wordObj = DEFAULT_NUM_WORDS[cfg.digit] || { ar: String(cfg.digit), plain: String(cfg.digit) };
    return global.G1CountScaffoldActivity.createCountAndWriteSlide({
      id: cfg.id,
      title: cfg.title,
      targetCount: cfg.digit,
      minVal: 0,
      maxVal: 10,
      tapCount: true,
      choiceOrder: [5, 6, 7, 8],
      words: DEFAULT_NUM_WORDS,
      prompt: cfg.countPrompt,
      helperTitle: 'اضغط كل نجمة لعدّها ثم اختر العدد ' + String(cfg.digit) + ' (' + wordObj.ar + ').',
      helperTokens: '<span class="g1z-helper-token">' + String(cfg.digit) + ' = ' + wordObj.ar + '</span>',
      err1Diagnostic: 'تأمّل عدد النجوم: حاول النقر على كل نجمة وعدّها واحدةً واحدةً حتى ' + String(cfg.digit) + '.',
      err2Diagnostic: 'استعن بالبطاقات المرشدة أسفل الشاشة واختر العدد ' + String(cfg.digit) + '.',
      solvedMessage: 'أحسنت! عددتَ النجوم وكتبتَ العدد ' + String(cfg.digit) + ' (' + wordObj.ar + ') باتجاه صحيح.',
      renderScene: (_pickedVal, helperOpen, tappedIds) =>
        ART().renderStarSceneSvg({
          count: cfg.digit,
          color: cfg.starColor,
          helperOpen,
          tappedIds
        }),
      writeStage: {
        digit: String(cfg.digit),
        tier: 'guided',
        headerLabel: 'المصطلح: ' + wordObj.ar + ' (<bdi dir="ltr">' + cfg.enWord + '</bdi>)',
        title: 'مرّر قلمك على مسار العدد ' + String(cfg.digit) + ' من النقطة الزرقاء',
        prompt: 'أَتَعَلَّمُ كِتابَةَ الْعَدَدِ ' + String(cfg.digit) + ' (' + wordObj.ar + ') باتّباع السَّهْمِ:',
        idleMessage: 'ابدأ من النقطة الزرقاء واتبع الأسهم ثم اضغط تحقّق.'
      }
    });
  }

  global.G1Lesson5Part1 = {
    DEFAULT_NUM_WORDS,
    createTimerBag,
    buildWarmupSixSlide,
    createCarsExploreSlide,
    buildSolveFacesSixSlide,
    createLearnNumeralSlide
  };
})(window);
