/* ==========================================================================
   Shared Grade 1 Numeral Definitions & Extensible Registry (Step B2)
   - Textbook-faithful SVG stroke geometry, directional hints, waypoints, and
     evaluation bounds inside a 240x240 handwriting box.
   - Built-in definitions cover numerals 1-5 faithfully with zero duplication.
   - Extensible registry supports registering future numerals and multi-digit
     numbers (e.g., 10+) without modifying core DigitTracer evaluation logic.
   ========================================================================== */

(function attachG1DigitDefinitions(global) {
  'use strict';

  if (global.G1DigitDefinitions && global.G1DigitDefinitions.__isSharedRegistry) {
    return;
  }

  const VIEWBOX_SIZE = 240;

  const DEFAULT_CORRIDOR = Object.freeze({
    guided: Object.freeze({ hitRadius: 36, corridorRadius: 46 }),
    faded: Object.freeze({ hitRadius: 42, corridorRadius: 54 }),
    singleOnTrackMin: 0.52,
    multiOnTrackMin: 0.48,
    singleCoverageMin: 0.65,
    groupCoverageMin: 0.65,
    allGroupsMin: 0.6,
    singleLengthRatio: 0.6,
    multiLengthRatio: 0.58
  });

  function clonePt(p) {
    return { x: Number(p.x) || 0, y: Number(p.y) || 0 };
  }

  function cloneDefinition(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    return {
      word: src.word || '',
      wordPlain: src.wordPlain || '',
      d: src.d || 'M 120 48 L 120 192',
      start: src.start ? clonePt(src.start) : { x: 120, y: 48 },
      arrows: Array.isArray(src.arrows)
        ? src.arrows.map((a) => ({ x: Number(a.x) || 0, y: Number(a.y) || 0, angle: Number(a.angle) || 0 }))
        : [],
      waypoints: Array.isArray(src.waypoints) ? src.waypoints.map(clonePt) : [],
      strokeGroups: Array.isArray(src.strokeGroups)
        ? src.strokeGroups.map((g) => ({
            d: g.d || '',
            start: g.start ? clonePt(g.start) : { x: 120, y: 48 },
            waypoints: Array.isArray(g.waypoints) ? g.waypoints.map(clonePt) : [],
            missingMessage: typeof g.missingMessage === 'string' ? g.missingMessage : ''
          }))
        : undefined,
      missingRules: Array.isArray(src.missingRules)
        ? src.missingRules.map((r) => ({
            groupIndex: Number(r.groupIndex) || 0,
            minCoverage: typeof r.minCoverage === 'number' ? r.minCoverage : 0.65,
            requiresCompleted: Array.isArray(r.requiresCompleted)
              ? r.requiresCompleted.map((req) => ({
                  groupIndex: Number(req.groupIndex) || 0,
                  minCoverage: typeof req.minCoverage === 'number' ? req.minCoverage : 0.65
                }))
              : [],
            message: typeof r.message === 'string' ? r.message : ''
          }))
        : undefined,
      minLength: typeof src.minLength === 'number' ? src.minLength : undefined,
      shortLength: typeof src.shortLength === 'number' ? src.shortLength : undefined,
      demoDuration: typeof src.demoDuration === 'number' ? src.demoDuration : undefined,
      independentBounds:
        src.independentBounds && typeof src.independentBounds === 'object'
          ? {
              minSpanY: typeof src.independentBounds.minSpanY === 'number' ? src.independentBounds.minSpanY : 58,
              minSpanX: typeof src.independentBounds.minSpanX === 'number' ? src.independentBounds.minSpanX : 28
            }
          : undefined,
      isMultiDigit: Boolean(src.isMultiDigit),
      corridor: src.corridor && typeof src.corridor === 'object' ? Object.assign({}, src.corridor) : undefined
    };
  }

  /* Textbook-faithful canonical stroke paths inside a 240x240 handwriting box.
     Top guide y=46, dashed coral midline y=120, solid baseline y=194. */
  const BUILT_IN_RAW = {
    1: {
      word: 'واحِدٌ',
      wordPlain: 'واحد',
      d: 'M 120 48 L 120 192',
      start: { x: 120, y: 48 },
      arrows: [
        { x: 120, y: 120, angle: 90 },
        { x: 120, y: 184, angle: 90 }
      ],
      waypoints: [
        { x: 120, y: 52 },
        { x: 120, y: 86 },
        { x: 120, y: 120 },
        { x: 120, y: 154 },
        { x: 120, y: 188 }
      ],
      minLength: 75,
      demoDuration: 1200,
      independentBounds: { minSpanY: 58, minSpanX: 0 }
    },
    2: {
      word: 'اثْنانِ',
      wordPlain: 'اثنان',
      d: 'M 72 86 C 72 52, 102 44, 124 46 C 154 48, 170 66, 168 92 C 166 118, 134 142, 72 192 L 172 192',
      start: { x: 72, y: 86 },
      arrows: [
        { x: 126, y: 46, angle: 6 },
        { x: 128, y: 146, angle: 138 },
        { x: 162, y: 192, angle: 0 }
      ],
      waypoints: [
        { x: 74, y: 84 },
        { x: 102, y: 50 },
        { x: 148, y: 56 },
        { x: 166, y: 92 },
        { x: 136, y: 136 },
        { x: 96, y: 172 },
        { x: 76, y: 192 },
        { x: 124, y: 192 },
        { x: 168, y: 192 }
      ],
      minLength: 150,
      demoDuration: 1900,
      independentBounds: { minSpanY: 58, minSpanX: 28 }
    },
    3: {
      word: 'ثَلاثَةٌ',
      wordPlain: 'ثلاثة',
      d: 'M 76 78 C 78 52, 104 44, 128 46 C 156 48, 168 66, 164 88 C 160 108, 138 118, 112 119 C 144 120, 170 134, 168 160 C 166 184, 142 194, 114 194 C 90 194, 74 182, 72 162',
      start: { x: 76, y: 78 },
      arrows: [
        { x: 130, y: 46, angle: 8 },
        { x: 140, y: 112, angle: 162 },
        { x: 166, y: 160, angle: 95 },
        { x: 74, y: 168, angle: -102 }
      ],
      waypoints: [
        { x: 78, y: 76 },
        { x: 112, y: 48 },
        { x: 158, y: 66 },
        { x: 156, y: 102 },
        { x: 114, y: 119 },
        { x: 158, y: 134 },
        { x: 166, y: 164 },
        { x: 130, y: 192 },
        { x: 88, y: 186 },
        { x: 74, y: 164 }
      ],
      minLength: 175,
      demoDuration: 1900,
      independentBounds: { minSpanY: 58, minSpanX: 28 }
    },
    4: {
      word: 'أَرْبَعَةٌ',
      wordPlain: 'أربعة',
      d: 'M 84 48 L 84 134 L 180 134 M 148 76 L 148 192',
      start: { x: 84, y: 48 },
      strokeGroups: [
        {
          d: 'M 84 48 L 84 134 L 180 134',
          start: { x: 84, y: 48 },
          waypoints: [
            { x: 84, y: 52 },
            { x: 84, y: 92 },
            { x: 84, y: 134 },
            { x: 132, y: 134 },
            { x: 176, y: 134 }
          ]
        },
        {
          d: 'M 148 76 L 148 192',
          start: { x: 148, y: 76 },
          waypoints: [
            { x: 148, y: 80 },
            { x: 148, y: 134 },
            { x: 148, y: 188 }
          ],
          missingMessage: 'أكمل الخط العمودي الثاني للعدد 4 حتى يكتمل شكله.'
        }
      ],
      missingRules: [
        {
          groupIndex: 1,
          minCoverage: 0.65,
          requiresCompleted: [{ groupIndex: 0, minCoverage: 0.65 }],
          message: 'أكمل الخط العمودي الثاني للعدد 4 حتى يكتمل شكله.'
        }
      ],
      arrows: [
        { x: 166, y: 134, angle: 0 },
        { x: 148, y: 180, angle: 90 }
      ],
      waypoints: [
        { x: 84, y: 52 },
        { x: 84, y: 92 },
        { x: 84, y: 134 },
        { x: 132, y: 134 },
        { x: 176, y: 134 },
        { x: 148, y: 80 },
        { x: 148, y: 134 },
        { x: 148, y: 188 }
      ],
      minLength: 150,
      demoDuration: 2200,
      independentBounds: { minSpanY: 58, minSpanX: 28 }
    },
    5: {
      word: 'خَمْسَةٌ',
      wordPlain: 'خمسة',
      d: 'M 92 48 L 166 48 M 90 50 L 76 114 C 110 92, 168 100, 168 148 C 168 182, 138 194, 102 194 C 82 194, 68 182, 66 164',
      start: { x: 92, y: 48 },
      strokeGroups: [
        {
          d: 'M 92 48 L 166 48',
          start: { x: 92, y: 48 },
          waypoints: [
            { x: 94, y: 48 },
            { x: 130, y: 48 },
            { x: 164, y: 48 }
          ],
          missingMessage: 'لا تنسَ الشرطة العلوية أعلى العدد 5 من اليسار إلى اليمين.'
        },
        {
          d: 'M 90 50 L 76 114 C 110 92, 168 100, 168 148 C 168 182, 138 194, 102 194 C 82 194, 68 182, 66 164',
          start: { x: 90, y: 50 },
          waypoints: [
            { x: 89, y: 56 },
            { x: 78, y: 110 },
            { x: 126, y: 102 },
            { x: 166, y: 136 },
            { x: 152, y: 178 },
            { x: 106, y: 193 },
            { x: 68, y: 168 }
          ]
        }
      ],
      missingRules: [
        {
          groupIndex: 0,
          minCoverage: 0.65,
          requiresCompleted: [{ groupIndex: 1, minCoverage: 0.65 }],
          message: 'لا تنسَ الشرطة العلوية أعلى العدد 5 من اليسار إلى اليمين.'
        }
      ],
      arrows: [
        { x: 156, y: 48, angle: 0 },
        { x: 165, y: 138, angle: 78 },
        { x: 70, y: 170, angle: -116 }
      ],
      waypoints: [
        { x: 94, y: 48 },
        { x: 130, y: 48 },
        { x: 164, y: 48 },
        { x: 89, y: 56 },
        { x: 78, y: 110 },
        { x: 126, y: 102 },
        { x: 166, y: 136 },
        { x: 152, y: 178 },
        { x: 106, y: 193 },
        { x: 68, y: 168 }
      ],
      minLength: 185,
      demoDuration: 2200,
      independentBounds: { minSpanY: 58, minSpanX: 28 }
    }
  };

  const builtInDefs = {};
  const customDefs = {};
  const DIGIT_PATHS = {};

  Object.keys(BUILT_IN_RAW).forEach((k) => {
    const def = cloneDefinition(BUILT_IN_RAW[k]);
    builtInDefs[k] = def;
    DIGIT_PATHS[k] = def;
  });

  function normalizeKey(value) {
    if (value === undefined || value === null) return '';
    return String(value).trim();
  }

  function isMultiDigit(value) {
    const key = normalizeKey(value);
    if (!key) return false;
    const custom = customDefs[key];
    if (custom && custom.isMultiDigit) return true;
    return /^\d{2,}$/.test(key);
  }

  function parseSequence(value) {
    const key = normalizeKey(value);
    if (!key) return [];
    return key.split('');
  }

  /**
   * Resolve a numeral or multi-digit definition from custom registry or built-ins.
   * @param {number|string} key
   * @returns {object|null}
   */
  function get(key) {
    const k = normalizeKey(key);
    if (!k) return null;
    return customDefs[k] || builtInDefs[k] || null;
  }

  function has(key) {
    return Boolean(get(key));
  }

  /**
   * Register an additional numeral or multi-digit definition dynamically.
   * Built-in 1-5 definitions remain protected against accidental overwrite unless unregistered cleanly.
   * @param {string|number|object} keyOrDef
   * @param {object} [maybeDef]
   * @returns {object}
   */
  function register(keyOrDef, maybeDef) {
    let rawKey = keyOrDef;
    let rawDef = maybeDef;
    if (keyOrDef && typeof keyOrDef === 'object' && !maybeDef) {
      rawKey = keyOrDef.key !== undefined ? keyOrDef.key : keyOrDef.digit;
      rawDef = keyOrDef;
    }
    const k = normalizeKey(rawKey);
    if (!k) {
      throw new Error('G1DigitDefinitions.register requires a non-empty key.');
    }
    const normalized = cloneDefinition(rawDef);
    if (isMultiDigit(k)) normalized.isMultiDigit = true;
    customDefs[k] = normalized;
    DIGIT_PATHS[k] = normalized;
    return normalized;
  }

  /**
   * Remove a custom dynamically registered definition without altering built-ins 1-5.
   * @param {string|number} key
   * @returns {boolean}
   */
  function unregister(key) {
    const k = normalizeKey(key);
    if (!k || !Object.prototype.hasOwnProperty.call(customDefs, k)) return false;
    delete customDefs[k];
    if (Object.prototype.hasOwnProperty.call(builtInDefs, k)) {
      DIGIT_PATHS[k] = builtInDefs[k];
    } else {
      delete DIGIT_PATHS[k];
    }
    return true;
  }

  function listKeys() {
    const keys = new Set(Object.keys(builtInDefs));
    Object.keys(customDefs).forEach((k) => keys.add(k));
    return Array.from(keys);
  }

  global.G1DigitDefinitions = {
    __isSharedRegistry: true,
    VIEWBOX: VIEWBOX_SIZE,
    DEFAULT_CORRIDOR,
    DIGIT_PATHS,
    normalizeKey,
    isMultiDigit,
    parseSequence,
    get,
    has,
    register,
    unregister,
    listKeys
  };
})(window);
