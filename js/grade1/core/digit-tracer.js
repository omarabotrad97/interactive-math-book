/* ==========================================================================
   Shared Guided Digit Tracing & Writing Component — Grade 1 (Step B2)
   - Textbook-faithful 3-line guide (top solid, coral dashed midline, baseline).
   - 3 Pedagogical Tiers:
       1. 'guided'      : clear dotted outline + blue start dot + directional arrows + firefly animation.
       2. 'faded'       : lighter dotted guide + start dot only (reduced scaffolding).
       3. 'independent' : clean ruled lines + optional help toggle + honest visual comparison model.
   - Completely decoupled from lesson-specific art/DOM engines: looks up paths from
     window.G1DigitDefinitions or an injected `definition` option.
   - Preserves exact stroke validation tolerances, error reasons, and resource cleanup.
   ========================================================================== */

(function attachG1DigitTracer(global) {
  'use strict';

  const VIEWBOX = 240;

  function dist(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function pointToSegmentDist(p, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const lenSq = dx * dx + dy * dy;
    if (lenSq <= 0.0001) return dist(p, a);
    let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq;
    t = Math.max(0, Math.min(1, t));
    return dist(p, { x: a.x + t * dx, y: a.y + t * dy });
  }

  function minDistToPolyline(p, pts) {
    let best = Infinity;
    for (let i = 0; i < pts.length - 1; i += 1) {
      const d = pointToSegmentDist(p, pts[i], pts[i + 1]);
      if (d < best) best = d;
    }
    return best;
  }

  function renderArrowSVG(a, opacity) {
    return (
      '<g transform="translate(' +
      a.x +
      ' ' +
      a.y +
      ') rotate(' +
      a.angle +
      ')" opacity="' +
      opacity +
      '">' +
      '<path d="M-8 -6 L4 0 L-8 6" fill="none" stroke="var(--g1n-guide-arrow)" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</g>'
    );
  }

  function resolveDigitKey(opts) {
    const raw = opts && opts.value !== undefined ? opts.value : opts ? opts.digit : 1;
    if (raw === undefined || raw === null || raw === '') return '1';
    if (typeof raw === 'number' && (!Number.isFinite(raw) || raw === 0)) return '1';
    return String(raw).trim() || '1';
  }

  function lookupSpec(opts, key) {
    if (opts && opts.definition && typeof opts.definition === 'object') {
      return opts.definition;
    }
    const Defs = global.G1DigitDefinitions;
    if (Defs && typeof Defs.get === 'function') {
      const found = Defs.get(key);
      if (found) return found;
    }
    return {
      d: 'M 120 48 L 120 192',
      start: { x: 120, y: 48 },
      arrows: [],
      waypoints: [
        { x: 120, y: 52 },
        { x: 120, y: 120 },
        { x: 120, y: 188 }
      ]
    };
  }

  /**
   * @typedef {Object} DigitStrokeChangeInfo
   * @property {boolean} hasInk - Whether total drawn stroke length meets minimum ink threshold (14 viewBox units).
   * @property {number} strokeCount - Number of captured strokes currently on the canvas.
   */

  /**
   * @typedef {Object} DigitEvalResult
   * @property {boolean} ok
   * @property {string} [reason] - Failure reason: 'too_short' | 'too_small' | 'off_track' | 'missing_stroke' | 'wrong_start' | 'incomplete'
   * @property {string} message - Child-friendly Arabic feedback message.
   * @property {boolean} [honestPractice] - True in independent tier without visual guide overlay.
   * @property {boolean} [usedHelp] - True if student activated help guide overlay or keyboard assistance.
   */

  /**
   * @typedef {Object} DigitTracerInstance
   * @property {function(): DigitEvalResult} evaluate
   * @property {function(): void} clear
   * @property {function(): void} playDemo
   * @property {function(): void} showComparisonModel
   * @property {function(): boolean} getUsedHelp
   * @property {function(): void} cleanup
   */

  /**
   * Mount an isolated interactive digit tracing canvas into `container`.
   *
   * @param {HTMLElement} container
   * @param {Object} [options]
   * @param {number|string} [options.digit=1]
   * @param {number|string} [options.value] - Preferred general numeral/multi-digit identifier (e.g. '4', 5, '10').
   * @param {Object} [options.definition] - Optional custom stroke/evaluation definition overriding registry lookup.
   * @param {'guided'|'faded'|'independent'} [options.tier='guided']
   * @param {function(DigitStrokeChangeInfo): void} [options.onStrokeChange]
   * @param {function(): void} [options.onDemo]
   * @param {function(boolean): void} [options.onHelpToggle]
   * @returns {DigitTracerInstance}
   */
  function mountDigitTracer(container, options) {
    const opts = options || {};
    const digitKey = resolveDigitKey(opts);
    const numericHint = Number(digitKey);
    const displayLabel = opts.label || digitKey;
    const tier = opts.tier || 'guided'; // 'guided' | 'faded' | 'independent'
    const spec = lookupSpec(opts, digitKey);

    let strokes = []; // Array of arrays of {x, y}
    let activeStroke = null;
    let activePointerId = null;
    let usedHelp = false;
    let keyboardAssisted = false;
    let helpOverlayVisible = tier !== 'independent';
    let comparisonVisible = false;
    let fireflyTimer = null;
    let rafId = null;
    let destroyed = false;

    const showStartDot = tier === 'guided' || tier === 'faded';
    const showArrows = tier === 'guided';
    const guideOpacity = tier === 'guided' ? '0.92' : tier === 'faded' ? '0.42' : '0';

    const arrows = Array.isArray(spec.arrows) ? spec.arrows : [];
    const arrowsHtml = showArrows ? arrows.map((a) => renderArrowSVG(a, '0.9')).join('') : '';
    const startDots = Array.isArray(spec.strokeGroups)
      ? spec.strokeGroups.map((g) => g.start)
      : [spec.start || { x: 120, y: 48 }];
    const startDotsHtml = showStartDot
      ? startDots
          .map(
            (st) =>
              '<circle cx="' +
              st.x +
              '" cy="' +
              st.y +
              '" r="9" fill="var(--g1n-guide-arrow)" stroke="var(--g1-surface)" stroke-width="2.6"/>'
          )
          .join('')
      : '';
    const subPathsHtml = Array.isArray(spec.strokeGroups)
      ? spec.strokeGroups
          .map(
            (g, idx) =>
              '<path class="g1n-canonical-subpath" data-substroke="' +
              idx +
              '" d="' +
              g.d +
              '" fill="none" stroke="none"/>'
          )
          .join('')
      : '';
    const primaryStart = spec.start || startDots[0] || { x: 120, y: 48 };

    container.innerHTML =
      '<div class="g1n-tracer-panel">' +
      '<div class="g1n-tracer-board" data-tier="' +
      tier +
      '" data-status="idle">' +
      '<svg class="g1n-tracer-svg g1n-interactive" viewBox="0 0 240 240" role="application" aria-label="لوحة كتابة العدد ' +
      displayLabel +
      '">' +
      /* Textbook 3-line handwriting guide */
      '<line x1="16" y1="46" x2="224" y2="46" stroke="var(--g1n-guide-line)" stroke-width="2"/>' +
      '<line x1="16" y1="120" x2="224" y2="120" stroke="var(--g1n-guide-mid)" stroke-width="2" stroke-dasharray="7 6"/>' +
      '<line x1="16" y1="194" x2="224" y2="194" stroke="var(--g1n-guide-line)" stroke-width="2"/>' +
      /* Optional / Guided Model Path */
      '<g class="g1n-guide-layer" opacity="' +
      guideOpacity +
      '">' +
      '<path class="g1n-canonical-path" d="' +
      spec.d +
      '" fill="none" stroke="var(--g1n-guide-track)" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>' +
      subPathsHtml +
      '<path d="' +
      spec.d +
      '" fill="none" stroke="var(--g1n-guide-arrow)" stroke-width="3.2" stroke-dasharray="6 8" stroke-linecap="round" stroke-linejoin="round" opacity="0.72"/>' +
      arrowsHtml +
      startDotsHtml +
      '</g>' +
      /* Comparison overlay (for honest independent comparison) */
      '<g class="g1n-compare-layer" opacity="0">' +
      '<path d="' +
      spec.d +
      '" fill="none" stroke="var(--g1n-ink-model)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="10 8"/>' +
      '</g>' +
      /* Child ink strokes */
      '<g class="g1n-ink-layer"></g>' +
      /* Animated firefly guide dot */
      '<g class="g1n-firefly-layer" opacity="0">' +
      '<circle class="g1n-firefly-halo" cx="' +
      primaryStart.x +
      '" cy="' +
      primaryStart.y +
      '" r="18" fill="var(--g1n-firefly-halo)"/>' +
      '<circle class="g1n-firefly-core" cx="' +
      primaryStart.x +
      '" cy="' +
      primaryStart.y +
      '" r="8.5" fill="var(--g1n-firefly)" stroke="var(--g1-ink)" stroke-width="1.8"/>' +
      '</g>' +
      '</svg>' +
      '</div>' +
      '<div class="g1n-tracer-tools">' +
      '<button type="button" class="g1-btn g1n-tool-btn g1n-interactive" data-tracer-act="demo">شاهد الحركة</button>' +
      (tier === 'independent'
        ? '<button type="button" class="g1-btn g1n-tool-btn g1n-interactive" data-tracer-act="help" aria-pressed="false">إظهار الدليل</button>'
        : '') +
      '<button type="button" class="g1-btn g1n-tool-btn g1n-interactive" data-tracer-act="clear">مسح</button>' +
      '</div>' +
      '</div>';

    const board = container.querySelector('.g1n-tracer-board');
    const svg = container.querySelector('.g1n-tracer-svg');
    const guideLayer = container.querySelector('.g1n-guide-layer');
    const compareLayer = container.querySelector('.g1n-compare-layer');
    const canonicalPath = container.querySelector('.g1n-canonical-path');
    const inkLayer = container.querySelector('.g1n-ink-layer');
    const fireflyLayer = container.querySelector('.g1n-firefly-layer');
    const fireflyHalo = container.querySelector('.g1n-firefly-halo');
    const fireflyCore = container.querySelector('.g1n-firefly-core');

    function toSvgPoint(clientX, clientY) {
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return { x: 120, y: 120 };
      const x = ((clientX - rect.left) / rect.width) * VIEWBOX;
      const y = ((clientY - rect.top) / rect.height) * VIEWBOX;
      return {
        x: Math.max(4, Math.min(VIEWBOX - 4, x)),
        y: Math.max(4, Math.min(VIEWBOX - 4, y))
      };
    }

    function renderInk() {
      if (!inkLayer) return;
      const paths = strokes
        .filter((st) => st.length > 0)
        .map((st) => {
          if (st.length === 1) {
            return (
              '<circle cx="' +
              st[0].x.toFixed(1) +
              '" cy="' +
              st[0].y.toFixed(1) +
              '" r="7" fill="var(--g1n-ink-stroke)"/>'
            );
          }
          const d = st
            .map((pt, i) => (i === 0 ? 'M ' : 'L ') + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1))
            .join(' ');
          return (
            '<path d="' +
            d +
            '" fill="none" stroke="var(--g1n-ink-stroke)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>'
          );
        })
        .join('');
      inkLayer.innerHTML = paths;
    }

    function getTotalDrawnLength() {
      let total = 0;
      strokes.forEach((st) => {
        for (let i = 1; i < st.length; i += 1) {
          total += dist(st[i - 1], st[i]);
        }
      });
      return total;
    }

    function notifyChange() {
      if (destroyed) return;
      const hasInk = getTotalDrawnLength() >= 14;
      if (typeof opts.onStrokeChange === 'function') {
        opts.onStrokeChange({ hasInk, strokeCount: strokes.length });
      }
    }

    function stopFirefly() {
      if (fireflyTimer) {
        global.clearTimeout(fireflyTimer);
        fireflyTimer = null;
      }
      if (rafId) {
        global.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (fireflyLayer) fireflyLayer.setAttribute('opacity', '0');
    }

    function playFireflyDemo() {
      if (destroyed) return;
      stopFirefly();
      const subPaths = Array.from(container.querySelectorAll('.g1n-canonical-subpath'));
      const demoPaths = subPaths.length ? subPaths : canonicalPath ? [canonicalPath] : [];
      if (!demoPaths.length || typeof demoPaths[0].getTotalLength !== 'function') return;
      const reducedMotion =
        global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const segs = demoPaths
        .map((pEl) => ({ el: pEl, len: pEl.getTotalLength() }))
        .filter((s) => s.len > 1);
      if (reducedMotion || !segs.length) {
        guideLayer.setAttribute('opacity', '0.92');
        fireflyLayer.setAttribute('opacity', '1');
        fireflyHalo.setAttribute('cx', String(primaryStart.x));
        fireflyHalo.setAttribute('cy', String(primaryStart.y));
        fireflyCore.setAttribute('cx', String(primaryStart.x));
        fireflyCore.setAttribute('cy', String(primaryStart.y));
        fireflyTimer = global.setTimeout(() => {
          fireflyTimer = null;
          if (destroyed) return;
          fireflyLayer.setAttribute('opacity', '0');
          if (!helpOverlayVisible) guideLayer.setAttribute('opacity', '0');
        }, 1200);
        return;
      }

      const prevOpacity = guideLayer.getAttribute('opacity');
      if (Number(prevOpacity) < 0.35) {
        guideLayer.setAttribute('opacity', '0.55');
      }
      fireflyLayer.setAttribute('opacity', '1');
      const totalLenAll = segs.reduce((acc, s) => acc + s.len, 0);
      const startTime = performance.now();
      const duration =
        typeof spec.demoDuration === 'number'
          ? spec.demoDuration
          : numericHint === 1
            ? 1200
            : segs.length > 1
              ? 2200
              : 1900;

      function pointAcrossSegs(distAlong) {
        let acc = 0;
        for (let i = 0; i < segs.length; i += 1) {
          if (distAlong <= acc + segs[i].len || i === segs.length - 1) {
            return segs[i].el.getPointAtLength(Math.max(0, Math.min(segs[i].len, distAlong - acc)));
          }
          acc += segs[i].len;
        }
        return primaryStart;
      }

      function tick(now) {
        rafId = null;
        if (destroyed) return;
        const t = Math.min(1, (now - startTime) / duration);
        const pt = pointAcrossSegs(t * totalLenAll);
        fireflyHalo.setAttribute('cx', pt.x.toFixed(1));
        fireflyHalo.setAttribute('cy', pt.y.toFixed(1));
        fireflyCore.setAttribute('cx', pt.x.toFixed(1));
        fireflyCore.setAttribute('cy', pt.y.toFixed(1));
        if (t < 1) {
          rafId = global.requestAnimationFrame(tick);
        } else {
          fireflyTimer = global.setTimeout(() => {
            fireflyTimer = null;
            if (destroyed) return;
            fireflyLayer.setAttribute('opacity', '0');
            if (!helpOverlayVisible && tier === 'independent') {
              guideLayer.setAttribute('opacity', '0');
            }
          }, 420);
        }
      }

      rafId = global.requestAnimationFrame(tick);
    }

    function clearCanvas() {
      if (destroyed) return;
      strokes = [];
      activeStroke = null;
      activePointerId = null;
      comparisonVisible = false;
      compareLayer.setAttribute('opacity', '0');
      board.setAttribute('data-status', 'idle');
      renderInk();
      notifyChange();
    }

    function showComparisonModel() {
      if (destroyed) return;
      comparisonVisible = true;
      compareLayer.setAttribute('opacity', '1');
    }

    function onPointerDown(ev) {
      if (destroyed) return;
      if (ev.button !== undefined && ev.button !== 0 && ev.pointerType === 'mouse') return;
      ev.preventDefault();
      stopFirefly();
      activePointerId = ev.pointerId;
      try {
        svg.setPointerCapture(ev.pointerId);
      } catch (_) {
        /* Ignore capture error in synthetic tests */
      }
      const pt = toSvgPoint(ev.clientX, ev.clientY);
      activeStroke = [pt];
      strokes.push(activeStroke);
      renderInk();
      notifyChange();
    }

    function onPointerMove(ev) {
      if (destroyed || !activeStroke || ev.pointerId !== activePointerId) return;
      ev.preventDefault();
      const pt = toSvgPoint(ev.clientX, ev.clientY);
      const last = activeStroke[activeStroke.length - 1];
      if (!last || dist(last, pt) >= 3) {
        activeStroke.push(pt);
        renderInk();
      }
    }

    function onPointerUp(ev) {
      if (destroyed || !activeStroke || ev.pointerId !== activePointerId) return;
      try {
        svg.releasePointerCapture(ev.pointerId);
      } catch (_) {
        /* Ignore */
      }
      activeStroke = null;
      activePointerId = null;
      notifyChange();
    }

    svg.addEventListener('pointerdown', onPointerDown);
    svg.addEventListener('pointermove', onPointerMove);
    svg.addEventListener('pointerup', onPointerUp);
    svg.addEventListener('pointercancel', onPointerUp);
    svg.addEventListener('lostpointercapture', onPointerUp);

    /* Tool buttons */
    const demoBtn = container.querySelector('[data-tracer-act="demo"]');
    const clearBtn = container.querySelector('[data-tracer-act="clear"]');
    const helpBtn = container.querySelector('[data-tracer-act="help"]');

    function onDemoClick() {
      if (destroyed) return;
      playFireflyDemo();
      if (typeof opts.onDemo === 'function') opts.onDemo();
    }

    function onClearClick() {
      if (destroyed) return;
      clearCanvas();
    }

    function onHelpClick() {
      if (destroyed || !helpBtn) return;
      usedHelp = true;
      helpOverlayVisible = !helpOverlayVisible;
      helpBtn.setAttribute('aria-pressed', String(helpOverlayVisible));
      guideLayer.setAttribute('opacity', helpOverlayVisible ? '0.68' : '0');
      if (typeof opts.onHelpToggle === 'function') opts.onHelpToggle(helpOverlayVisible);
    }

    if (demoBtn) demoBtn.addEventListener('click', onDemoClick);
    if (clearBtn) clearBtn.addEventListener('click', onClearClick);
    if (helpBtn) helpBtn.addEventListener('click', onHelpClick);

    function findMissingStrokeMessage(groupCovs) {
      if (Array.isArray(spec.missingRules)) {
        for (let i = 0; i < spec.missingRules.length; i += 1) {
          const rule = spec.missingRules[i];
          const covMissing = (groupCovs[rule.groupIndex] || 0) < rule.minCoverage;
          const prereqsMet = (rule.requiresCompleted || []).every(
            (req) => (groupCovs[req.groupIndex] || 0) >= req.minCoverage
          );
          if (covMissing && prereqsMet && rule.message) {
            return rule.message;
          }
        }
      }
      /* Generic fallback for extensible multi-stroke / multi-digit specs */
      if (Array.isArray(spec.strokeGroups)) {
        const anyDrawn = groupCovs.some((c) => c >= 0.65);
        if (anyDrawn) {
          for (let j = 0; j < spec.strokeGroups.length; j += 1) {
            const g = spec.strokeGroups[j];
            if ((groupCovs[j] || 0) < 0.65 && g && g.missingMessage) {
              return g.missingMessage;
            }
          }
        }
      }
      return '';
    }

    /**
     * Evaluate drawn strokes with child-friendly tolerance.
     * - Guided/Faded: verifies minimum stroke length, sequential waypoint coverage,
     *   and reasonable proximity to canonical path (rejects single dots & wild scribbles).
     * - Independent: verifies real writing attempt inside the ruled lines (rejects dots/empty),
     *   reveals the textbook model overlay for visual self-comparison, and marks honest
     *   practice completion without falsely claiming OCR grading.
     * @returns {DigitEvalResult}
     */
    function evaluate() {
      const allPts = [];
      strokes.forEach((st) => st.forEach((p) => allPts.push(p)));
      const totalLen = getTotalDrawnLength();
      const fallbackMinLen =
        numericHint === 1 ? 75 : numericHint === 2 ? 150 : numericHint === 4 ? 150 : numericHint === 5 ? 185 : 175;
      const minLen = typeof spec.minLength === 'number' ? spec.minLength : fallbackMinLen;
      const shortThreshold =
        typeof spec.shortLength === 'number' ? spec.shortLength : Math.min(55, minLen * 0.45);

      if (allPts.length < 4 || totalLen < shortThreshold) {
        return {
          ok: false,
          reason: 'too_short',
          message: 'مرّر قلمك على طول مسار العدد من النقطة الزرقاء إلى النهاية.'
        };
      }

      if (tier === 'independent' && !helpOverlayVisible) {
        let minY = Infinity;
        let maxY = -Infinity;
        let minX = Infinity;
        let maxX = -Infinity;
        allPts.forEach((p) => {
          if (p.y < minY) minY = p.y;
          if (p.y > maxY) maxY = p.y;
          if (p.x < minX) minX = p.x;
          if (p.x > maxX) maxX = p.x;
        });
        const spanY = maxY - minY;
        const spanX = maxX - minX;
        const bounds = spec.independentBounds || {};
        const minSpanY = typeof bounds.minSpanY === 'number' ? bounds.minSpanY : 58;
        const minSpanX =
          typeof bounds.minSpanX === 'number' ? bounds.minSpanX : numericHint === 1 && !spec.isMultiDigit ? 0 : 28;
        if (spanY < minSpanY || spanX < minSpanX) {
          return {
            ok: false,
            reason: 'too_small',
            message: 'اكتب العدد بحجم واضح بين السطر العلوي والسطر السفلي.'
          };
        }
        showComparisonModel();
        board.setAttribute('data-status', 'done');
        return {
          ok: true,
          honestPractice: true,
          usedHelp: usedHelp || keyboardAssisted,
          message: 'رائع! أكملت التدريب على كتابة العدد. قارن خطّك بالنموذج الأزرق.'
        };
      }

      const corridorCfg = spec.corridor || {};
      const tierCorridor = tier === 'guided' ? corridorCfg.guided : corridorCfg.faded;
      const hitRadius =
        tierCorridor && typeof tierCorridor.hitRadius === 'number'
          ? tierCorridor.hitRadius
          : tier === 'guided'
            ? 36
            : 42;
      const corridorRadius =
        tierCorridor && typeof tierCorridor.corridorRadius === 'number'
          ? tierCorridor.corridorRadius
          : tier === 'guided'
            ? 46
            : 54;

      /* Multi-stroke digits (e.g. 4, 5, and multi-digit definitions): verify proximity and coverage of every stroke group regardless of lift order */
      if (Array.isArray(spec.strokeGroups) && spec.strokeGroups.length > 1) {
        let onTrackMulti = 0;
        allPts.forEach((pt) => {
          let bestD = Infinity;
          for (const g of spec.strokeGroups) {
            bestD = Math.min(bestD, minDistToPolyline(pt, g.waypoints));
          }
          if (bestD <= corridorRadius) onTrackMulti += 1;
        });
        const onTrackRatioMulti = onTrackMulti / allPts.length;
        const multiOnTrackMin = typeof corridorCfg.multiOnTrackMin === 'number' ? corridorCfg.multiOnTrackMin : 0.48;
        if (onTrackRatioMulti < multiOnTrackMin) {
          return {
            ok: false,
            reason: 'off_track',
            message: 'حاول البقاء قريبًا من المسار المنقّط، أو اضغط «شاهد الحركة».'
          };
        }

        const groupCovs = spec.strokeGroups.map((g) => {
          const hit = g.waypoints.filter((wp) => allPts.some((pt) => dist(pt, wp) <= hitRadius)).length;
          return hit / g.waypoints.length;
        });
        const missingMsg = findMissingStrokeMessage(groupCovs);
        if (missingMsg) {
          return {
            ok: false,
            reason: 'missing_stroke',
            message: missingMsg
          };
        }
        const allGroupsMin = typeof corridorCfg.allGroupsMin === 'number' ? corridorCfg.allGroupsMin : 0.6;
        const multiLengthRatio = typeof corridorCfg.multiLengthRatio === 'number' ? corridorCfg.multiLengthRatio : 0.58;
        if (groupCovs.some((c) => c < allGroupsMin) || totalLen < minLen * multiLengthRatio) {
          return {
            ok: false,
            reason: 'incomplete',
            message: 'أكمل مسار العدد حتى النهاية بدءًا من النقاط الزرقاء، ثم اضغط «تحقّق».'
          };
        }

        board.setAttribute('data-status', 'done');
        return {
          ok: true,
          honestPractice: false,
          usedHelp: usedHelp || keyboardAssisted,
          message: 'أحسنت! كتبت العدد ' + displayLabel + ' باتجاه صحيح وواضح.'
        };
      }

      /* Guided & Faded sequential corridor check (single-stroke numerals) */
      const waypoints = spec.waypoints || [];

      let wpIdx = 0;
      let onTrackCount = 0;
      allPts.forEach((pt) => {
        if (minDistToPolyline(pt, waypoints) <= corridorRadius) {
          onTrackCount += 1;
        }
        while (wpIdx < waypoints.length && dist(pt, waypoints[wpIdx]) <= hitRadius) {
          wpIdx += 1;
        }
      });

      const coverage = waypoints.length ? wpIdx / waypoints.length : 1;
      const onTrackRatio = onTrackCount / allPts.length;
      const hitEnd = waypoints.length
        ? allPts.some((pt) => dist(pt, waypoints[waypoints.length - 1]) <= hitRadius + 8)
        : true;
      const hitStart = waypoints.length ? allPts.some((pt) => dist(pt, waypoints[0]) <= hitRadius + 8) : true;

      const singleOnTrackMin = typeof corridorCfg.singleOnTrackMin === 'number' ? corridorCfg.singleOnTrackMin : 0.52;
      if (onTrackRatio < singleOnTrackMin) {
        return {
          ok: false,
          reason: 'off_track',
          message: 'حاول البقاء قريبًا من المسار المنقّط، أو اضغط «شاهد الحركة».'
        };
      }

      if (!hitStart) {
        return {
          ok: false,
          reason: 'wrong_start',
          message: 'ابدأ من النقطة الزرقاء واتبع اتجاه السهم.'
        };
      }

      const singleCoverageMin =
        typeof corridorCfg.singleCoverageMin === 'number' ? corridorCfg.singleCoverageMin : 0.65;
      const singleLengthRatio =
        typeof corridorCfg.singleLengthRatio === 'number' ? corridorCfg.singleLengthRatio : 0.6;
      if (coverage < singleCoverageMin || !hitEnd || totalLen < minLen * singleLengthRatio) {
        return {
          ok: false,
          reason: 'incomplete',
          message: 'أكمل مسار العدد حتى النهاية، ثم اضغط «تحقّق».'
        };
      }

      board.setAttribute('data-status', 'done');
      return {
        ok: true,
        honestPractice: false,
        usedHelp: usedHelp || keyboardAssisted,
        message: 'أحسنت! كتبت العدد ' + displayLabel + ' باتجاه صحيح وواضح.'
      };
    }

    function cleanup() {
      if (destroyed) return;
      destroyed = true;
      if (activePointerId !== null && svg && typeof svg.releasePointerCapture === 'function') {
        try {
          svg.releasePointerCapture(activePointerId);
        } catch (_) {
          /* Ignore release errors when capture is not held */
        }
      }
      activeStroke = null;
      activePointerId = null;
      stopFirefly();
      if (svg) {
        svg.removeEventListener('pointerdown', onPointerDown);
        svg.removeEventListener('pointermove', onPointerMove);
        svg.removeEventListener('pointerup', onPointerUp);
        svg.removeEventListener('pointercancel', onPointerUp);
        svg.removeEventListener('lostpointercapture', onPointerUp);
      }
      if (demoBtn) demoBtn.removeEventListener('click', onDemoClick);
      if (clearBtn) clearBtn.removeEventListener('click', onClearClick);
      if (helpBtn) helpBtn.removeEventListener('click', onHelpClick);
    }

    return {
      evaluate,
      clear: clearCanvas,
      playDemo: playFireflyDemo,
      showComparisonModel,
      getUsedHelp() {
        return usedHelp || keyboardAssisted;
      },
      cleanup
    };
  }

  const API = {
    mount: mountDigitTracer
  };

  global.G1DigitTracer = API;
  /* Compatibility alias preserved for Lesson 2 & existing callers */
  global.G1N123Tracer = API;
})(window);
