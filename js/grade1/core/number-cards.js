/* ==========================================================================
   Shared Interactive Number Choice Cards Renderer - Grade 1
   Unifies renderNumCardsHtml (L2) and renderNumCardsHtml3 (L3) behind a
   single configurable component covering 0..10 and custom extensions.
   ========================================================================== */

(function attachG1NumberCards(global) {
  'use strict';

  const DEFAULT_WORDS = {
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

  function escapeHtml(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeClassList(raw) {
    return String(raw || '')
      .trim()
      .split(/\s+/)
      .filter((tok) => tok && /^[A-Za-z0-9_-]+$/.test(tok))
      .join(' ');
  }

  function getWord(num, customWords) {
    if (customWords && customWords[num]) {
      return customWords[num];
    }
    if (DEFAULT_WORDS[num]) {
      return DEFAULT_WORDS[num];
    }
    const text = String(num);
    return { ar: text, plain: text };
  }

  function renderHtml(order, selectedVal, stateMap, opts) {
    const list = Array.isArray(order) ? order : [];
    const options = opts && typeof opts === 'object' ? opts : {};
    const groupLabel = escapeHtml(options.ariaLabel || 'اختر العدد المناسب');
    const cleanExtraCls = sanitizeClassList(options.btnClass);
    const extraCls = cleanExtraCls ? ' ' + cleanExtraCls : '';
    const customWords = options.words || null;

    return (
      '<div class="g1n-cards-row" role="group" aria-label="' +
      groupLabel +
      '">' +
      list
        .map((n) => {
          const isSel = selectedVal === n;
          const st = (stateMap && stateMap[n]) || '';
          const invAttr = st === 'wrong' ? ' aria-invalid="true"' : '';
          const stAttr = st ? ' data-state="' + escapeHtml(st) + '"' : '';
          const w = getWord(n, customWords);
          const safeNum = escapeHtml(n);
          const safePlain = escapeHtml(w && w.plain != null ? w.plain : n);
          return (
            '<button type="button" class="g1n-num-card g1n-interactive' +
            extraCls +
            '" data-num-choice="' +
            safeNum +
            '" aria-pressed="' +
            String(isSel) +
            '" data-selected="' +
            String(isSel) +
            '"' +
            invAttr +
            stAttr +
            ' aria-label="العدد ' +
            safeNum +
            ' (' +
            safePlain +
            ')"><bdi dir="ltr">' +
            safeNum +
            '</bdi></button>'
          );
        })
        .join('') +
      '</div>'
    );
  }

  global.G1NumberCards = {
    __isSharedService: true,
    DEFAULT_WORDS,
    escapeHtml,
    getWord,
    renderHtml
  };
})(window);
