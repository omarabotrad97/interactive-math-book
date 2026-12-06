/* ==========================================================================
   Slide 5: تقديم اتجاه الحركة «إِلى الْيَمينِ» (سحب القرد بيده أو توجيهه لليمين)
   Single concept, single goal, physical child-perspective RIGHT (+X):
   - The child can grab and hold the monkey directly and carry it to the RIGHT
     side of the meadow path (with lively held animation: lift, kicking feet,
     raised wiggling arms, wagging tail, laughing smile, velocity tilt, and a
     grounded shadow below), OR tap the physical RIGHT arrow (→) / ArrowRight.
   - Symmetric drop zones appear only while holding (zero visual bias).
   - Dropping on the left or tapping the left arrow (←) glides the monkey calmly
     back to center with a curious tilt, golden rightward sweep, and spoken hint.
   - Dropping on the right or tapping the right arrow settles the monkey firmly
     on the right stone, smiles wide, waves happily, and speaks warm praise.
   ========================================================================== */

(function attachSlide05(global) {
  const TEXT = {
    promptPlain: 'اِسْحَبِ القِرْدَ إِلى الْيَمينِ.',
    promptHtml:
      'اِسْحَبِ القِرْدَ <mark class="g1-keyword">إِلى الْيَمينِ</mark>.',
    successDrag: 'أحسنت! وَضَعْتَ القِرْدَ إِلى الْيَمينِ.',
    successWalk: 'أحسنت! تَحَرَّكَ القِرْدُ إِلى الْيَمينِ.',
    hint: 'انظر إِلى الْيَمينِ، ثم جرّب مرّةً أخرى.',
    retry: 'أُعيد المحاولة'
  };

  const RIGHT_TARGET_DX = 136;
  const DROP_THRESHOLD_X = 44;
  const CLAMP_X_MIN = -205;
  const CLAMP_X_MAX = 205;
  const CLAMP_Y_MIN = -210;
  const CLAMP_Y_MAX = 26;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function prefersReducedMotion() {
    return Boolean(
      global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function clientToSvg(svg, clientX, clientY) {
    if (svg && typeof svg.createSVGPoint === 'function' && typeof svg.getScreenCTM === 'function') {
      const ctm = svg.getScreenCTM();
      if (ctm) {
        const pt = svg.createSVGPoint();
        pt.x = clientX;
        pt.y = clientY;
        const local = pt.matrixTransform(ctm.inverse());
        return { x: local.x, y: local.y };
      }
    }
    const rect = svg.getBoundingClientRect();
    const vb = svg.viewBox && svg.viewBox.baseVal;
    const vx = vb ? vb.x : 44;
    const vy = vb ? vb.y : 14;
    const vw = vb ? vb.width : 552;
    const vh = vb ? vb.height : 406;
    const scaleX = rect.width ? vw / rect.width : 1;
    const scaleY = rect.height ? vh / rect.height : 1;
    return {
      x: vx + (clientX - rect.left) * scaleX,
      y: vy + (clientY - rect.top) * scaleY
    };
  }

  function createSlide05() {
    let phase = 'idle'; // 'idle' | 'hint' | 'correct'
    let successMessage = TEXT.successDrag;
    let dragX = 0;
    let dragY = 0;
    let isDragging = false;
    let activePointerId = null;
    let startPointerSvg = { x: 0, y: 0 };
    let startOffset = { x: 0, y: 0 };
    let maxMoveDist = 0;

    let introDelayTimer = null;
    let introTimer = null;
    let walkTimer = null;
    let waveTimer = null;
    let nudgeTimer = null;
    let landTimer = null;
    let leanTimer = null;
    let cueTimer = null;
    let glideRaf = null;
    let activeDragCleanup = null;
    let cleanupFns = [];

    function cancelGlide() {
      if (glideRaf) {
        global.cancelAnimationFrame(glideRaf);
        glideRaf = null;
      }
    }

    function clearTimers() {
      cancelGlide();
      [
        introDelayTimer,
        introTimer,
        walkTimer,
        waveTimer,
        nudgeTimer,
        landTimer,
        leanTimer,
        cueTimer
      ].forEach((t) => {
        if (t) global.clearTimeout(t);
      });
      introDelayTimer = null;
      introTimer = null;
      walkTimer = null;
      waveTimer = null;
      nudgeTimer = null;
      landTimer = null;
      leanTimer = null;
      cueTimer = null;
    }

    function playIntroOnce(svg) {
      if (!svg) return;
      if (introDelayTimer) global.clearTimeout(introDelayTimer);
      if (introTimer) global.clearTimeout(introTimer);
      svg.setAttribute('data-intro', 'idle');
      introDelayTimer = global.setTimeout(() => {
        void svg.getBoundingClientRect();
        svg.setAttribute('data-intro', 'play');
        introTimer = global.setTimeout(() => {
          svg.setAttribute('data-intro', 'settled');
        }, 1220);
      }, 140);
    }

    function triggerDirCue(svg, mode, durationMs) {
      if (!svg) return;
      if (cueTimer) {
        global.clearTimeout(cueTimer);
        cueTimer = null;
      }
      svg.setAttribute('data-dir-cue', 'none');
      void svg.getBoundingClientRect();
      svg.setAttribute('data-dir-cue', mode);

      if (durationMs > 0) {
        cueTimer = global.setTimeout(() => {
          if (svg.getAttribute('data-dir-cue') === mode) {
            svg.setAttribute('data-dir-cue', 'none');
          }
        }, durationMs);
      }
    }

    function triggerWave(monkeyEl) {
      if (!monkeyEl) return;
      if (waveTimer) {
        global.clearTimeout(waveTimer);
        waveTimer = null;
      }
      monkeyEl.setAttribute('data-wave', 'idle');
      void monkeyEl.getBoundingClientRect();
      monkeyEl.setAttribute('data-wave', 'play');
      waveTimer = global.setTimeout(() => {
        monkeyEl.setAttribute('data-wave', 'idle');
      }, 1360);
    }

    function triggerLand(monkeyEl) {
      if (!monkeyEl) return;
      if (landTimer) {
        global.clearTimeout(landTimer);
        landTimer = null;
      }
      monkeyEl.setAttribute('data-land', 'idle');
      void monkeyEl.getBoundingClientRect();
      monkeyEl.setAttribute('data-land', 'play');
      landTimer = global.setTimeout(() => {
        monkeyEl.setAttribute('data-land', 'idle');
      }, 480);
    }

    function triggerNudge(arrowEl, monkeyEl) {
      if (nudgeTimer) {
        global.clearTimeout(nudgeTimer);
        nudgeTimer = null;
      }
      if (arrowEl) {
        arrowEl.setAttribute('data-nudge', 'idle');
        void arrowEl.getBoundingClientRect();
        arrowEl.setAttribute('data-nudge', 'play');
      }
      if (monkeyEl) {
        monkeyEl.setAttribute('data-nudge', 'idle');
        void monkeyEl.getBoundingClientRect();
        monkeyEl.setAttribute('data-nudge', 'play');
      }
      nudgeTimer = global.setTimeout(() => {
        if (arrowEl) arrowEl.setAttribute('data-nudge', 'idle');
        if (monkeyEl) monkeyEl.setAttribute('data-nudge', 'idle');
      }, 600);
    }

    function mount(ctx) {
      cleanup();
      phase = 'idle';
      successMessage = TEXT.successDrag;
      dragX = 0;
      dragY = 0;

      ctx.setPrompt(TEXT.promptHtml, TEXT.promptPlain);
      ctx.setSceneHtml(global.G1Art.renderDirectionRightScene());
      ctx.setFeedback('idle', '');
      ctx.setRetryVisible(false, TEXT.retry);

      const svg = ctx.sceneRoot.querySelector('#g1-scene-svg');
      const rightArrow = ctx.sceneRoot.querySelector('#g1-dir-right');
      const leftArrow = ctx.sceneRoot.querySelector('#g1-dir-left');
      const walker = ctx.sceneRoot.querySelector('#g1-monkey-walker');
      const shadowWalker = ctx.sceneRoot.querySelector('#g1-shadow-walker');
      const dragOffsetGroup = ctx.sceneRoot.querySelector('#g1-monkey-drag-offset');
      const shadowDragOffsetGroup = ctx.sceneRoot.querySelector('#g1-shadow-drag-offset');
      const monkey = ctx.sceneRoot.querySelector('#g1-dir-monkey');

      function applyDragOffset(x, y) {
        dragX = x;
        dragY = y;
        if (dragOffsetGroup) {
          dragOffsetGroup.setAttribute(
            'transform',
            'translate(' + dragX.toFixed(1) + ' ' + dragY.toFixed(1) + ')'
          );
        }
        if (shadowDragOffsetGroup) {
          shadowDragOffsetGroup.setAttribute('transform', 'translate(' + dragX.toFixed(1) + ' 0)');
        }
      }

      function glideToOffset(targetX, targetY, durationMs, onDone) {
        cancelGlide();
        const fromX = dragX;
        const fromY = dragY;
        const totalDist = Math.hypot(targetX - fromX, targetY - fromY);

        if (prefersReducedMotion() || durationMs <= 0 || totalDist < 0.8) {
          applyDragOffset(targetX, targetY);
          if (typeof onDone === 'function') onDone();
          return;
        }

        const startTime = global.performance ? global.performance.now() : Date.now();
        const step = (now) => {
          const t = Math.min(1, (now - startTime) / durationMs);
          /* Smooth cubic ease-out for gentle cartoon settling */
          const eased = 1 - Math.pow(1 - t, 3);
          applyDragOffset(fromX + (targetX - fromX) * eased, fromY + (targetY - fromY) * eased);
          if (t < 1) {
            glideRaf = global.requestAnimationFrame(step);
          } else {
            glideRaf = null;
            applyDragOffset(targetX, targetY);
            if (typeof onDone === 'function') onDone();
          }
        };
        glideRaf = global.requestAnimationFrame(step);
      }

      function stopActiveDragListeners() {
        if (typeof activeDragCleanup === 'function') {
          activeDragCleanup();
          activeDragCleanup = null;
        }
      }

      function setDragLean(lean) {
        if (!monkey) return;
        monkey.setAttribute('data-drag-lean', lean);
        if (leanTimer) {
          global.clearTimeout(leanTimer);
          leanTimer = null;
        }
        if (lean !== 'center') {
          leanTimer = global.setTimeout(() => {
            if (monkey) monkey.setAttribute('data-drag-lean', 'center');
          }, 120);
        }
      }

      function resetToIdle() {
        stopActiveDragListeners();
        clearTimers();
        isDragging = false;
        activePointerId = null;
        phase = 'idle';
        successMessage = TEXT.successDrag;
        if (global.G1Audio) global.G1Audio.stopSpeech();

        applyDragOffset(0, 0);

        if (rightArrow) {
          rightArrow.setAttribute('data-selected', 'false');
          rightArrow.setAttribute('data-nudge', 'idle');
        }
        if (leftArrow) {
          leftArrow.setAttribute('data-selected', 'false');
          leftArrow.setAttribute('data-nudge', 'idle');
        }
        if (walker) walker.setAttribute('data-walk', 'idle');
        if (shadowWalker) shadowWalker.setAttribute('data-walk', 'idle');
        if (monkey) {
          monkey.setAttribute('data-mood', 'idle');
          monkey.setAttribute('data-wave', 'idle');
          monkey.setAttribute('data-nudge', 'idle');
          monkey.setAttribute('data-grab', 'idle');
          monkey.setAttribute('data-drag-lean', 'center');
          monkey.setAttribute('data-land', 'idle');
        }
        if (svg) {
          svg.setAttribute('data-drag', 'idle');
          svg.setAttribute('data-hover-zone', 'none');
          svg.setAttribute('data-dir-cue', 'none');
        }

        ctx.setFeedback('idle', '');
        ctx.setRetryVisible(false, TEXT.retry);
        ctx.setSpeakText(TEXT.promptPlain);
        playIntroOnce(svg);
        ctx.speakNow(TEXT.promptPlain);
      }

      function replaySuccess() {
        triggerWave(monkey);
        triggerDirCue(svg, 'success-right', 1350);
        ctx.speakNow(successMessage);
      }

      /* Success via tapping the physical RIGHT arrow or pressing ArrowRight */
      function handleRightArrowSelect() {
        if (phase === 'correct') {
          replaySuccess();
          return;
        }
        stopActiveDragListeners();
        clearTimers();
        isDragging = false;
        activePointerId = null;
        phase = 'correct';
        successMessage = TEXT.successWalk;

        applyDragOffset(0, 0);
        if (svg) {
          svg.setAttribute('data-drag', 'idle');
          svg.setAttribute('data-hover-zone', 'none');
        }
        if (monkey) {
          monkey.setAttribute('data-grab', 'idle');
          monkey.setAttribute('data-drag-lean', 'center');
        }
        if (rightArrow) rightArrow.setAttribute('data-selected', 'true');
        if (leftArrow) leftArrow.setAttribute('data-selected', 'false');

        if (walker) {
          walker.setAttribute('data-walk', 'idle');
          void walker.getBoundingClientRect();
          walker.setAttribute('data-walk', 'right-play');
        }
        if (shadowWalker) {
          shadowWalker.setAttribute('data-walk', 'idle');
          void shadowWalker.getBoundingClientRect();
          shadowWalker.setAttribute('data-walk', 'right-play');
        }

        walkTimer = global.setTimeout(() => {
          if (walker) walker.setAttribute('data-walk', 'right-done');
          if (shadowWalker) shadowWalker.setAttribute('data-walk', 'right-done');
          if (monkey) {
            monkey.setAttribute('data-mood', 'happy');
            triggerWave(monkey);
          }
        }, 1100);

        triggerDirCue(svg, 'success-right', 2200);
        ctx.setRetryVisible(true, TEXT.retry);
        ctx.markCompleted();
        if (global.G1Audio) {
          global.G1Audio.playSuccessChime();
        }
        ctx.setFeedback('correct', TEXT.successWalk, { speak: true });
      }

      /* Gentle hint via tapping the physical LEFT arrow or pressing ArrowLeft */
      function handleLeftArrowSelect() {
        if (phase === 'correct') {
          return;
        }
        phase = 'hint';

        triggerNudge(leftArrow, monkey);
        triggerDirCue(svg, 'hint-right', 2500);
        ctx.setRetryVisible(false, TEXT.retry);
        if (global.G1Audio) {
          global.G1Audio.playGentleHintCue();
        }
        ctx.setFeedback('hint', TEXT.hint, { speak: true });
      }

      /* Success via grabbing the monkey and placing it on the RIGHT side */
      function completeRightDrop() {
        clearTimers();
        phase = 'correct';
        successMessage = TEXT.successDrag;

        if (rightArrow) rightArrow.setAttribute('data-selected', 'true');
        if (leftArrow) leftArrow.setAttribute('data-selected', 'false');

        triggerDirCue(svg, 'success-right', 2200);
        ctx.setRetryVisible(true, TEXT.retry);
        ctx.markCompleted();
        if (global.G1Audio) {
          global.G1Audio.playSuccessChime();
        }
        ctx.setFeedback('correct', TEXT.successDrag, { speak: true });

        glideToOffset(RIGHT_TARGET_DX, 0, 260, () => {
          applyDragOffset(0, 0);
          if (walker) walker.setAttribute('data-walk', 'right-done');
          if (shadowWalker) shadowWalker.setAttribute('data-walk', 'right-done');
          if (monkey) {
            monkey.setAttribute('data-mood', 'happy');
            triggerLand(monkey);
            triggerWave(monkey);
          }
        });
      }

      /* Gentle hint via dropping the monkey on the LEFT side */
      function handleLeftDrop() {
        phase = 'hint';

        triggerDirCue(svg, 'hint-right', 2500);
        ctx.setRetryVisible(false, TEXT.retry);
        if (global.G1Audio) {
          global.G1Audio.playGentleHintCue();
        }
        ctx.setFeedback('hint', TEXT.hint, { speak: true });

        glideToOffset(0, 0, 320, () => {
          triggerLand(monkey);
          triggerNudge(null, monkey);
        });
      }

      /* Direct Grab-and-Drag Interaction on the Monkey */
      function onMonkeyPointerDown(ev) {
        if (ev.pointerType === 'mouse' && ev.button !== 0) return;
        ev.preventDefault();

        if (phase === 'correct') {
          replaySuccess();
          return;
        }

        cancelGlide();
        stopActiveDragListeners();

        isDragging = true;
        activePointerId = ev.pointerId;
        startPointerSvg = clientToSvg(svg, ev.clientX, ev.clientY);
        startOffset = { x: dragX, y: dragY };
        maxMoveDist = 0;

        if (monkey) {
          monkey.setAttribute('data-grab', 'holding');
          monkey.setAttribute('data-drag-lean', 'center');
          monkey.setAttribute('data-nudge', 'idle');
          monkey.setAttribute('data-land', 'idle');
          try {
            if (typeof monkey.setPointerCapture === 'function') {
              monkey.setPointerCapture(ev.pointerId);
            }
          } catch (_) {
            /* Ignore capture failure on synthetic pointers */
          }
        }
        if (svg) {
          svg.setAttribute('data-drag', 'active');
          svg.setAttribute('data-hover-zone', 'none');
        }
        if (global.G1Audio) {
          global.G1Audio.playPickupPop();
        }

        const onMove = (moveEv) => {
          if (!isDragging || moveEv.pointerId !== activePointerId) return;
          moveEv.preventDefault();

          const pt = clientToSvg(svg, moveEv.clientX, moveEv.clientY);
          const nextX = clamp(startOffset.x + (pt.x - startPointerSvg.x), CLAMP_X_MIN, CLAMP_X_MAX);
          const nextY = clamp(startOffset.y + (pt.y - startPointerSvg.y), CLAMP_Y_MIN, CLAMP_Y_MAX);
          const vx = nextX - dragX;

          maxMoveDist = Math.max(
            maxMoveDist,
            Math.hypot(nextX - startOffset.x, nextY - startOffset.y)
          );

          if (vx > 1.2) {
            setDragLean('right');
          } else if (vx < -1.2) {
            setDragLean('left');
          }

          applyDragOffset(nextX, nextY);

          if (svg) {
            if (nextX >= DROP_THRESHOLD_X) {
              svg.setAttribute('data-hover-zone', 'right');
            } else if (nextX <= -DROP_THRESHOLD_X) {
              svg.setAttribute('data-hover-zone', 'left');
            } else {
              svg.setAttribute('data-hover-zone', 'none');
            }
          }
        };

        const finishDrag = (endEv) => {
          if (!isDragging || endEv.pointerId !== activePointerId) return;
          isDragging = false;
          const endedPointerId = activePointerId;
          activePointerId = null;
          stopActiveDragListeners();

          if (monkey) {
            try {
              if (
                typeof monkey.hasPointerCapture === 'function' &&
                monkey.hasPointerCapture(endedPointerId)
              ) {
                monkey.releasePointerCapture(endedPointerId);
              }
            } catch (_) {
              /* Ignore */
            }
            monkey.setAttribute('data-grab', 'idle');
            monkey.setAttribute('data-drag-lean', 'center');
          }
          if (svg) {
            svg.setAttribute('data-drag', 'idle');
            svg.setAttribute('data-hover-zone', 'none');
          }

          if (endEv.type === 'pointercancel') {
            glideToOffset(0, 0, 240, () => triggerLand(monkey));
            return;
          }

          if (dragX >= DROP_THRESHOLD_X) {
            completeRightDrop();
          } else if (dragX <= -DROP_THRESHOLD_X) {
            handleLeftDrop();
          } else {
            if (global.G1Audio) global.G1Audio.playSoftDrop();
            const wasQuickTap = maxMoveDist < 10;
            glideToOffset(0, 0, 220, () => {
              triggerLand(monkey);
              if (wasQuickTap) {
                triggerNudge(null, monkey);
              }
            });
          }
        };

        global.addEventListener('pointermove', onMove, { passive: false });
        global.addEventListener('pointerup', finishDrag);
        global.addEventListener('pointercancel', finishDrag);

        activeDragCleanup = () => {
          global.removeEventListener('pointermove', onMove);
          global.removeEventListener('pointerup', finishDrag);
          global.removeEventListener('pointercancel', finishDrag);
        };
      }

      function onMonkeyKeyDown(ev) {
        if (ev.key === 'ArrowRight') {
          ev.preventDefault();
          handleRightArrowSelect();
        } else if (ev.key === 'ArrowLeft') {
          ev.preventDefault();
          handleLeftArrowSelect();
        } else if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          if (phase === 'correct') {
            replaySuccess();
          } else {
            triggerLand(monkey);
            triggerNudge(null, monkey);
            ctx.speakNow(TEXT.promptPlain);
          }
        }
      }

      function bindArrowButton(el, handler) {
        if (!el) return;
        const onClick = (ev) => {
          ev.preventDefault();
          handler();
        };
        const onKeyDown = (ev) => {
          if (ev.key === 'Enter' || ev.key === ' ') {
            ev.preventDefault();
            handler();
          }
        };
        el.addEventListener('click', onClick);
        el.addEventListener('keydown', onKeyDown);
        cleanupFns.push(() => {
          el.removeEventListener('click', onClick);
          el.removeEventListener('keydown', onKeyDown);
        });
      }

      if (monkey) {
        monkey.addEventListener('pointerdown', onMonkeyPointerDown);
        monkey.addEventListener('keydown', onMonkeyKeyDown);
        cleanupFns.push(() => {
          monkey.removeEventListener('pointerdown', onMonkeyPointerDown);
          monkey.removeEventListener('keydown', onMonkeyKeyDown);
        });
      }

      bindArrowButton(rightArrow, handleRightArrowSelect);
      bindArrowButton(leftArrow, handleLeftArrowSelect);

      const onRetry = () => resetToIdle();
      ctx.retryBtn.addEventListener('click', onRetry);
      cleanupFns.push(() => ctx.retryBtn.removeEventListener('click', onRetry));

      ctx.setSpeakText(TEXT.promptPlain);
      playIntroOnce(svg);
    }

    function cleanup() {
      if (typeof activeDragCleanup === 'function') {
        activeDragCleanup();
        activeDragCleanup = null;
      }
      isDragging = false;
      activePointerId = null;
      clearTimers();
      cleanupFns.forEach((fn) => fn());
      cleanupFns = [];
    }

    return {
      id: 'slide-05-right',
      concept: 'إِلى الْيَمينِ',
      title: 'الحركة إلى اليمين',
      mount,
      cleanup
    };
  }

  global.G1Slide05Right = createSlide05();
})(window);
