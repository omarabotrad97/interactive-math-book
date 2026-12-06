/* ==========================================================================
   Shared Grade 1 Activity Module: SVG Drag, Tap-then-Tap & Keyboard Drop
   - Handles pointer drag with setPointerCapture/releasePointerCapture
   - Handles click/tap selection & second-tap drop onto target zone
   - Handles keyboard Enter / Space with explicit viaKeyboard flag for focus preservation
   - Zero visual styling assumptions; delegates DOM rendering to lesson templates
   ========================================================================== */

(function attachG1SvgDragDrop(global) {
  function getSvgPoint(svg, clientX, clientY) {
    if (global.G1EngineChrome && typeof global.G1EngineChrome.getSvgPoint === 'function') {
      return global.G1EngineChrome.getSvgPoint(svg, clientX, clientY);
    }
    return { x: 0, y: 0 };
  }

  /**
   * Attach pointer-drag + tap-then-tap + Enter/Space transfer interactions to an SVG scene.
   * @param {SVGSVGElement} svg
   * @param {object} opts
   * @returns {{ destroy: () => void }}
   */
  function attach(svg, opts) {
    if (!svg) return { destroy() {} };
    const cfg = opts && typeof opts === 'object' ? opts : {};
    const bag = cfg.bag || null;
    const itemSelector = cfg.itemSelector || '.g1z-drag-item';
    const dropSelector = cfg.dropSelector || '[data-drop-zone]';
    const itemAttr = cfg.itemAttr || 'data-item-id';
    const dragThreshold = typeof cfg.dragThreshold === 'number' ? cfg.dragThreshold : 8;
    const dragScale = typeof cfg.dragScale === 'number' ? cfg.dragScale : 1;
    const dragTilt = Boolean(cfg.dragTilt);
    const localListeners = [];
    let activeDrag = null;
    let lastMovedDragAt = 0;
    let lastMovedDragItemId = null;
    let lastHoverState = false;
    let destroyed = false;

    function nowMs() {
      return typeof global.performance !== 'undefined' && typeof global.performance.now === 'function'
        ? global.performance.now()
        : Date.now();
    }

    function parseTranslate(transformStr) {
      const m = /translate\(\s*([-\d.]+)(?:[\s,]+([-\d.]+))?\s*\)/.exec(transformStr || '');
      return m ? { x: Number(m[1]) || 0, y: Number(m[2]) || 0 } : { x: 0, y: 0 };
    }

    function listen(target, type, fn) {
      if (!target || destroyed) return;
      if (bag && typeof bag.on === 'function') {
        bag.on(target, type, fn);
      } else {
        target.addEventListener(type, fn);
        localListeners.push(() => target.removeEventListener(type, fn));
      }
    }

    function setHover(nextHover, itemId, svgPt) {
      const dropEl = svg.querySelector(dropSelector);
      const next = Boolean(nextHover);
      if (dropEl) dropEl.setAttribute('data-hover', String(next));
      if (next !== lastHoverState) {
        lastHoverState = next;
        if (typeof cfg.onHoverChange === 'function') {
          cfg.onHoverChange(next, itemId, svgPt);
        }
      }
    }

    function dropItem(itemId, viaKeyboard, dropMeta) {
      if (!itemId || destroyed) return;
      if (typeof cfg.onDropItem === 'function') {
        cfg.onDropItem(itemId, Boolean(viaKeyboard), dropMeta || { fromDrag: false });
      }
    }

    function selectItem(itemId, viaKeyboard) {
      if (!itemId || destroyed) return;
      if (typeof cfg.onSelectItem === 'function') {
        cfg.onSelectItem(itemId, Boolean(viaKeyboard));
      }
    }

    function isInsideDropZone(clientX, clientY, svgPt, dropEl) {
      if (typeof cfg.isDropped === 'function') {
        return Boolean(cfg.isDropped(svgPt, dropEl ? dropEl.getBoundingClientRect() : null, clientX, clientY));
      }
      if (dropEl) {
        const rect = dropEl.getBoundingClientRect();
        if (
          clientX >= rect.left - 18 &&
          clientX <= rect.right + 18 &&
          clientY >= rect.top - 18 &&
          clientY <= rect.bottom + 18
        ) {
          return true;
        }
      }
      return svgPt.x >= 248;
    }

    svg.querySelectorAll(itemSelector).forEach((itemEl) => {
      const itemId = itemEl.getAttribute(itemAttr);
      if (!itemId) return;

      function itemOriginMeta() {
        const origin = parseTranslate(itemEl.getAttribute('transform') || '');
        return { fromDrag: false, x: origin.x, y: origin.y, vx: 0, vy: 0, angle: 0 };
      }

      listen(itemEl, 'pointerdown', (e) => {
        if (destroyed || (e.button !== undefined && e.button !== 0)) return;
        const startSvg = getSvgPoint(svg, e.clientX, e.clientY);
        const tNow = nowMs();
        activeDrag = {
          el: itemEl,
          itemId,
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          startSvgX: startSvg.x,
          startSvgY: startSvg.y,
          lastSvgX: startSvg.x,
          lastSvgY: startSvg.y,
          lastTime: tNow,
          vx: 0,
          vy: 0,
          tilt: 0,
          baseTransform: itemEl.getAttribute('transform') || '',
          moved: false
        };
        itemEl.setAttribute('data-dragging', 'true');
        if (typeof itemEl.setPointerCapture === 'function') {
          try {
            itemEl.setPointerCapture(e.pointerId);
          } catch (_) {
            /* ignore */
          }
        }
      });

      listen(itemEl, 'pointermove', (e) => {
        if (destroyed || !activeDrag || activeDrag.itemId !== itemId || activeDrag.pointerId !== e.pointerId) return;
        const dxScreen = e.clientX - activeDrag.startX;
        const dyScreen = e.clientY - activeDrag.startY;
        const wasMoved = activeDrag.moved;
        if (!wasMoved && Math.hypot(dxScreen, dyScreen) < dragThreshold) return;
        activeDrag.moved = true;

        const curSvg = getSvgPoint(svg, e.clientX, e.clientY);
        if (!wasMoved && typeof cfg.onDragStart === 'function') {
          cfg.onDragStart(itemId, curSvg);
        }

        const tNow = nowMs();
        const dt = Math.max(8, tNow - activeDrag.lastTime);
        const instVx = ((curSvg.x - activeDrag.lastSvgX) / dt) * 16.67;
        const instVy = ((curSvg.y - activeDrag.lastSvgY) / dt) * 16.67;
        activeDrag.vx = activeDrag.vx * 0.45 + instVx * 0.55;
        activeDrag.vy = activeDrag.vy * 0.45 + instVy * 0.55;
        activeDrag.lastSvgX = curSvg.x;
        activeDrag.lastSvgY = curSvg.y;
        activeDrag.lastTime = tNow;

        const dxSvg = curSvg.x - activeDrag.startSvgX;
        const dySvg = curSvg.y - activeDrag.startSvgY;
        const tilt = dragTilt ? Math.max(-22, Math.min(22, activeDrag.vx * 2.1)) : 0;
        activeDrag.tilt = tilt;

        let nextTransform = activeDrag.baseTransform + ' translate(' + dxSvg.toFixed(1) + ' ' + dySvg.toFixed(1) + ')';
        if (dragScale !== 1) nextTransform += ' scale(' + dragScale + ')';
        if (dragTilt && Math.abs(tilt) > 0.2) nextTransform += ' rotate(' + tilt.toFixed(1) + ')';
        itemEl.setAttribute('transform', nextTransform);

        const dropEl = svg.querySelector(dropSelector);
        setHover(isInsideDropZone(e.clientX, e.clientY, curSvg, dropEl), itemId, curSvg);
      });

      function endDrag(e) {
        if (!activeDrag || activeDrag.itemId !== itemId || activeDrag.pointerId !== e.pointerId) return;
        const drag = activeDrag;
        activeDrag = null;
        itemEl.setAttribute('data-dragging', 'false');
        setHover(false, itemId, null);
        if (typeof itemEl.releasePointerCapture === 'function') {
          try {
            itemEl.releasePointerCapture(e.pointerId);
          } catch (_) {
            /* ignore */
          }
        }
        if (drag.moved) {
          lastMovedDragAt = nowMs();
          lastMovedDragItemId = itemId;
          const curSvg = getSvgPoint(svg, e.clientX, e.clientY);
          const origin = parseTranslate(drag.baseTransform);
          const dropX = origin.x + (curSvg.x - drag.startSvgX);
          const dropY = origin.y + (curSvg.y - drag.startSvgY);
          itemEl.setAttribute('transform', drag.baseTransform);
          const dropEl = svg.querySelector(dropSelector);
          if (isInsideDropZone(e.clientX, e.clientY, curSvg, dropEl)) {
            dropItem(itemId, false, {
              fromDrag: true,
              x: dropX,
              y: dropY,
              vx: drag.vx,
              vy: drag.vy,
              angle: drag.tilt
            });
          } else if (typeof cfg.onDragEnd === 'function') {
            cfg.onDragEnd(itemId, false);
          }
        } else if (lastMovedDragItemId === itemId) {
          /* Fresh unmoved tap/click after a previous rejected/outside drag must never be swallowed */
          lastMovedDragItemId = null;
          lastMovedDragAt = 0;
        }
      }

      listen(itemEl, 'pointerup', endDrag);
      listen(itemEl, 'pointercancel', () => {
        if (!activeDrag || activeDrag.itemId !== itemId) return;
        const wasMoved = activeDrag.moved;
        itemEl.setAttribute('data-dragging', 'false');
        itemEl.setAttribute('transform', activeDrag.baseTransform);
        setHover(false, itemId, null);
        activeDrag = null;
        if (wasMoved && typeof cfg.onDragEnd === 'function') {
          cfg.onDragEnd(itemId, false);
        }
      });

      listen(itemEl, 'click', () => {
        if (lastMovedDragItemId === itemId && nowMs() - lastMovedDragAt < 140) return;
        const curSel = typeof cfg.getSelected === 'function' ? cfg.getSelected() : null;
        if (curSel === itemId) {
          dropItem(itemId, false, itemOriginMeta());
        } else {
          selectItem(itemId, false);
        }
      });

      listen(itemEl, 'keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const curSel = typeof cfg.getSelected === 'function' ? cfg.getSelected() : null;
          if (curSel === itemId) {
            dropItem(itemId, true, itemOriginMeta());
          } else {
            selectItem(itemId, true);
          }
        }
      });
    });

    const dropEl = svg.querySelector(dropSelector);
    if (dropEl) {
      function findSelectedOrigin(selId) {
        if (!selId) return { fromDrag: false };
        const el = svg.querySelector(itemSelector + '[' + itemAttr + '="' + selId + '"]');
        const origin = parseTranslate(el ? el.getAttribute('transform') || '' : '');
        return { fromDrag: false, x: origin.x, y: origin.y, vx: 0, vy: 0, angle: 0 };
      }
      listen(dropEl, 'click', () => {
        const curSel = typeof cfg.getSelected === 'function' ? cfg.getSelected() : null;
        if (curSel) dropItem(curSel, false, findSelectedOrigin(curSel));
      });
      listen(dropEl, 'keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const curSel = typeof cfg.getSelected === 'function' ? cfg.getSelected() : null;
          if (curSel) dropItem(curSel, true, findSelectedOrigin(curSel));
        }
      });
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      activeDrag = null;
      while (localListeners.length) {
        const off = localListeners.pop();
        try {
          off();
        } catch (_) {
          /* ignore */
        }
      }
    }

    if (bag && typeof bag.addCleanup === 'function') {
      bag.addCleanup(destroy);
    }

    return { destroy };
  }

  global.G1SvgDragDrop = {
    attach,
    getSvgPoint
  };
})(window);
