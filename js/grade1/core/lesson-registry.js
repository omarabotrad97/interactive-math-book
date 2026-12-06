/* ==========================================================================
   Grade 1 Lesson Registry - Single source of truth for Grade 1 lessons
   Loaded prior to state.js so storage, routing, map overview, URL routes,
   DOM host visibility, and history navigation require zero per-lesson branching.
   ========================================================================== */

(function attachG1LessonRegistry(global) {
  const BUILTIN_LESSONS = [
    {
      curriculumId: 'g1_u0_l1',
      storeKey: 'u0Lesson1',
      viewMode: 'g1_lesson',
      routes: ['g1_u0_l1', 'g1_lesson'],
      hostId: 'g1-position-view',
      engineGlobal: 'G1PositionLesson',
      openGlobal: 'openGrade1PositionLesson',
      closeGlobal: 'closeGrade1PositionLesson',
      title: 'الدرس 1: الموقع والاتجاه',
      shortTitle: 'الموقع والاتجاه',
      railLabel: 'الدرس 1: الموقع والاتجاه',
      pickerTitle: 'الدرس 1: الموقع والاتجاه (16 شريحة)',
      unitWord: 'شريحة',
      defaultTotalSlides: 16,
      hasSlideRecords: false,
      hasTableColumns: false,
      num: 1,
      resumePriority: 300,
      accent: '#1b734c',
      tint: '#e6f6ec',
      mapSubView: 'g1_u0_sections',
      documentTitle: 'الموقع والاتجاه · الصف الأول الأساسي',
      headingText: 'الصف الأول الأساسي: الدرس الأول · الموقع والاتجاه'
    },
    {
      curriculumId: 'g1_u0_l2',
      storeKey: 'u0Lesson2',
      viewMode: 'g1_lesson2',
      routes: ['g1_u0_l2', 'g1_lesson2'],
      hostId: 'g1-numbers123-view',
      engineGlobal: 'G1Numbers123Lesson',
      openGlobal: 'openGrade1Numbers123Lesson',
      closeGlobal: 'closeGrade1Numbers123Lesson',
      title: 'الدرس 2: الأعداد: 1، 2، 3',
      shortTitle: 'الأعداد 1، 2، 3',
      railLabel: 'الدرس 2: الأعداد 1، 2، 3',
      pickerTitle: 'الدرس 2: الأعداد: 1، 2، 3 (15 شاشة)',
      unitWord: 'شاشة',
      defaultTotalSlides: 15,
      hasSlideRecords: true,
      hasTableColumns: true,
      num: 2,
      resumePriority: 100,
      accent: '#1b734c',
      tint: '#e6f6ec',
      mapSubView: 'g1_u0_sections',
      documentTitle: 'الأعداد: 1، 2، 3 · الصف الأول الأساسي',
      headingText: 'الصف الأول الأساسي: الدرس الثاني · الأعداد 1، 2، 3'
    },
    {
      curriculumId: 'g1_u0_l3',
      storeKey: 'u0Lesson3',
      viewMode: 'g1_lesson3',
      routes: ['g1_u0_l3', 'g1_lesson3'],
      hostId: 'g1-numbers45-view',
      engineGlobal: 'G1Numbers45Lesson',
      openGlobal: 'openGrade1Numbers45Lesson',
      closeGlobal: 'closeGrade1Numbers45Lesson',
      title: 'الدرس 3: العددان: 4، 5',
      shortTitle: 'العددان 4، 5',
      railLabel: 'الدرس 3: العددان 4، 5',
      pickerTitle: 'الدرس 3: العددان: 4، 5 (11 شاشة)',
      unitWord: 'شاشة',
      defaultTotalSlides: 11,
      hasSlideRecords: true,
      hasTableColumns: false,
      num: 3,
      resumePriority: 200,
      accent: '#1b734c',
      tint: '#e6f6ec',
      mapSubView: 'g1_u0_sections',
      documentTitle: 'العددان: 4، 5 · الصف الأول الأساسي',
      headingText: 'الصف الأول الأساسي: الدرس الثالث · العددان 4، 5'
    }
  ];

  const entries = [];
  const byStoreKey = Object.create(null);
  const byCurriculumId = Object.create(null);
  const byViewMode = Object.create(null);
  const byRoute = Object.create(null);

  function rebuildIndexes() {
    Object.keys(byStoreKey).forEach((k) => delete byStoreKey[k]);
    Object.keys(byCurriculumId).forEach((k) => delete byCurriculumId[k]);
    Object.keys(byViewMode).forEach((k) => delete byViewMode[k]);
    Object.keys(byRoute).forEach((k) => delete byRoute[k]);

    for (let i = 0; i < entries.length; i += 1) {
      const e = entries[i];
      if (e.storeKey) byStoreKey[e.storeKey] = e;
      if (e.curriculumId) byCurriculumId[e.curriculumId] = e;
      if (e.viewMode) byViewMode[e.viewMode] = e;
      const routeList = Array.isArray(e.routes) ? e.routes : [];
      for (let j = 0; j < routeList.length; j += 1) {
        if (routeList[j]) byRoute[routeList[j]] = e;
      }
    }
  }

  function normalizeEntry(raw) {
    const src = raw && typeof raw === 'object' ? raw : {};
    const storeKey = String(src.storeKey || src.id || '').trim();
    const curriculumId = String(src.curriculumId || storeKey).trim();
    const viewMode = String(src.viewMode || storeKey).trim();
    const routes = Array.isArray(src.routes) && src.routes.length
      ? src.routes.map((r) => String(r).trim()).filter(Boolean)
      : [curriculumId, viewMode].filter(Boolean);
    const defaultTotal = Math.max(1, Number(src.defaultTotalSlides) || 1);
    const unitWord = src.unitWord === 'شريحة' ? 'شريحة' : (src.unitWord || 'شاشة');
    const title = src.title || storeKey;
    return {
      curriculumId,
      storeKey,
      viewMode,
      routes,
      hostId: src.hostId ? String(src.hostId) : '',
      engineGlobal: src.engineGlobal ? String(src.engineGlobal) : '',
      engine: src.engine || null,
      openGlobal: src.openGlobal ? String(src.openGlobal) : '',
      closeGlobal: src.closeGlobal ? String(src.closeGlobal) : '',
      title,
      shortTitle: src.shortTitle || title,
      railLabel: src.railLabel || title,
      pickerTitle: src.pickerTitle || (title + ' (' + defaultTotal + ' ' + unitWord + ')'),
      unitWord,
      defaultTotalSlides: defaultTotal,
      hasSlideRecords: Boolean(src.hasSlideRecords),
      hasTableColumns: Boolean(src.hasTableColumns),
      num: Number.isFinite(Number(src.num)) ? Number(src.num) : entries.length + 1,
      resumePriority: Number.isFinite(Number(src.resumePriority)) ? Number(src.resumePriority) : 50,
      isAvailable: src.isAvailable === undefined ? undefined : Boolean(src.isAvailable),
      accent: src.accent || '#1b734c',
      tint: src.tint || '#e6f6ec',
      mapSubView: src.mapSubView || 'g1_u0_sections',
      documentTitle: src.documentTitle || (title + ' · الصف الأول الأساسي'),
      headingText: src.headingText || ('الصف الأول الأساسي: ' + title)
    };
  }

  function register(def) {
    const entry = normalizeEntry(def);
    if (!entry.storeKey) {
      throw new Error('G1LessonRegistry.register requires storeKey');
    }
    const idx = entries.findIndex((item) => item.storeKey === entry.storeKey);
    if (idx >= 0) {
      entries[idx] = entry;
    } else {
      entries.push(entry);
    }
    rebuildIndexes();
    return entry;
  }

  function unregister(keyOrId) {
    const key = String(keyOrId || '');
    const target = get(key);
    if (!target) return false;
    const idx = entries.indexOf(target);
    if (idx >= 0) {
      entries.splice(idx, 1);
      rebuildIndexes();
      return true;
    }
    return false;
  }

  function list() {
    return entries.slice();
  }

  function findByStoreKey(key) {
    return key ? byStoreKey[String(key)] || null : null;
  }

  function findByCurriculumId(id) {
    return id ? byCurriculumId[String(id)] || null : null;
  }

  function findByViewMode(viewMode) {
    return viewMode ? byViewMode[String(viewMode)] || null : null;
  }

  function findByRoute(route) {
    return route ? byRoute[String(route)] || null : null;
  }

  function get(keyOrEntry) {
    if (!keyOrEntry) return null;
    if (typeof keyOrEntry === 'object') {
      return findByStoreKey(keyOrEntry.storeKey) || keyOrEntry;
    }
    const key = String(keyOrEntry);
    return byStoreKey[key] || byCurriculumId[key] || byViewMode[key] || byRoute[key] || null;
  }

  function isGrade1ViewMode(viewMode) {
    return Boolean(findByViewMode(viewMode));
  }

  function getEngine(entryOrKey) {
    const entry = get(entryOrKey);
    if (!entry) return null;
    if (entry.engine && typeof entry.engine === 'object') return entry.engine;
    if (entry.engineGlobal && global[entry.engineGlobal] && typeof global[entry.engineGlobal] === 'object') {
      return global[entry.engineGlobal];
    }
    return null;
  }

  function getTotalSlides(entryOrKey) {
    const entry = get(entryOrKey);
    const eng = getEngine(entry);
    if (eng && typeof eng.getTotalSlides === 'function') {
      const n = Number(eng.getTotalSlides());
      if (Number.isFinite(n) && n > 0) return n;
    }
    if (eng && Number.isFinite(Number(eng.totalSlides)) && Number(eng.totalSlides) > 0) {
      return Number(eng.totalSlides);
    }
    return entry ? entry.defaultTotalSlides : 1;
  }

  function createDefaultStore(entryOrKey) {
    const entry = get(entryOrKey) || {};
    const store = {
      completedSlides: [],
      lastSlideIndex: 0,
      started: false
    };
    if (entry.hasSlideRecords) store.slideRecords = {};
    if (entry.hasTableColumns) store.tableColumns = {};
    return store;
  }

  function normalizeStore(entryOrKey, rawStore) {
    const entry = get(entryOrKey) || {};
    const raw = rawStore && typeof rawStore === 'object' ? rawStore : {};
    const maxIdx = Math.max(0, getTotalSlides(entry) - 1);
    const norm = {
      completedSlides: Array.isArray(raw.completedSlides)
        ? [...new Set(raw.completedSlides.map(String))]
        : [],
      lastSlideIndex: Math.max(0, Math.min(maxIdx, Number(raw.lastSlideIndex) || 0)),
      started: Boolean(raw.started)
    };
    if (entry.hasSlideRecords) {
      norm.slideRecords =
        raw.slideRecords && typeof raw.slideRecords === 'object' ? raw.slideRecords : {};
    }
    if (entry.hasTableColumns) {
      norm.tableColumns =
        raw.tableColumns && typeof raw.tableColumns === 'object' ? raw.tableColumns : {};
    }
    return norm;
  }

  function createDefaultGrade1State() {
    const defaultLast = (entries[0] && entries[0].storeKey) || 'u0Lesson1';
    const root = { lastActiveLesson: defaultLast };
    for (let i = 0; i < entries.length; i += 1) {
      const e = entries[i];
      root[e.storeKey] = createDefaultStore(e);
    }
    return root;
  }

  for (let i = 0; i < BUILTIN_LESSONS.length; i += 1) {
    register(BUILTIN_LESSONS[i]);
  }

  global.G1LessonRegistry = {
    __isSharedService: true,
    register,
    unregister,
    list,
    get,
    findByStoreKey,
    findByCurriculumId,
    findByViewMode,
    findByRoute,
    isGrade1ViewMode,
    getEngine,
    getTotalSlides,
    createDefaultStore,
    normalizeStore,
    createDefaultGrade1State
  };
})(window);
