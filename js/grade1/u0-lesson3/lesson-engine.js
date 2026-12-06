/* ==========================================================================
   Lesson 3 Main Orchestrator & Slide Navigation: العددان: 4، 5
   - 11 Interactive Slides Covering Textbook Pages 12-13 100%:
     * S1-S2: أستكشف (الأزهار الصفراء 4، الأزهار الحمراء 5 -> المزهرية)
     * S3-S4: أتعلم (4 سيارات + كتابة 4، 5 دببة + كتابة 5)
     * S5: أتحدث (قراءة وتمييز العددين 4 و 5 مع النملة المعلمة)
     * S6-S8: أتحقق من فهمي (الفراولة 4، الأناناس 5، العنب 4 + الكتابة 3 مرات)
     * S9: أحل المسألة · الحس العددي (5 أوراق + التفاح الأخضر -> كتابة 5)
     * S10-S11: نشاط منزلي (صينية المجموعة الأولى 4، المجموعة الثانية 5 + المقارنة)
   - Backed by G1SharedEngine (D1) behind compatible window.G1Numbers45Lesson facade.
   - Saves progress seamlessly inside state.grade1.u0Lesson3.
   ========================================================================== */

(function attachG1Numbers45Lesson(global) {
  function buildScreens() {
    const T1 = global.G1N45Templates1;
    const T2 = global.G1N45Templates2;
    return [
      T1.createFlowerVaseScreen({
        id: 'g1_n45_s01_explore_yellow',
        title: 'أستكشف: الأزهار الصفراء',
        targetColor: 'yellow',
        targetCount: 4,
        cardOrder: [3, 4, 5]
      }),
      T1.createFlowerVaseScreen({
        id: 'g1_n45_s02_explore_red',
        title: 'أستكشف: الأزهار الحمراء',
        targetColor: 'red',
        targetCount: 5,
        cardOrder: [3, 4, 5]
      }),
      T1.createLearn45Screen({
        id: 'g1_n45_s03_learn_4_cars',
        title: 'أتعلم: العدد 4',
        kind: 'cars',
        cardOrder: [3, 4, 5]
      }),
      T1.createLearn45Screen({
        id: 'g1_n45_s04_learn_5_bears',
        title: 'أتعلم: العدد 5',
        kind: 'bears',
        cardOrder: [3, 4, 5]
      }),
      T1.createAntTalk3Screen({
        id: 'g1_n45_s05_ant_talk',
        title: 'أتحدث: أقرأ العددين 4، 5'
      }),
      T2.createFruitCrateWriteScreen({
        id: 'g1_n45_s06_check_strawberries',
        title: 'أتحقق: الفراولة',
        fruitKind: 'strawberry',
        targetCount: 4,
        cardOrder: [3, 4, 5]
      }),
      T2.createFruitCrateWriteScreen({
        id: 'g1_n45_s07_check_pineapples',
        title: 'أتحقق: الأناناس',
        fruitKind: 'pineapple',
        targetCount: 5,
        cardOrder: [3, 4, 5]
      }),
      T2.createFruitCrateWriteScreen({
        id: 'g1_n45_s08_check_grapes',
        title: 'أتحقق: العنب',
        fruitKind: 'grape',
        targetCount: 4,
        cardOrder: [3, 4, 5]
      }),
      T2.createAppleSheetsScreen({
        id: 'g1_n45_s09_sense_apples',
        title: 'الحس العددي: التفاحات على الأوراق'
      }),
      T2.createHomeSetTrayScreen({
        id: 'g1_n45_s10_home_set4',
        title: 'نشاط منزلي: المجموعة الأولى (4)',
        setIndex: 1,
        targetCount: 4,
        showFinalCompare: false
      }),
      T2.createHomeSetTrayScreen({
        id: 'g1_n45_s11_home_set5',
        title: 'نشاط منزلي: المجموعة الثانية (5)',
        setIndex: 2,
        targetCount: 5,
        showFinalCompare: true
      })
    ];
  }

  const engine = global.G1SharedEngine.create({
    id: 'u0Lesson3',
    hostId: 'g1-numbers45-view',
    manageHostVisibility: true,
    totalSlidesFallback: 11,
    getSlides: buildScreens,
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
        typeof global.getGrade1Lesson3Store === 'function' ? global.getGrade1Lesson3Store() : null,
      fallbackGlobalKey: '_g1N45FallbackStore',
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
      exitBtnId: 'g1n3-exit-btn',
      prevBtnId: 'g1n3-prev-slide',
      nextBtnId: 'g1n3-next-slide',
      progressFillId: 'g1n3-progress-fill',
      progressTrackId: 'g1n3-progress-track',
      slideBadgeId: 'g1n3-slide-badge',
      speakBtnId: 'g1n3-speak-btn',
      muteBtnId: 'g1n3-mute-btn',
      muteIconId: 'g1n3-mute-icon',
      promptId: 'g1n3-prompt',
      stepDotsId: 'g1n3-step-dots',
      stageId: 'g1n3-stage',
      feedbackId: 'g1n3-feedback',
      feedbackIconId: 'g1n3-feedback-icon',
      feedbackTextId: 'g1n3-feedback-text',
      primaryBtnId: 'g1n3-primary-btn'
    }
  });

  global.G1Numbers45Lesson = {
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
})(window);
