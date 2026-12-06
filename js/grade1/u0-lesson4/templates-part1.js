/* ==========================================================================
   Lesson 4 Templates (Part 1): Shared Activity Engine + Screens 1-6
   Textbook Source: Student Book pp. 14-15 (الدّرس 4: العدد صفر)
   - S1: Warm-up Concrete Removal (2 apples -> basket -> 0 remaining)
   - S2: أستكشف (p. 14): Empty woven basket (0 apples) with 2-level scaffolding
   - S3: أتعلم (p. 14): Birdcages countdown (3 -> 2 -> 1 -> 0) with unified trigger
   - S4: أتعلم (p. 14): Guided writing of digit '0' (counter-clockwise oval)
   - S5: أتحدث (p. 14): Empty bowl of 2 balls + rule selection (2-stage focus)
   - S6: Contrast Warm-Up: Empty basket (0) vs non-empty groups (2, 3)
   ========================================================================== */

(function attachG1ZeroTemplates1(global) {
  const ART = () => global.G1ZeroArt;

  const NUM_WORDS_ZERO = {
    0: { ar: 'صِفْرٌ', plain: 'صفر' },
    1: { ar: 'واحِدٌ', plain: 'واحد' },
    2: { ar: 'اثْنانِ', plain: 'اثنان' },
    3: { ar: 'ثَلاثَةٌ', plain: 'ثلاثة' },
    4: { ar: 'أَرْبَعَةٌ', plain: 'أربعة' },
    5: { ar: 'خَمْسَةٌ', plain: 'خمسة' }
  };

  function createTimerBag() {
    if (global.G1TimerBag && typeof global.G1TimerBag.create === 'function') {
      return global.G1TimerBag.create();
    }
    const cleanups = [];
    let disposed = false;
    return {
      setTimeout: (fn, ms) => (disposed ? null : global.setTimeout(fn, ms)),
      setInterval: (fn, ms) => (disposed ? null : global.setInterval(fn, ms)),
      requestAnimationFrame: (fn) => (disposed ? null : global.requestAnimationFrame(fn)),
      on(el, type, fn, opts) {
        if (!el || disposed) return;
        el.addEventListener(type, fn, opts);
        cleanups.push(() => el.removeEventListener(type, fn, opts));
      },
      addCleanup(fn) {
        if (typeof fn === 'function') cleanups.push(fn);
      },
      reset() {
        while (cleanups.length) {
          const fn = cleanups.pop();
          try {
            fn();
          } catch (_) {
            /* ignore */
          }
        }
      },
      clear() {
        disposed = true;
        this.reset();
      }
    };
  }

  function hasTracerInk(strokeInfo) {
    if (global.G1WriteStage && typeof global.G1WriteStage.hasInk === 'function') {
      return global.G1WriteStage.hasInk(strokeInfo);
    }
    const H = global.G1DigitTracerHelpers;
    if (H && typeof H.hasTracerInk === 'function') return H.hasTracerInk(strokeInfo);
    return Boolean(strokeInfo && typeof strokeInfo === 'object' ? strokeInfo.hasInk : strokeInfo > 0);
  }

  function didTracerUseHelp(tracer, res) {
    if (global.G1WriteStage && typeof global.G1WriteStage.didUseHelp === 'function') {
      return global.G1WriteStage.didUseHelp(tracer, res);
    }
    const H = global.G1DigitTracerHelpers;
    if (H && typeof H.didTracerUseHelp === 'function') return H.didTracerUseHelp(tracer, res);
    if (tracer && typeof tracer.getUsedHelp === 'function' && tracer.getUsedHelp()) return true;
    return Boolean(res && res.usedHelp);
  }

  /**
   * Compatibility facade delegating SVG drag + tap-then-tap + keyboard drop to G1SvgDragDrop.
   */
  function attachRemoveInteraction(svg, dropSelector, bag, opts) {
    if (global.G1SvgDragDrop && typeof global.G1SvgDragDrop.attach === 'function') {
      return global.G1SvgDragDrop.attach(svg, {
        bag,
        dropSelector,
        getSelected: opts.getSelected,
        onSelectItem: opts.onSelectItem,
        onDropItem: opts.onDrop
      });
    }
    return { destroy() {} };
  }

  /**
   * Compatibility facade delegating Count + Write + 2-level Scaffolding to G1CountScaffoldActivity.
   */
  function createZeroCounterActivitySlide(cfg) {
    if (
      global.G1CountScaffoldActivity &&
      typeof global.G1CountScaffoldActivity.createCountAndWriteSlide === 'function'
    ) {
      return global.G1CountScaffoldActivity.createCountAndWriteSlide(
        Object.assign({ words: NUM_WORDS_ZERO, minVal: 0, maxVal: 5 }, cfg)
      );
    }
    throw new Error('G1CountScaffoldActivity is not loaded');
  }

  /* ========================================================================
     SHARED VESSEL DROP PHYSICS (Used by S1 Apples -> Basket & S5 Balls -> Basket)
     ======================================================================== */
  function attachVesselDropPhysics(svg, cfg) {
    const bag = cfg.bag;
    const ctx = cfg.ctx;
    const meta = cfg.meta;
    const renderItemFn =
      typeof cfg.renderItem === 'function'
        ? cfg.renderItem
        : () => ART().renderRedAppleArtwork({ hideShadow: true });
    const itemsLayer = svg.querySelector('#g1z-basket-items-layer');
    const splashLayer = svg.querySelector('#g1z-basket-splash-layer');
    const springEl = svg.querySelector('#g1z-basket-spring');
    if (!svg || !itemsLayer || !meta) {
      return {
        hydrateSettled() {},
        dropItem() {
          ctx.playSoftDrop();
        }
      };
    }

    const SVG_NS = 'http://www.w3.org/2000/svg';
    const reducedMotion = Boolean(
      global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
    const bodies = [];
    const splashes = [];
    let rafId = null;
    let lastTime = 0;
    let idleFrames = 0;
    let disposed = false;
    let bsY = 0;
    let bsVy = 0;
    let bsTilt = 0;
    let bsTiltV = 0;

    function createItemNode(ap) {
      const g = document.createElementNS(SVG_NS, 'g');
      g.setAttribute('data-settled-item', ap.id);
      g.innerHTML = renderItemFn(ap);
      return g;
    }

    function applyBodyTransform(b) {
      if (!b.el) return;
      const sq = b.squash || 0;
      const sx = b.scale * (1 + sq);
      const sy = b.scale * (1 - sq);
      b.el.setAttribute(
        'transform',
        'translate(' +
          b.x.toFixed(1) +
          ' ' +
          b.y.toFixed(1) +
          ') rotate(' +
          b.angle.toFixed(1) +
          ') scale(' +
          sx.toFixed(3) +
          ' ' +
          sy.toFixed(3) +
          ')'
      );
    }

    function renderSpring() {
      if (!springEl) return;
      if (Math.abs(bsY) < 0.05 && Math.abs(bsTilt) < 0.05) {
        springEl.removeAttribute('transform');
        return;
      }
      springEl.setAttribute(
        'transform',
        'translate(0 ' +
          bsY.toFixed(2) +
          ') rotate(' +
          bsTilt.toFixed(2) +
          ' ' +
          meta.basketCx +
          ' ' +
          meta.basketPivotY +
          ')'
      );
    }

    function spawnSplash(x, y) {
      if (!splashLayer || reducedMotion) return;
      const g = document.createElementNS(SVG_NS, 'g');
      const ring = document.createElementNS(SVG_NS, 'ellipse');
      ring.setAttribute('cx', x.toFixed(1));
      ring.setAttribute('cy', y.toFixed(1));
      ring.setAttribute('rx', '8');
      ring.setAttribute('ry', '3.5');
      ring.setAttribute('fill', 'none');
      ring.setAttribute('stroke', 'var(--g1-primary)');
      ring.setAttribute('stroke-width', '2.4');
      ring.setAttribute('opacity', '0.88');
      g.appendChild(ring);

      const sparks = [-1, 1, -0.45, 0.45].map((dir, i) => {
        const dot = document.createElementNS(SVG_NS, 'circle');
        dot.setAttribute('cx', x.toFixed(1));
        dot.setAttribute('cy', (y - 2).toFixed(1));
        dot.setAttribute('r', i < 2 ? '2.4' : '1.9');
        dot.setAttribute('fill', 'var(--g1z-basket-rim)');
        g.appendChild(dot);
        return {
          dot,
          vx: dir * (i < 2 ? 2.2 : 1.15),
          vy: -(2.1 + (i % 2) * 1.1),
          x,
          y: y - 2
        };
      });

      splashLayer.appendChild(g);
      splashes.push({ g, ring, sparks, x, y, life: 0 });
    }

    function stopRaf() {
      if (rafId !== null) {
        global.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTime = 0;
    }

    bag.addCleanup(() => {
      disposed = true;
      stopRaf();
      splashes.splice(0, splashes.length);
      if (splashLayer) splashLayer.innerHTML = '';
    });

    function stepFrame(now) {
      rafId = null;
      if (disposed) return;
      const dtMs = lastTime ? now - lastTime : 16.67;
      lastTime = now;
      const step = Math.min(1.85, Math.max(0.5, dtMs / 16.67));

      /* Spring cradle physics on woven basket */
      bsVy += -0.22 * bsY * step;
      bsVy *= Math.pow(0.78, step);
      bsY = Math.max(-10, Math.min(14, bsY + bsVy * step));

      bsTiltV += -0.18 * bsTilt * step;
      bsTiltV *= Math.pow(0.8, step);
      bsTilt = Math.max(-8, Math.min(8, bsTilt + bsTiltV * step));
      renderSpring();

      let activeCount = Math.abs(bsY) > 0.08 || Math.abs(bsVy) > 0.08 || Math.abs(bsTilt) > 0.08 ? 1 : 0;

      for (const b of bodies) {
        b.vy += 0.56 * step;
        b.vx *= Math.pow(0.992, step);
        b.x += b.vx * step;
        b.y += b.vy * step;
        b.angle += b.omega * step;
        b.scale += (meta.basketScale - b.scale) * 0.16 * step;
        b.squash = (b.squash || 0) * Math.pow(0.78, step);

        if (b.y > meta.mouthY - 26) {
          if (b.x < meta.leftWall) {
            b.x = meta.leftWall;
            b.vx = Math.abs(b.vx) * 0.42 + 0.4;
            b.omega += 1.6;
          } else if (b.x > meta.rightWall) {
            b.x = meta.rightWall;
            b.vx = -Math.abs(b.vx) * 0.42 - 0.4;
            b.omega -= 1.6;
          }
        }

        const floorY = meta.bowlFloorY(b.x);
        if (b.y >= floorY) {
          const impact = b.vy;
          b.y = floorY;
          if (impact > 1.25) {
            b.vy = -impact * 0.36;
            b.squash = Math.min(0.24, impact * 0.025);
            bsVy += Math.min(4.8, impact * 0.46);
            bsTiltV += ((b.x - meta.basketCx) / 48) * Math.min(3.6, impact * 0.42);
            if (!b.hitBounced) {
              b.hitBounced = true;
              spawnSplash(b.x, floorY + 8);
              if (!disposed) ctx.playSoftDrop();
            }
          } else {
            b.vy = 0;
          }
          b.vx -= ((b.x - b.targetX) / 58) * 0.12 * step;
          b.vx *= Math.pow(0.82, step);
          b.omega = b.omega * 0.68 + b.vx * 1.9;
          b.angle += (b.restRot - b.angle) * 0.14 * step;
        } else {
          b.omega *= Math.pow(0.95, step);
        }

        if (
          Math.abs(b.vy) > 0.2 ||
          Math.abs(b.vx) > 0.12 ||
          Math.abs(floorY - b.y) > 0.5 ||
          Math.abs(b.angle - b.restRot) > 0.5 ||
          Math.abs(b.scale - meta.basketScale) > 0.01 ||
          b.squash > 0.01
        ) {
          activeCount += 1;
        }
      }

      /* Gentle side-by-side separation inside basket pocket */
      if (bodies.length > 1) {
        const a = bodies[0];
        const b = bodies[1];
        if (a.y > meta.mouthY - 12 && b.y > meta.mouthY - 12) {
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.01;
          const minSep = 36;
          if (dist < minSep) {
            const push = (minSep - dist) * 0.45;
            const nx = dx / dist;
            a.x = Math.max(meta.leftWall, Math.min(meta.rightWall, a.x - nx * push));
            b.x = Math.max(meta.leftWall, Math.min(meta.rightWall, b.x + nx * push));
            const rvx = b.vx - a.vx;
            if (rvx * nx < 0) {
              const imp = -rvx * nx * 0.42;
              a.vx -= nx * imp;
              b.vx += nx * imp;
            }
            activeCount += 1;
          }
        }
      }

      for (const b of bodies) applyBodyTransform(b);

      /* Expand & fade impact ripple + sparks */
      for (let i = splashes.length - 1; i >= 0; i -= 1) {
        const sp = splashes[i];
        sp.life += 0.068 * step;
        if (sp.life >= 1) {
          if (sp.g.parentNode) sp.g.parentNode.removeChild(sp.g);
          splashes.splice(i, 1);
          continue;
        }
        activeCount += 1;
        sp.ring.setAttribute('rx', (8 + sp.life * 28).toFixed(1));
        sp.ring.setAttribute('ry', (3.5 + sp.life * 8).toFixed(1));
        sp.ring.setAttribute('opacity', ((1 - sp.life) * 0.85).toFixed(2));
        for (const p of sp.sparks) {
          p.vy += 0.22 * step;
          p.x += p.vx * step;
          p.y += p.vy * step;
          p.dot.setAttribute('cx', p.x.toFixed(1));
          p.dot.setAttribute('cy', p.y.toFixed(1));
          p.dot.setAttribute('opacity', ((1 - sp.life) * 0.92).toFixed(2));
        }
      }

      if (activeCount > 0 || splashes.length > 0) {
        idleFrames = 0;
        rafId = global.requestAnimationFrame(stepFrame);
      } else {
        idleFrames += 1;
        if (idleFrames < 6) {
          rafId = global.requestAnimationFrame(stepFrame);
        } else {
          bsY = 0;
          bsTilt = 0;
          renderSpring();
          stopRaf();
        }
      }
    }

    function wake() {
      if (disposed || reducedMotion || rafId !== null) return;
      lastTime = 0;
      idleFrames = 0;
      rafId = global.requestAnimationFrame(stepFrame);
    }

    return {
      hydrateSettled(removedIds) {
        (removedIds || []).forEach((id) => {
          const ap = meta.items.find((item) => item.id === id);
          if (!ap || bodies.some((b) => b.id === id)) return;
          const el = createItemNode(ap);
          itemsLayer.appendChild(el);
          const body = {
            id,
            x: ap.basketX,
            y: ap.basketY,
            targetX: ap.basketX,
            restRot: ap.restRot,
            vx: 0,
            vy: 0,
            angle: ap.restRot,
            omega: 0,
            scale: meta.basketScale,
            squash: 0,
            hitBounced: true,
            el
          };
          bodies.push(body);
          applyBodyTransform(body);
        });
      },
      dropItem(id, dropMeta) {
        const ap = meta.items.find((item) => item.id === id);
        if (!ap || bodies.some((b) => b.id === id)) return;
        const el = createItemNode(ap);
        itemsLayer.appendChild(el);
        const floorY = meta.bowlFloorY(ap.basketX);

        if (reducedMotion) {
          const body = {
            id,
            x: ap.basketX,
            y: floorY,
            targetX: ap.basketX,
            restRot: ap.restRot,
            vx: 0,
            vy: 0,
            angle: ap.restRot,
            omega: 0,
            scale: meta.basketScale,
            squash: 0,
            hitBounced: true,
            el
          };
          bodies.push(body);
          applyBodyTransform(body);
          ctx.playSoftDrop();
          return;
        }

        const fromDrag = Boolean(dropMeta && dropMeta.fromDrag);
        let startX = ap.plateX;
        let startY = ap.plateY - 6;
        let vx = 0;
        let vy = -7.05;
        let scale = 1.04;
        let angle = 0;
        let omega = 0;

        if (fromDrag) {
          startX = Math.max(meta.leftWall - 22, Math.min(meta.rightWall + 22, Number(dropMeta.x) || ap.basketX));
          startY = Math.min(floorY - 8, Number(dropMeta.y) || meta.mouthY - 12);
          vx = Math.max(-5, Math.min(5, (Number(dropMeta.vx) || 0) * 0.42)) + (ap.basketX - startX) * 0.085;
          vy = Math.max(-3.5, Math.min(4.8, (Number(dropMeta.vy) || 1.2) * 0.35));
          scale = 1.12;
          angle = Number(dropMeta.angle) || vx * 1.8;
          omega = vx * 0.9;
        } else {
          const flightFrames = 26;
          vx = (ap.basketX - startX) / flightFrames;
          vy = (floorY - startY - 0.5 * 0.56 * flightFrames * flightFrames) / flightFrames;
          angle = -8;
          omega = 1.3;
        }

        const body = {
          id,
          x: startX,
          y: startY,
          targetX: ap.basketX,
          restRot: ap.restRot,
          vx,
          vy,
          angle,
          omega,
          scale,
          squash: 0,
          hitBounced: false,
          el
        };
        bodies.push(body);
        applyBodyTransform(body);
        wake();
      }
    };
  }

  function wireVesselRemovalInteractions(svg, opts) {
    if (!svg || !opts) return;
    const bag = opts.bag;
    const ctx = opts.ctx;
    const meta = opts.meta;
    const physics = opts.physics;
    const itemsMeta = meta && Array.isArray(meta.items) ? meta.items : [];

    function syncSelectionDom() {
      const selId = opts.getSelected();
      const remCount = opts.getRemovedCount();
      svg.querySelectorAll('.g1z-drag-item').forEach((itemEl) => {
        const id = itemEl.getAttribute('data-item-id');
        const isSel = selId === id;
        itemEl.setAttribute('data-selected', String(isSel));
        itemEl.setAttribute('aria-pressed', String(isSel));
        const itemSpec = itemsMeta.find((it) => it.id === id);
        if (itemSpec) {
          const liftY = isSel ? itemSpec.plateY - 6 : itemSpec.plateY;
          itemEl.setAttribute('transform', 'translate(' + itemSpec.plateX + ' ' + liftY + ')');
        }
        const shadowEl = svg.querySelector('[data-plate-shadow="' + id + '"]');
        if (shadowEl) shadowEl.setAttribute('data-lifted', String(isSel));
      });
      const dropEl = svg.querySelector(opts.dropSelector);
      if (dropEl) {
        const done = remCount >= 2;
        dropEl.setAttribute('data-ready', String(Boolean(selId) && !done));
        dropEl.setAttribute('data-done', String(done));
        if (done) {
          dropEl.setAttribute('data-hover', 'false');
          dropEl.setAttribute('aria-disabled', 'true');
          dropEl.removeAttribute('tabindex');
        }
      }
    }

    global.G1SvgDragDrop.attach(svg, {
      bag,
      dropSelector: opts.dropSelector,
      dragScale: 1.12,
      dragTilt: true,
      getSelected: opts.getSelected,
      onDragStart(id) {
        const shadowEl = svg.querySelector('[data-plate-shadow="' + id + '"]');
        if (shadowEl) shadowEl.setAttribute('data-lifted', 'true');
      },
      onDragEnd(id, didDrop) {
        if (!didDrop) {
          const shadowEl = svg.querySelector('[data-plate-shadow="' + id + '"]');
          if (shadowEl) shadowEl.setAttribute('data-lifted', String(opts.getSelected() === id));
        }
      },
      onSelectItem(id, viaKeyboard) {
        const nextSel = opts.getSelected() === id ? null : id;
        opts.setSelected(nextSel);
        ctx.playPickup();
        syncSelectionDom();
        if (nextSel) {
          ctx.setFeedback('hint', opts.selectHint);
        } else {
          opts.onDeselect();
        }
        if (viaKeyboard) {
          const elToFocus = svg.querySelector('[data-item-id="' + id + '"]');
          if (elToFocus) elToFocus.focus();
        }
      },
      onDropItem(id, viaKeyboard, dropMeta) {
        const plateItem = svg.querySelector('[data-item-id="' + id + '"]');
        if (plateItem && plateItem.parentNode) plateItem.parentNode.removeChild(plateItem);
        const plateShadow = svg.querySelector('[data-plate-shadow="' + id + '"]');
        if (plateShadow && plateShadow.parentNode) plateShadow.parentNode.removeChild(plateShadow);

        opts.onBeforePhysicsDrop(id);
        syncSelectionDom();
        if (!dropMeta || !dropMeta.fromDrag) ctx.playPickup();
        physics.dropItem(id, dropMeta);
        opts.onAfterPhysicsDrop(id, viaKeyboard);
      }
    });

    syncSelectionDom();
  }

  function buildWarmupRemoveSlide() {
    return {
      id: 'l4_warmup_remove',
      title: 'تهيئة: إفراغ الطبق حتى الصفر',
      mount(ctx) {
        const bag = createTimerBag();
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        let solved = Boolean(
          saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted')
        );
        let removedIds = Array.isArray(savedData.removedIds)
          ? savedData.removedIds.slice()
          : solved
            ? ['a1', 'a2']
            : [];
        let selectedId = null;

        function syncSlideStatusAndControls(viaKeyboard) {
          const remaining = 2 - removedIds.length;
          const isEmpty = remaining === 0;
          const pill = ctx.stageEl.querySelector('.g1z-status-pill');
          if (pill) {
            pill.setAttribute('data-empty', String(isEmpty));
            pill.innerHTML = isEmpty
              ? '<span>لا يوجد تفاح في الطبق · العدد هو</span> <bdi dir="ltr">0</bdi> <span>(صِفْرٌ)</span>'
              : '<span>التفاح المتبقي في الطبق:</span> <bdi dir="ltr">' + String(remaining) + '</bdi>';
          }
          const plateRim = ctx.stageEl.querySelector('#g1z-warmup-plate-rim');
          if (plateRim) {
            plateRim.setAttribute('stroke', isEmpty ? 'var(--g1-primary)' : 'var(--g1-border-strong)');
          }
          const plateInner = ctx.stageEl.querySelector('#g1z-warmup-plate-inner');
          if (plateInner) {
            plateInner.setAttribute('stroke-dasharray', isEmpty ? '6 4' : 'none');
          }

          if (solved) {
            ctx.setFeedback('correct', 'أحسنت! عندما يفرغ الطبق يصبح العدد صفراً (0).');
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'التالي',
              disabled: false,
              onClick: () => ctx.goNext()
            });
          } else if (isEmpty) {
            ctx.setFeedback('correct', 'لم تبقَ أي تفاحة في الطبق! اضغط لتأكيد العدد 0.');
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تأكيد: العدد 0',
              disabled: false,
              onClick() {
                solved = true;
                ctx.markSlideCompleted({ independent: true });
                ctx.playSuccess();
                ctx.speakNow('صِفْرٌ');
                render(false);
              }
            });
            if (viaKeyboard) {
              const cta = document.getElementById('g1n4-primary-btn');
              if (cta && !cta.disabled) cta.focus();
            }
          } else {
            if (!selectedId) {
              ctx.setFeedback('idle', 'اسحب كل تفاحة أو اضغط عليها ثم على السّلة لإفراغ الطبق.');
            }
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: true,
              onClick: () => {}
            });
          }
        }

        function render(speakPrompt) {
          bag.reset();
          ctx.setSteps(0, 0);
          ctx.setStageSceneKind('default');
          const promptText = 'أخرج التفاحتين إلى السّلة حتى يصبح الطبق فارغاً.';
          ctx.setPrompt(promptText, { speak: speakPrompt, speakText: promptText });

          ctx.stageEl.innerHTML =
            '<div class="g1z-layout">' +
            '<div class="g1z-scene-box is-tall">' +
            ART().renderWarmupPlateScene(removedIds, selectedId, false) +
            '</div>' +
            '<div class="g1z-status-pill" data-empty="false"></div>' +
            '</div>';

          const svg = ctx.stageEl.querySelector('#g1z-warmup-svg');
          const meta = ART().WARMUP_APPLES_META;
          const physics = attachVesselDropPhysics(svg, {
            bag,
            ctx,
            meta,
            renderItem: () => ART().renderRedAppleArtwork({ hideShadow: true })
          });
          physics.hydrateSettled(removedIds);

          if (removedIds.length < 2) {
            wireVesselRemovalInteractions(svg, {
              bag,
              ctx,
              meta,
              physics,
              dropSelector: '.g1z-drop-basket',
              selectHint: 'الآن اضغط على السّلة الجانبية لوضع التفاحة فيها.',
              getSelected: () => selectedId,
              setSelected(val) {
                selectedId = val;
              },
              getRemovedCount: () => removedIds.length,
              onDeselect: () => syncSlideStatusAndControls(false),
              onBeforePhysicsDrop(id) {
                if (!removedIds.includes(id)) removedIds.push(id);
                selectedId = null;
                ctx.saveSlideState({ removedIds });
              },
              onAfterPhysicsDrop(_id, viaKeyboard) {
                const remAfter = 2 - removedIds.length;
                ctx.speakNow(remAfter === 0 ? 'صِفْرٌ! الطبق أصبح فارغاً' : 'بقيت تفاحة واحدة');
                if (viaKeyboard && remAfter > 0) {
                  const nextApple = svg.querySelector('.g1z-drag-item');
                  if (nextApple) nextApple.focus();
                }
                syncSlideStatusAndControls(viaKeyboard);
              }
            });
          }

          syncSlideStatusAndControls(false);
        }

        render(true);
        return () => bag.clear();
      }
    };
  }

  /* ========================================================================
     SCREEN 2: Textbook p. 14 أستكشف ("كم تفاحة في السلة؟")
     ======================================================================== */
  function buildExploreBasketSlide() {
    return createZeroCounterActivitySlide({
      id: 'l4_explore_basket',
      title: 'أستكشف: كم تفاحة في السلة؟',
      prompt: 'أستكشف: كم تفّاحةً في السّلّةِ؟',
      targetCount: 0,
      choiceOrder: [0, 1, 2, 3],
      idleMessage: 'انظر داخل سلّة الكتاب، ثم اختر العدد المناسب.',
      err1Diagnostic: 'سلّة الكتاب فارغة تماماً ولا تحتوي أي تفاحة. عندما لا يوجد شيء نقول: صِفْرٌ (0).',
      err2Diagnostic: 'سلّة التفاح فارغة تماماً! اختر البطاقة المكتوب عليها 0 صِفْرٌ.',
      helperTitle: 'قارن بين السّلتين: السلة الفارغة عدد ما فيها صِفْرٌ (0).',
      solvedMessage: 'أحسنت! لا توجد تفاحات في السّلة، فعددها صِفْرٌ (0).',
      solvedSpeech: 'صِفْرٌ! لا توجد تفاحات في السّلة.',
      renderScene: (_val, helperOpen) => ART().renderExploreBasketScene(helperOpen)
    });
  }

  /* ========================================================================
     SCREEN 3: Textbook p. 14 أتعلم (Single Cage 3 -> 2 -> 1 -> 0 Bird Flight)
     ======================================================================== */
  function attachCageFlightController(svg, bag, ctx) {
    const perchGroup = svg ? svg.querySelector('#g1z-cage-perch-birds') : null;
    const skyLayer = svg ? svg.querySelector('#g1z-birds-sky-layer') : null;
    const fxLayer = svg ? svg.querySelector('#g1z-birds-fx-layer') : null;
    const doorEl = svg ? svg.querySelector('#g1z-cage-door') : null;
    const swayEl = svg ? svg.querySelector('#g1z-cage-sway') : null;
    const countText = svg ? svg.querySelector('#g1z-cage-count-num') : null;
    const cageRoot = svg ? svg.querySelector('#g1z-single-cage') : null;
    const slotsMap = ART().BIRD_PERCH_SLOTS || { 3: [], 2: [], 1: [], 0: [] };
    const reducedMotion = Boolean(
      global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
    const SVG_NS = 'http://www.w3.org/2000/svg';

    const flyers = [];
    const sparkles = [];
    let rafId = null;
    let lastTime = 0;
    let disposed = false;
    let doorAngle = 0;
    let doorTarget = 0;
    let swayAngle = 0;
    let swayVel = 0;

    function stopRaf() {
      if (rafId !== null) {
        global.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTime = 0;
    }

    bag.addCleanup(() => {
      disposed = true;
      stopRaf();
      flyers.splice(0, flyers.length);
      sparkles.splice(0, sparkles.length);
      if (skyLayer) skyLayer.innerHTML = '';
      if (fxLayer) fxLayer.innerHTML = '';
    });

    function spawnFeatherSparkle(x, y, warm) {
      if (!fxLayer || reducedMotion) return;
      const dot = document.createElementNS(SVG_NS, 'circle');
      dot.setAttribute('cx', x.toFixed(1));
      dot.setAttribute('cy', y.toFixed(1));
      dot.setAttribute('r', warm ? '2.8' : '2.2');
      dot.setAttribute('fill', warm ? 'var(--g1z-cage-base)' : 'var(--g1z-bird-hi)');
      dot.setAttribute('opacity', '0.92');
      fxLayer.appendChild(dot);
      sparkles.push({
        el: dot,
        x,
        y,
        vx: 0.6 + Math.random() * 0.9,
        vy: -0.4 + Math.random() * 0.8,
        life: 0
      });
    }

    function stepFrame(now) {
      rafId = null;
      if (disposed) return;
      const dtMs = lastTime ? now - lastTime : 16.67;
      lastTime = now;
      const step = Math.min(1.85, Math.max(0.5, dtMs / 16.67));

      /* Door spring easing & hanging cage recoil sway */
      doorAngle += (doorTarget - doorAngle) * 0.18 * step;
      if (doorEl) {
        if (Math.abs(doorAngle) > 0.2) {
          doorEl.setAttribute('transform', 'rotate(' + doorAngle.toFixed(2) + ' 244 82)');
        } else {
          doorEl.removeAttribute('transform');
        }
      }

      swayVel += -0.14 * swayAngle * step;
      swayVel *= Math.pow(0.84, step);
      swayAngle = Math.max(-5, Math.min(5, swayAngle + swayVel * step));
      if (swayEl) {
        if (Math.abs(swayAngle) > 0.05) {
          swayEl.setAttribute('transform', 'rotate(' + swayAngle.toFixed(2) + ' 316 18)');
        } else {
          swayEl.removeAttribute('transform');
        }
      }

      /* Animate soaring birds across sunny open sky */
      for (let i = flyers.length - 1; i >= 0; i -= 1) {
        const f = flyers[i];
        f.t += dtMs;
        const p = f.t / 940;
        let bx = f.startX;
        let by = f.startY;
        let rot = 0;
        let bsx = 1.18;
        let bsy = 1.18;
        let opacity = 1;
        let wingPhase = 0;

        if (f.t < 110) {
          /* Anticipation crouch before leaping off perch */
          const c = Math.sin((f.t / 110) * Math.PI);
          by = f.startY + c * 3.2;
          bsx = 1.18 * (1 + c * 0.11);
          bsy = 1.18 * (1 - c * 0.14);
          rot = -c * 10;
          wingPhase = -0.3 * c;
        } else if (f.t < 290) {
          /* Hop out through hinged open cage doorway */
          const u = (f.t - 110) / 180;
          const easeOut = 1 - Math.pow(1 - u, 2);
          bx = f.startX + (222 - f.startX) * easeOut;
          by = f.startY - Math.sin(u * Math.PI) * 14 - 12 * easeOut;
          rot = -16 + u * 4;
          bsx = 1.18;
          bsy = 1.18;
          wingPhase = Math.sin(f.t * 0.045);
          if (!f.doorBurst) {
            f.doorBurst = true;
            swayVel -= 0.85;
            spawnFeatherSparkle(242, 102, true);
            spawnFeatherSparkle(236, 114, false);
          }
        } else {
          /* Graceful ascending curve leftward out across sunlit sky */
          const u = Math.min(1.2, (f.t - 290) / 650);
          const easeInOut = u < 0.5 ? 1.8 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
          bx = 222 - easeInOut * 218;
          by = f.startY - 12 - u * 56 - Math.sin(u * 6.4) * 10;
          rot = -14 - Math.cos(u * 6.4) * 7;
          const liftSc = 1.18 + Math.min(0.14, u * 0.14);
          bsx = liftSc;
          bsy = liftSc;
          wingPhase = Math.sin(f.t * 0.038);
          opacity = bx < 58 ? Math.max(0, (bx - 14) / 44) : 1;

          f.sparkCd -= dtMs;
          if (f.sparkCd <= 0 && bx > 18) {
            f.sparkCd = 110;
            spawnFeatherSparkle(bx + 14, by + 6, f.sparkFlip);
            f.sparkFlip = !f.sparkFlip;
          }
        }

        f.el.setAttribute(
          'transform',
          'translate(' +
            bx.toFixed(1) +
            ' ' +
            by.toFixed(1) +
            ') rotate(' +
            rot.toFixed(1) +
            ') scale(' +
            bsx.toFixed(3) +
            ' ' +
            bsy.toFixed(3) +
            ')'
        );
        f.el.setAttribute('opacity', opacity.toFixed(2));
        if (f.wingEl) {
          const wSy = 0.45 + Math.abs(wingPhase) * 0.85 * (wingPhase >= 0 ? 1 : -1);
          const wRot = wingPhase * 34;
          f.wingEl.setAttribute(
            'transform',
            'translate(1 -1) rotate(' + wRot.toFixed(1) + ') scale(1 ' + wSy.toFixed(2) + ') translate(-1 1)'
          );
        }
        if (f.tailEl) {
          f.tailEl.setAttribute('transform', 'rotate(' + (wingPhase * 9).toFixed(1) + ' 10 5)');
        }

        if (bx <= 8 || f.t >= 1020) {
          if (f.el.parentNode) f.el.parentNode.removeChild(f.el);
          flyers.splice(i, 1);
        }
      }

      /* Feather trail sparkles fade & float */
      for (let j = sparkles.length - 1; j >= 0; j -= 1) {
        const sp = sparkles[j];
        sp.life += 0.052 * step;
        if (sp.life >= 1) {
          if (sp.el.parentNode) sp.el.parentNode.removeChild(sp.el);
          sparkles.splice(j, 1);
          continue;
        }
        sp.x += sp.vx * step;
        sp.y += sp.vy * step;
        sp.el.setAttribute('cx', sp.x.toFixed(1));
        sp.el.setAttribute('cy', sp.y.toFixed(1));
        sp.el.setAttribute('opacity', ((1 - sp.life) * 0.85).toFixed(2));
      }

      const active =
        flyers.length > 0 ||
        sparkles.length > 0 ||
        Math.abs(doorTarget - doorAngle) > 0.25 ||
        Math.abs(swayAngle) > 0.08 ||
        Math.abs(swayVel) > 0.08;

      if (active) {
        rafId = global.requestAnimationFrame(stepFrame);
      } else {
        stopRaf();
      }
    }

    function wake() {
      if (disposed || reducedMotion || rafId !== null) return;
      lastTime = 0;
      rafId = global.requestAnimationFrame(stepFrame);
    }

    return {
      flyNextOut(prevStep, nextStep) {
        const prevCount = Math.max(0, 3 - prevStep);
        const nextCount = Math.max(0, 3 - nextStep);
        const prevSlots = slotsMap[prevCount] || [];
        const nextSlots = slotsMap[nextCount] || [];
        const departing = prevSlots[0] || { id: 'b', x: 294, y: 119 };

        if (cageRoot) cageRoot.setAttribute('data-bird-count', String(nextCount));
        if (countText) {
          countText.textContent = String(nextCount);
          countText.setAttribute('fill', nextCount === 0 ? 'var(--g1-primary)' : 'var(--g1-ink)');
        }
        const badgeRect = countText ? countText.previousElementSibling : null;
        if (badgeRect) {
          badgeRect.setAttribute('stroke', nextCount === 0 ? 'var(--g1-primary)' : 'var(--g1z-cage-wire)');
        }

        if (perchGroup) {
          const departingEl = perchGroup.querySelector('[data-perch-bird="' + departing.id + '"]');
          if (departingEl && departingEl.parentNode) {
            departingEl.parentNode.removeChild(departingEl);
          }
          nextSlots.forEach((sp) => {
            const stayEl = perchGroup.querySelector('[data-perch-bird="' + sp.id + '"]');
            if (stayEl) {
              stayEl.setAttribute('transform', 'translate(' + sp.x + ' ' + sp.y + ') scale(1.18)');
            }
          });
        }

        if (reducedMotion || !skyLayer) {
          if (doorEl) doorEl.setAttribute('transform', 'rotate(66 244 82)');
          return;
        }

        doorTarget = 66;
        const wrap = document.createElementNS(SVG_NS, 'g');
        wrap.innerHTML = ART().renderProSongbirdSVG({ x: 0, y: 0, scale: 1, flying: true, delay: '0ms' });
        const birdEl = wrap.firstElementChild;
        if (birdEl) {
          skyLayer.appendChild(birdEl);
          flyers.push({
            el: birdEl,
            wingEl: birdEl.querySelector('.g1z-bird-wing-group'),
            tailEl: birdEl.querySelector('.g1z-bird-tail'),
            startX: departing.x,
            startY: departing.y,
            t: 0,
            doorBurst: false,
            sparkCd: 70,
            sparkFlip: true
          });
          wake();
        }
      }
    };
  }

  function buildLearnBirdcagesSlide() {
    const STEP_CAPTIONS = [
      'في القفص 3 عصافير جميلة.',
      'طار عصفور واحد! بقي في القفص عصفوران (2).',
      'طار عصفور آخر! بقي في القفص عصفور واحد (1).',
      'عندما لا توجد عصافير في القفص أقول: إنّ عددها صِفْرٌ، ثمّ أكتبه: 0.'
    ];
    return {
      id: 'l4_learn_cages_3to0',
      title: 'أتعلم: قفص العصافير',
      mount(ctx) {
        const bag = createTimerBag();
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        let solved = Boolean(
          saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted')
        );
        let step = solved ? 3 : Math.min(3, Math.max(0, Number(savedData.step) || 0));

        function syncStepTexts() {
          const cap = ctx.stageEl.querySelector('#g1z-cage-caption-text');
          if (cap) cap.textContent = STEP_CAPTIONS[step];

          if (step < 3) {
            ctx.setFeedback('idle', 'اضغط على الزرّ بالأسفل لمتابعة طيران عصفور تلو الآخر.');
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'متابعة: يطير عصفور',
              disabled: false,
              onClick: advanceBird
            });
          } else {
            ctx.setFeedback('correct', STEP_CAPTIONS[3]);
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'فهمتُ الصّفر · التالي',
              disabled: false,
              onClick: () => ctx.goNext()
            });
          }
        }

        let flightCtrl = null;

        function advanceBird() {
          if (step >= 3) return;
          const prevStep = step;
          step += 1;
          ctx.setSteps(4, step);
          ctx.saveSlideState({ step });
          ctx.playStepHop(step);
          ctx.speakNow(STEP_CAPTIONS[step]);
          if (flightCtrl) {
            flightCtrl.flyNextOut(prevStep, step);
          }
          if (step === 3 && !solved) {
            solved = true;
            ctx.markSlideCompleted({ independent: true });
          }
          syncStepTexts();
        }

        function render(speakPrompt) {
          bag.reset();
          ctx.setSteps(4, step);
          ctx.setStageSceneKind('default');
          const promptText = 'أَتَعَلَّمُ: كَمْ عُصْفورًا في الْقَفَصِ؟';
          ctx.setPrompt(promptText, { speak: speakPrompt, speakText: promptText });

          ctx.stageEl.innerHTML =
            '<div class="g1z-layout">' +
            '<div class="g1z-scene-box">' +
            ART().renderBirdcagesScene(step) +
            '</div>' +
            '<div class="g1z-visual-helper">' +
            '<div id="g1z-cage-caption-text">' +
            STEP_CAPTIONS[step] +
            '</div>' +
            '</div>' +
            '</div>';

          const svg = ctx.stageEl.querySelector('#g1z-cages-svg');
          flightCtrl = attachCageFlightController(svg, bag, ctx);
          syncStepTexts();
        }

        render(true);
        return () => bag.clear();
      }
    };
  }

  /* ========================================================================
     SCREEN 4: Textbook p. 14 Write '0' (Guided Counter-Clockwise Oval)
     ======================================================================== */
  function buildLearnWriteZeroGuidedSlide() {
    return {
      id: 'l4_learn_write_zero_guided',
      title: 'أتعلم: كتابة العدد 0',
      mount(ctx) {
        const bag = createTimerBag();
        const saved = ctx.getSlideRecord();
        let solved = Boolean(
          saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted')
        );
        let usedHelp = Boolean(saved && saved.assisted);
        let writeCtrl = null;

        function cleanupTracer() {
          if (writeCtrl && typeof writeCtrl.cleanup === 'function') writeCtrl.cleanup();
          writeCtrl = null;
        }

        function render(speakPrompt) {
          bag.reset();
          cleanupTracer();
          ctx.setSteps(0, 0);
          ctx.setStageSceneKind('tracer');
          const promptText = 'أكتبُ العددَ 0 (صِفْرٌ) بدءًا من النقطة الزرقاء عكس عقارب الساعة.';
          ctx.setPrompt(promptText, { speak: speakPrompt, speakText: promptText });

          ctx.stageEl.innerHTML =
            '<div class="g1z-layout">' +
            '<div class="g1z-trace-header">' +
            '<span>المصطلح: صِفْرٌ (<bdi dir="ltr">zero</bdi>)</span>' +
            '<bdi dir="ltr">0</bdi>' +
            '</div>' +
            '<div id="g1z-guided-zero-mount"></div>' +
            '</div>';

          const mountEl = ctx.stageEl.querySelector('#g1z-guided-zero-mount');
          writeCtrl = global.G1WriteStage.mountController(mountEl, ctx, {
            digit: '0',
            tier: 'guided',
            label: '0',
            title: 'مرّر قلمك حول الشكل البيضوي عكس عقارب الساعة',
            timers: bag,
            solved,
            idleMessage: 'ابدأ من النقطة الزرقاء أعلى اليمين وأكمل الدائرة حتى النهاية.',
            fallbackErrorMessage: 'ابدأ من النقطة الزرقاء واتّبع السّهم حتى تغلق الدائرة.',
            onPass(_res, usedTracerHelp) {
              if (usedTracerHelp) usedHelp = true;
              solved = true;
              ctx.markSlideCompleted({ independent: !usedHelp, assisted: usedHelp });
              ctx.playSuccess();
              ctx.setFeedback('correct', 'أحسنت! كتبت العدد صِفْرٌ (0) باتجاه صحيح.');
              ctx.speakNow('أحسنت! كتبت العدد صفر');
              ctx.setPrimaryAction({
                mode: 'continue',
                label: 'التالي',
                disabled: false,
                onClick: () => ctx.goNext()
              });
            }
          });

          if (solved) {
            ctx.setFeedback('correct', 'رائع! كتبت العدد صِفْرٌ (0) بالاتجاه الصحيح.');
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'التالي',
              disabled: false,
              onClick: () => ctx.goNext()
            });
          }
        }

        render(true);
        return () => {
          bag.clear();
          cleanupTracer();
        };
      }
    };
  }

  /* ========================================================================
     SCREEN 5: Textbook p. 14 أتحدث (Single-Focus 2-Stage: Empty 2 Balls -> Rule)
     ======================================================================== */
  function buildTalkTwoBallsSlide() {
    const OPTIONS = [
      { id: 'add', text: 'أضيف كرة ثالثة إلى الوعاء', correct: false },
      { id: 'remove_all', text: 'أُخرج الكرتين كلتيهما فيصبح العدد <bdi dir="ltr">0</bdi>', plainText: 'أخرج الكرتين كلتيهما فيصبح العدد صفر', correct: true },
      { id: 'leave_one', text: 'أترك كرة واحدة داخل الوعاء', correct: false }
    ];
    return {
      id: 'l4_talk_two_balls',
      title: 'أتحدث: في وعاء كرتان',
      mount(ctx) {
        const bag = createTimerBag();
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        let solved = Boolean(
          saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted')
        );
        let removedIds = Array.isArray(savedData.removedIds)
          ? savedData.removedIds.slice()
          : solved
            ? ['b1', 'b2']
            : [];
        let selectedBallId = null;
        let selectedRuleId = solved ? 'remove_all' : savedData.selectedRuleId || null;
        let wrongRuleId = null;
        let wrongRuleAttempts = Number(savedData.wrongRuleAttempts) || 0;

        function syncTalkBottomAndControls(focusFirstRule, keepHint) {
          const bowlEmpty = removedIds.length === 2;
          ctx.setSteps(2, bowlEmpty ? 1 : 0);

          const trayEl = ctx.stageEl.querySelector('.g1z-drop-tray');
          if (trayEl && bowlEmpty) {
            trayEl.setAttribute('data-ready', 'false');
            trayEl.setAttribute('data-hover', 'false');
            trayEl.setAttribute('data-done', 'true');
            trayEl.setAttribute('aria-disabled', 'true');
            trayEl.removeAttribute('tabindex');
          }

          const layoutEl = ctx.stageEl.querySelector('.g1z-layout');
          if (layoutEl) {
            layoutEl.classList.toggle('has-rules', bowlEmpty);
          }

          const emptyLabelEl = ctx.stageEl.querySelector('#g1z-talk-bowl-empty-text');
          if (emptyLabelEl) {
            emptyLabelEl.setAttribute('opacity', bowlEmpty ? '1' : '0');
          }

          const bottomEl = ctx.stageEl.querySelector('#g1z-talk-bottom');
          if (bottomEl) {
            if (bowlEmpty) {
              bottomEl.innerHTML =
                '<div class="g1z-rule-list">' +
                OPTIONS.map(
                  (opt) =>
                    '<button type="button" class="g1z-rule-btn" data-rule-id="' +
                    opt.id +
                    '" aria-pressed="' +
                    String(selectedRuleId === opt.id) +
                    '" aria-invalid="' +
                    String(wrongRuleId === opt.id) +
                    '">' +
                    opt.text +
                    '</button>'
                ).join('') +
                '</div>';
              if (focusFirstRule) {
                const firstBtn = bottomEl.querySelector('.g1z-rule-btn');
                if (firstBtn) firstBtn.focus();
              }
            } else {
              bottomEl.innerHTML =
                '<div class="g1z-status-pill" data-empty="false">الكرات داخل الوعاء: <bdi dir="ltr">' +
                String(2 - removedIds.length) +
                '</bdi> (أفرغ الوعاء أولاً)</div>';
            }
          }

          if (!bowlEmpty) {
            if (!keepHint && !selectedBallId) {
              ctx.setFeedback('idle', 'أخرج الكرتين من الوعاء لتظهر الخطوة التالية.');
            }
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: true,
              onClick: () => {}
            });
            return;
          }

          if (solved) {
            ctx.setFeedback('correct', 'ممتاز! بإخراج الكرتين يصبح عدد الكرات في الوعاء صفراً (0).');
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'التالي',
              disabled: false,
              onClick: () => ctx.goNext()
            });
          } else {
            if (!keepHint) {
              ctx.setFeedback('idle', 'اختر الجملة التي تصف ما فعلناه بالوعاء ثم اضغط تحقّق.');
            }
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: !selectedRuleId,
              onClick() {
                const chosen = OPTIONS.find((o) => o.id === selectedRuleId);
                if (chosen && chosen.correct) {
                  solved = true;
                  ctx.markSlideCompleted({ independent: wrongRuleAttempts === 0 });
                  ctx.playSuccess();
                  ctx.speakNow('أحسنت! نخرج الكرتين جميعاً حتى يصبح العدد صفراً');
                  syncTalkBottomAndControls(false, false);
                } else {
                  wrongRuleId = selectedRuleId;
                  wrongRuleAttempts += 1;
                  ctx.saveSlideState({ removedIds, selectedRuleId, wrongRuleAttempts });
                  ctx.playHint();
                  ctx.setFeedback('hint', 'تذكر ما فعلناه الآن: أخرجنا الكرتين ولم يبق في الوعاء شيء.');
                  ctx.speakNow('تذكر ما فعلناه الآن: أخرجنا الكرتين');
                  syncTalkBottomAndControls(false, true);
                }
              }
            });
          }
        }

        function render(speakPrompt) {
          bag.reset();
          ctx.setStageSceneKind('default');
          const promptText = 'أَتَحَدَّثُ: في وِعاءٍ كُرَتانِ، ماذا أَفْعَلُ حَتّى يُصْبِحَ عَدَدُ الْكُراتِ في الْوِعاءِ صِفْرًا؟';
          ctx.setPrompt(promptText, { speak: speakPrompt, speakText: promptText });

          ctx.stageEl.innerHTML =
            '<div class="g1z-layout' +
            (removedIds.length === 2 ? ' has-rules' : '') +
            '">' +
            '<div class="g1z-scene-box is-tall">' +
            ART().renderTwoBallsBowlScene(removedIds, selectedBallId, false) +
            '</div>' +
            '<div class="g1z-talk-bottom" id="g1z-talk-bottom"></div>' +
            '</div>';

          const svg = ctx.stageEl.querySelector('#g1z-talk-svg');
          const meta = ART().BALLS_VESSEL_META;
          const physics = attachVesselDropPhysics(svg, {
            bag,
            ctx,
            meta,
            renderItem: (b) => ART().renderBallSVG(b.colorIdx)
          });
          physics.hydrateSettled(removedIds);

          const bottomEl = ctx.stageEl.querySelector('#g1z-talk-bottom');
          if (bottomEl) {
            bag.on(bottomEl, 'click', (e) => {
              if (solved) return;
              const btn = e.target && e.target.closest ? e.target.closest('.g1z-rule-btn') : null;
              if (!btn) return;
              const hadWrong = Boolean(wrongRuleId);
              selectedRuleId = btn.getAttribute('data-rule-id');
              wrongRuleId = null;
              ctx.saveSlideState({ removedIds, selectedRuleId, wrongRuleAttempts });
              ctx.playPop();
              const optObj = OPTIONS.find((o) => o.id === selectedRuleId);
              if (optObj) ctx.speakNow(optObj.plainText || optObj.text);
              syncTalkBottomAndControls(false, !hadWrong);
            });
          }

          if (removedIds.length < 2) {
            wireVesselRemovalInteractions(svg, {
              bag,
              ctx,
              meta,
              physics,
              dropSelector: '.g1z-drop-tray',
              selectHint: 'الآن اضغط على السّلة الجانبية لإخراج الكرة.',
              getSelected: () => selectedBallId,
              setSelected(val) {
                selectedBallId = val;
              },
              getRemovedCount: () => removedIds.length,
              onDeselect: () => syncTalkBottomAndControls(false, false),
              onBeforePhysicsDrop(id) {
                if (!removedIds.includes(id)) removedIds.push(id);
                selectedBallId = null;
                ctx.saveSlideState({ removedIds });
              },
              onAfterPhysicsDrop(_id, viaKeyboard) {
                const remAfter = 2 - removedIds.length;
                if (remAfter === 0) {
                  ctx.speakNow('أفرغت الوعاء! الآن اختر العبارة الصحيحة');
                } else if (viaKeyboard) {
                  const nextBall = svg.querySelector('.g1z-drag-item');
                  if (nextBall) nextBall.focus();
                }
                syncTalkBottomAndControls(viaKeyboard && remAfter === 0, false);
              }
            });
          }

          syncTalkBottomAndControls(false, false);
        }

        render(true);
        return () => bag.clear();
      }
    };
  }

  /* ========================================================================
     SCREEN 6: Warm-Up Contrast Ramp (Empty 0 Group vs Non-Empty Groups 2 & 3)
     ======================================================================== */
  function buildContrastZeroVsGroupSlide() {
    const CARDS = [
      { id: 'c2', count: 2, kind: 'berries', label: 'سلّة فيها تفاحتان' },
      { id: 'c0', count: 0, kind: 'empty', label: 'سلّة فارغة' },
      { id: 'c3', count: 3, kind: 'oranges', label: 'سلّة فيها ثلاث برتقالات' }
    ];
    return {
      id: 'l4_contrast_zero_vs_group',
      title: 'تمييز: الصفر مقابل المجموعات الأخرى',
      mount(ctx) {
        const bag = createTimerBag();
        const saved = ctx.getSlideRecord();
        const savedData = (saved && saved.data) || {};
        let solved = Boolean(
          saved && (saved.status === 'completed_independent' || saved.status === 'completed_assisted')
        );
        let usedHelp = Boolean((saved && saved.assisted) || savedData.assisted);
        let errCount = Number(savedData.errCount) || 0;
        let visualHelperOpen = Boolean(savedData.visualHelperOpen);
        let selectedId = solved ? 'c0' : savedData.selectedId || null;
        let wrongId = null;

        function render(speakPrompt) {
          bag.reset();
          ctx.setSteps(0, 0);
          ctx.setStageSceneKind('default');
          const promptText = 'أيّ سلّةٍ يمثّل ما بداخلها العدد صِفْرٌ (0)؟';
          ctx.setPrompt(promptText, { speak: speakPrompt, speakText: promptText });

          const cardsHtml = CARDS.map(
            (card) =>
              '<button type="button" class="g1z-pic-card" data-pic-id="' +
              card.id +
              '" aria-pressed="' +
              String(selectedId === card.id) +
              '" aria-invalid="' +
              String(wrongId === card.id) +
              '" aria-label="' +
              card.label +
              '">' +
              ART().renderContrastGroupMiniSVG(card.kind, card.count, visualHelperOpen) +
              '<span class="g1z-pic-label">' +
              card.label +
              '</span>' +
              '</button>'
          ).join('');

          const helperBox = visualHelperOpen
            ? '<div class="g1z-visual-helper" data-visual-helper="open">' +
              'ابحث عن السلّة الفارغة التي لا يظهر فيها أي ثمار؛ السلّة الفارغة تمثّل صِفْرٌ (0).' +
              '</div>'
            : '';

          ctx.stageEl.innerHTML =
            '<div class="g1z-layout' +
            (visualHelperOpen ? ' has-scaffold' : '') +
            '">' +
            '<div class="g1z-pic-grid">' +
            cardsHtml +
            '</div>' +
            helperBox +
            '</div>';

          ctx.stageEl.querySelectorAll('.g1z-pic-card').forEach((btn) => {
            bag.on(btn, 'click', () => {
              if (solved) return;
              selectedId = btn.getAttribute('data-pic-id');
              wrongId = null;
              ctx.saveSlideState({ selectedId, errCount, visualHelperOpen, assisted: usedHelp });
              ctx.playPop();
              const info = CARDS.find((c) => c.id === selectedId);
              if (info) ctx.speakNow(info.label);
              render(false);
            });
          });

          if (solved) {
            ctx.setFeedback('correct', 'ممتاز! السلّة الفارغة هي التي تمثّل العدد صِفْرٌ (0).');
            ctx.setPrimaryAction({
              mode: 'continue',
              label: 'التالي',
              disabled: false,
              onClick: () => ctx.goNext()
            });
          } else {
            ctx.setFeedback('idle', 'اختر السلّة الفارغة ثم اضغط تحقّق.');
            ctx.setPrimaryAction({
              mode: 'check',
              label: 'تحقّق',
              disabled: !selectedId,
              onClick() {
                if (selectedId === 'c0') {
                  solved = true;
                  ctx.markSlideCompleted({ independent: !usedHelp, assisted: usedHelp });
                  ctx.playSuccess();
                  ctx.speakNow('صحيح! السلة الفارغة هي صفر');
                  render(false);
                } else {
                  errCount += 1;
                  wrongId = selectedId;
                  visualHelperOpen = true;
                  usedHelp = true;
                  ctx.saveSlideState({ selectedId, errCount, visualHelperOpen: true, assisted: true });
                  const rec = ctx.getSlideRecord();
                  if (rec && !rec.assisted) {
                    rec.assisted = true;
                    ctx.saveSlideState({});
                  }
                  ctx.playHint();
                  ctx.setFeedback('hint', 'هذه السّلة تحتوي على فواكه، ليست فارغة! اختر السّلة الخالية تماماً.');
                  ctx.speakNow('اختر السلة الخالية تماماً');
                  render(false);
                }
              }
            });
          }
        }

        render(true);
        return () => bag.clear();
      }
    };
  }

  global.G1ZeroTemplates1 = {
    NUM_WORDS_ZERO,
    createTimerBag,
    hasTracerInk,
    didTracerUseHelp,
    attachRemoveInteraction,
    createZeroCounterActivitySlide,
    buildAllPart1Slides() {
      return [
        buildWarmupRemoveSlide(),
        buildExploreBasketSlide(),
        buildLearnBirdcagesSlide(),
        buildLearnWriteZeroGuidedSlide(),
        buildTalkTwoBallsSlide(),
        buildContrastZeroVsGroupSlide()
      ];
    }
  };
})(window);
