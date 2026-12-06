/* ==========================================================================
   Grade 1 Unit 0 Lesson 4 Orchestrator & Registry Wiring: العدد صفر (0)
   - 13 Focused Slides faithful to Jordanian Student Book pp. 14-15:
     * S1: Concrete Warm-up Ramp (2 apples -> basket -> empty plate 0)
     * S2: أستكشف (p. 14): Empty woven basket + 2-level error scaffolding
     * S3: أتعلم (p. 14): Birdcages countdown 3 -> 2 -> 1 -> 0 (unified progression)
     * S4: أتعلم (p. 14): Guided writing of digit '0' (counter-clockwise oval)
     * S5: أتحدث (p. 14): Empty bowl of 2 balls + rule selection (2 stages)
     * S6: Contrast Warm-Up: Empty group (0) vs non-empty groups (2, 3)
     * S7-S10: أتحقق من فهمي 1-4 (p. 15): 0 oranges, 4 oranges, 1 fish, 0 fish + write
     * S11: أحل المسألة (p. 15 #5 الحس العددي): 4 peach tree branches (1, 0, 2, 5)
     * S12: Independent Mastery Exit Ticket (noHints: true)
     * S13: نشاط منزلي (p. 15: ما عدد الأسود في بيتنا؟) + independent write 0
   - Backed by G1SharedEngine & self-registered in G1LessonRegistry.
   ========================================================================== */

(function attachG1ZeroLesson(global) {
  function buildSlides() {
    const T1 = global.G1ZeroTemplates1;
    const T2 = global.G1ZeroTemplates2;
    return [
      ...(T1 && typeof T1.buildAllPart1Slides === 'function' ? T1.buildAllPart1Slides() : []),
      ...(T2 && typeof T2.buildAllPart2Slides === 'function' ? T2.buildAllPart2Slides() : [])
    ];
  }

  const engine = global.G1SharedEngine.create({
    id: 'u0Lesson4',
    hostId: 'g1-zero-view',
    manageHostVisibility: true,
    totalSlidesFallback: 13,
    getSlides: buildSlides,
    iconPreset: 'numbers45',
    progressMode: 'completion',
    progressShape: 'l3',
    summaryShape: 'l3',
    promptMode: 'l3',
    actionAdapter: 'primary',
    primaryLockMs: 0,
    resetStageSceneKind: true,
    stagePropName: 'stageEl',
    audioControlSelector: '.g1n-interactive',
    feedback: {
      animatePop: false,
      strictSpeak: false,
      updateSpeakText: false,
      resetOnRender: true
    },
    speech: {
      speakIndicatorOpts: {
        useAttributes: false,
        activeClass: 'is-speaking'
      }
    },
    store: {
      getStore: () =>
        typeof global.getGrade1LessonStore === 'function'
          ? global.getGrade1LessonStore('u0Lesson4')
          : null,
      fallbackGlobalKey: '_g1ZeroFallbackStore',
      hasSlideRecords: true,
      hasTableColumns: false
    },
    keyboard: {
      escape: true,
      arrows: true
    },
    focusEntryDefault: false,
    clampOutOfBoundsSlideIndex: true,
    notifyExitDefault: true,
    openRenderViaGoTo: true,
    persistBeforeGoToRender: true,
    persistOnGoNext: true,
    persistOnClosedReset: true,
    syncMuteInRender: true,
    setStartedOnOpen: true,
    goNextExitsAtEnd: true,
    dom: {
      exitBtnId: 'g1n4-exit-btn',
      prevBtnId: 'g1n4-prev-slide',
      nextBtnId: 'g1n4-next-slide',
      progressFillId: 'g1n4-progress-fill',
      progressTrackId: 'g1n4-progress-track',
      slideBadgeId: 'g1n4-slide-badge',
      speakBtnId: 'g1n4-speak-btn',
      muteBtnId: 'g1n4-mute-btn',
      muteIconId: 'g1n4-mute-icon',
      promptId: 'g1n4-prompt',
      stepDotsId: 'g1n4-step-dots',
      stageId: 'g1n4-stage',
      feedbackId: 'g1n4-feedback',
      feedbackIconId: 'g1n4-feedback-icon',
      feedbackTextId: 'g1n4-feedback-text',
      primaryBtnId: 'g1n4-primary-btn'
    }
  });

  const api = {
    __usesSharedEngine: true,
    get totalSlides() {
      return engine.getTotalSlides();
    },
    isOpen: engine.isOpen,
    open: engine.open,
    close: engine.close,
    goTo: engine.goTo,
    resetProgress: engine.resetProgress,
    getProgress: engine.getProgress
  };

  global.G1ZeroLesson = api;

  if (global.G1LessonRegistry && typeof global.G1LessonRegistry.register === 'function') {
    global.G1LessonRegistry.register({
      curriculumId: 'g1_u0_l4',
      storeKey: 'u0Lesson4',
      viewMode: 'g1_lesson4',
      routes: ['g1_u0_l4', 'g1_lesson4'],
      hostId: 'g1-zero-view',
      engineGlobal: 'G1ZeroLesson',
      engine: api,
      title: 'الدرس 4: العدد صفر',
      shortTitle: 'العدد صفر',
      railLabel: 'الدرس 4: العدد صفر',
      pickerTitle: 'الدرس 4: العدد صفر (13 شاشة)',
      unitWord: 'شاشة',
      defaultTotalSlides: 13,
      hasSlideRecords: true,
      hasTableColumns: false,
      num: 4,
      resumePriority: 50,
      accent: '#1b734c',
      tint: '#e6f6ec',
      mapSubView: 'g1_u0_sections',
      documentTitle: 'العدد صفر · الصف الأول الأساسي',
      headingText: 'الصف الأول الأساسي: الدرس الرابع · العدد صفر'
    });
  }
})(window);
