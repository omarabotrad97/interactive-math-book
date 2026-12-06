/* ==========================================================================
   Grade 1 Unit 0 Lesson 5: Lesson Engine & Registry (الأعداد: 6، 7، 8)
   - Registers g1_u0_l5 dynamically via G1LessonRegistry + G1SharedEngine.
   - Zero changes to shared engines, state.js, map-and-nav.js, or L1-L4 progress.
   ========================================================================== */

(function attachG1Numbers678Lesson(global) {
  'use strict';

  const P1 = global.G1Lesson5Part1;
  const P2 = global.G1Lesson5Part2;

  const screens = [
    /* 1. التهيئة: 5 + 1 -> 6 before numeral symbol */
    P1.buildWarmupSixSlide(),

    /* 2-4. أستكشف – ص16: 6 حمراء، 7 خضراء، 8 زرقاء (شريحة لكل لون) */
    P1.createCarsExploreSlide({
      id: 'l5_explore_red_cars',
      title: 'أستكشف: السيارات الحمراء (6)',
      targetColor: 'red',
      prompt: 'أَسْتَكْشِفُ: كَمْ سَيّارَةً حَمْراءَ في الشَّكْلِ؟'
    }),
    P1.createCarsExploreSlide({
      id: 'l5_explore_green_cars',
      title: 'أستكشف: السيارات الخضراء (7)',
      targetColor: 'green',
      prompt: 'أَسْتَكْشِفُ: كَمْ سَيّارَةً خَضْراءَ في الشَّكْلِ؟'
    }),
    P1.createCarsExploreSlide({
      id: 'l5_explore_blue_cars',
      title: 'أستكشف: السيارات الزرقاء (8)',
      targetColor: 'blue',
      prompt: 'أَسْتَكْشِفُ: كَمْ سَيّارَةً زَرْقاءَ في الشَّكْلِ؟'
    }),

    /* 5-7. أتعلم – ص16: 6، 7، 8 (شاشة لكل عدد: عد النجوم ثم كتابة موجّهة) */
    P1.createLearnNumeralSlide({
      id: 'l5_learn_six',
      title: 'أتعلم: العدد 6 (ستّة)',
      digit: 6,
      starColor: 'blue',
      enWord: 'six',
      countPrompt: 'أَتَعَلَّمُ: أَعُدُّ النُّجومَ الزَّرْقاءَ ثُمَّ أَخْتارُ الْعَدَدَ:'
    }),
    P1.createLearnNumeralSlide({
      id: 'l5_learn_seven',
      title: 'أتعلم: العدد 7 (سبعة)',
      digit: 7,
      starColor: 'green',
      enWord: 'seven',
      countPrompt: 'أَتَعَلَّمُ: أَعُدُّ النُّجومَ الْخَضْراءَ ثُمَّ أَخْتارُ الْعَدَدَ:'
    }),
    P1.createLearnNumeralSlide({
      id: 'l5_learn_eight',
      title: 'أتعلم: العدد 8 (ثمانية)',
      digit: 8,
      starColor: 'red',
      enWord: 'eight',
      countPrompt: 'أَتَعَلَّمُ: أَعُدُّ النُّجومَ الْحَمْراءَ ثُمَّ أَخْتارُ الْعَدَدَ:'
    }),

    /* 8. أتحدث – ص16: قراءة 6، 7، 8 بالتتابع بصوت مرتفع قبل النطق النموذجي */
    P2.buildTalkReadAloudSlide(),

    /* 9-11. أتحقق من فهمي – ص17: 7 تفاحات، 8 موزات، 6 كرزات (عد + قراءة + 3 كتابات) */
    P2.createCheckUnderstandingSlide({
      id: 'l5_check_apples_seven',
      title: 'أتحقق من فهمي: 7 تفاحات خضراء',
      targetCount: 7,
      fruitKind: 'apple',
      pluralLabel: 'التُّفّاحاتِ الْخَضْراءِ',
      itemNoun: 'تفاحة خضراء',
      writeTier: 'faded'
    }),
    P2.createCheckUnderstandingSlide({
      id: 'l5_check_bananas_eight',
      title: 'أتحقق من فهمي: 8 موزات',
      targetCount: 8,
      fruitKind: 'banana',
      pluralLabel: 'الْمَوْزاتِ',
      itemNoun: 'موزة صفراء',
      writeTier: 'independent'
    }),
    P2.createCheckUnderstandingSlide({
      id: 'l5_check_cherries_six',
      title: 'أتحقق من فهمي: 6 حبات كرز',
      targetCount: 6,
      fruitKind: 'cherry',
      pluralLabel: 'حَبّاتِ الْكَرَزِ',
      itemNoun: 'حبة كرز حمراء',
      writeTier: 'independent'
    }),

    /* 12. أحل المسألة – ص17: 6 خانات (2 مملوءتان + إضافة 4 وجوه) */
    P1.buildSolveFacesSixSlide(),

    /* 13-15. الإتقان المستقل دون تلميحات (noHints) لكل عدد 6، 7، 8 */
    P2.createMasterySlide({
      id: 'l5_mastery_six_nohints',
      title: 'الإتقان المستقل: 6',
      targetCount: 6,
      objectKind: 'mug',
      prompt: 'تَحَقَّقْ بِمُفْرَدِكَ: كَمْ كوبًا في الصّورَةِ؟'
    }),
    P2.createMasterySlide({
      id: 'l5_mastery_seven_nohints',
      title: 'الإتقان المستقل: 7',
      targetCount: 7,
      objectKind: 'book',
      prompt: 'تَحَقَّقْ بِمُفْرَدِكَ: كَمْ كِتابًا في الصّورَةِ؟'
    }),
    P2.createMasterySlide({
      id: 'l5_mastery_eight_nohints',
      title: 'الإتقان المستقل: 8',
      targetCount: 8,
      objectKind: 'cube',
      prompt: 'تَحَقَّقْ بِمُفْرَدِكَ: كَمْ مُكَعَّبًا في الصّورَةِ؟'
    }),

    /* 16-18. النشاط المنزلي – ص17: عدّ 6 ثم 7 ثم 8 أشياء في المنزل وكتابة العدد (مهمة منفصلة لكل عدد) */
    P2.createHomeTaskSlide({
      id: 'l5_home_six',
      title: 'النشاط المنزلي (1/3): 6 أشياء',
      numVal: 6,
      taskIndex: 1,
      examples: 'ملاعق أو أكواب أو أقلام',
      isFinal: false
    }),
    P2.createHomeTaskSlide({
      id: 'l5_home_seven',
      title: 'النشاط المنزلي (2/3): 7 أشياء',
      numVal: 7,
      taskIndex: 2,
      examples: 'كتب أو وسائد أو مكعبات',
      isFinal: false
    }),
    P2.createHomeTaskSlide({
      id: 'l5_home_eight',
      title: 'النشاط المنزلي (3/3): 8 أشياء والختام',
      numVal: 8,
      taskIndex: 3,
      examples: 'ألعاب أو ثمار أو ألوان',
      isFinal: true
    })
  ];

  const engine = global.G1SharedEngine.create({
    id: 'u0Lesson5',
    hostId: 'g1-numbers678-view',
    manageHostVisibility: true,
    totalSlidesFallback: screens.length,
    getSlides: () => screens,
    iconPreset: 'numbers45',
    progressMode: 'completion',
    progressShape: 'l3',
    summaryShape: 'l3',
    promptMode: 'l3',
    actionAdapter: 'primary',
    primaryLockMs: 140,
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
      speakIndicatorOpts: { useAttributes: false, activeClass: 'is-speaking' }
    },
    store: {
      getStore: () =>
        typeof global.getGrade1LessonStore === 'function'
          ? global.getGrade1LessonStore('u0Lesson5')
          : null,
      fallbackGlobalKey: '_g1Lesson5FallbackStore',
      hasSlideRecords: true,
      hasTableColumns: false
    },
    keyboard: { escape: true, arrows: true },
    focusEntryDefault: false,
    clampOutOfBoundsSlideIndex: true,
    notifyExitDefault: true,
    openRenderViaGoTo: true,
    persistBeforeGoToRender: true,
    persistOnGoNext: true,
    syncMuteInRender: true,
    setStartedOnOpen: true,
    goNextExitsAtEnd: true,
    dom: {
      exitBtnId: 'g1n5-exit-btn',
      prevBtnId: 'g1n5-prev-slide',
      nextBtnId: 'g1n5-next-slide',
      progressFillId: 'g1n5-progress-fill',
      progressTrackId: 'g1n5-progress-track',
      slideBadgeId: 'g1n5-slide-badge',
      speakBtnId: 'g1n5-speak-btn',
      muteBtnId: 'g1n5-mute-btn',
      muteIconId: 'g1n5-mute-icon',
      promptId: 'g1n5-prompt',
      stepDotsId: 'g1n5-step-dots',
      stageId: 'g1n5-stage',
      feedbackId: 'g1n5-feedback',
      feedbackIconId: 'g1n5-feedback-icon',
      feedbackTextId: 'g1n5-feedback-text',
      primaryBtnId: 'g1n5-primary-btn'
    }
  });

  const facade = {
    __usesSharedEngine: true,
    get totalSlides() {
      return engine.getTotalSlides();
    },
    getTotalSlides: engine.getTotalSlides,
    isOpen: engine.isOpen,
    open: engine.open,
    close: engine.close,
    goTo: engine.goTo,
    resetProgress: engine.resetProgress,
    getProgress: engine.getProgress
  };

  global.G1Numbers678Lesson = facade;
  global.openGrade1Numbers678Lesson = function openGrade1Numbers678Lesson(opts) {
    return facade.open(opts);
  };
  global.closeGrade1Numbers678Lesson = function closeGrade1Numbers678Lesson(opts) {
    return facade.close(opts);
  };

  if (global.G1LessonRegistry && typeof global.G1LessonRegistry.register === 'function') {
    global.G1LessonRegistry.register({
      curriculumId: 'g1_u0_l5',
      storeKey: 'u0Lesson5',
      viewMode: 'g1_lesson5',
      routes: ['g1_u0_l5', 'g1_lesson5'],
      hostId: 'g1-numbers678-view',
      engine: facade,
      engineGlobal: 'G1Numbers678Lesson',
      openGlobal: 'openGrade1Numbers678Lesson',
      closeGlobal: 'closeGrade1Numbers678Lesson',
      title: 'الدرس 5: الأعداد: 6، 7، 8',
      shortTitle: 'الأعداد 6، 7، 8',
      railLabel: 'الدرس 5: الأعداد 6، 7، 8',
      pickerTitle: 'الدرس 5: الأعداد: 6، 7، 8 (' + String(screens.length) + ' شاشة)',
      unitWord: 'شاشة',
      defaultTotalSlides: screens.length,
      hasSlideRecords: true,
      hasTableColumns: false,
      num: 5,
      resumePriority: 250,
      isAvailable: true,
      accent: 'var(--g1-primary)',
      tint: 'var(--g1-primary-wash)',
      mapSubView: 'g1_u0_sections',
      documentTitle: 'الأعداد: 6، 7، 8 · الصف الأول الأساسي',
      headingText: 'الصف الأول الأساسي: الدرس الخامس · الأعداد 6، 7، 8'
    });
  }
})(window);
