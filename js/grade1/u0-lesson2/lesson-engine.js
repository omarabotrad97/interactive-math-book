/* ==========================================================================
   Lesson Engine - Grade 1 Unit 0 Lesson 2: الأعداد: 1، 2، 3 (15 Main Screens)
   - Duolingo-inspired single-focus shell: Exit + Progress + Audio, short prompt,
     one stage, stable feedback row, and ONE explicit primary action button
     (تحقّق / حاول مجددًا / متابعة / إنهاء الدرس).
   - Backed by G1SharedEngine (D2) behind compatible window.G1Numbers123Lesson facade.
   - Persists current screen, sub-step, independent vs assisted completion, and
     child-built table columns cleanly via window.getGrade1Lesson2Store().
   ========================================================================== */

(function initG1Numbers123Engine(global) {
  function buildScreens() {
    const T1 = global.G1N123Templates1;
    const T2 = global.G1N123Templates2;
    if (!T1 || !T2) return [];

    return [
      /* 1-3: أستكشف - الفراشات (1 صفراء، 2 زرقاوان، 3 حمراء) */
      T1.createButterflyScreen({
        id: 'g1_n123_s01_bf_yellow',
        title: 'أستكشف: الفراشة الصفراء',
        color: 'yellow',
        targetCount: 1,
        targetBadge: 'الفراشة الصفراء',
        cardOrder: [2, 1, 3],
        promptStep1: 'أوصل الفراشة الصفراء إلى زهرة.',
        promptStep2: 'كم فراشةً صفراءَ وصلت إلى الزهرة؟'
      }),
      T1.createButterflyScreen({
        id: 'g1_n123_s02_bf_blue',
        title: 'أستكشف: الفراشتان الزرقاوان',
        color: 'blue',
        targetCount: 2,
        targetBadge: 'الفراشات الزرقاء',
        cardOrder: [1, 3, 2],
        promptStep1: 'أوصل كل فراشة زرقاء إلى زهرة مختلفة.',
        promptStep2: 'كم فراشةً زرقاءَ في الشكل؟'
      }),
      T1.createButterflyScreen({
        id: 'g1_n123_s03_bf_red',
        title: 'أستكشف: الفراشات الحمراء الثلاث',
        color: 'red',
        targetCount: 3,
        targetBadge: 'الفراشات الحمراء',
        cardOrder: [3, 1, 2],
        promptStep1: 'اجمع الفراشات الحمراء على الزهور.',
        promptStep2: 'كم فراشةً حمراءَ في الشكل؟'
      }),

      /* 4-6: أتعلم - الأصداف والعدد والكتابة (1 حمراء، 2 برتقاليتان، 3 زرقاء) */
      T1.createShellScreen({
        id: 'g1_n123_s04_shell_1',
        title: 'أتعلم: العدد 1 (صدفة حمراء)',
        count: 1,
        color: 'red',
        cardOrder: [1, 2, 3],
        promptStep0: 'انقل الصدفة الحمراء إلى الخيط لتصنع عقدًا.'
      }),
      T1.createShellScreen({
        id: 'g1_n123_s05_shell_2',
        title: 'أتعلم: العدد 2 (صدفتان برتقاليتان)',
        count: 2,
        color: 'orange',
        cardOrder: [3, 2, 1],
        promptStep0: 'انقل الصدفتين البرتقاليتين إلى الخيط لتصنع عقدًا.'
      }),
      T1.createShellScreen({
        id: 'g1_n123_s06_shell_3',
        title: 'أتعلم: العدد 3 (ثلاث أصداف زرقاء)',
        count: 3,
        color: 'blue',
        cardOrder: [2, 3, 1],
        promptStep0: 'انقل الأصداف الزرقاء الثلاث إلى الخيط لتصنع عقدًا.'
      }),

      /* 7: أتحدث - أنت معلّم النملة + أستمع وأختار */
      T1.createAntTeacherScreen(),

      /* 8-11: أتحقق من فهمي - الطيور وكتابة العدد 3 مرات متدرجة (تبدأ بالعدد 1 ثم 2 ثم 3) */
      T2.createBirdHouseScreen({
        id: 'g1_n123_s08_sparrow',
        title: 'أتحقق: عصفور واحد',
        species: 'sparrow',
        count: 1,
        cardOrder: [3, 1, 2],
        promptMove: 'احمل العصفور إلى بيته لتعدّه.',
        promptCount: 'كم عصفورًا في البيت؟ اختر رقم بيته.'
      }),
      T2.createBirdHouseScreen({
        id: 'g1_n123_s09_chicks',
        title: 'أتحقق: كتكوتان أصفران',
        species: 'chick',
        count: 2,
        cardOrder: [1, 2, 3],
        promptMove: 'احمل كل كتكوت إلى بيته لتعدّه.',
        promptCount: 'كم كتكوتًا في البيت؟ اختر رقم بيتها.'
      }),
      T2.createBirdHouseScreen({
        id: 'g1_n123_s10_pigeons',
        title: 'أتحقق: ثلاث حمامات',
        species: 'pigeon',
        count: 3,
        cardOrder: [2, 3, 1],
        promptMove: 'احمل كل حمامة إلى بيتها لتعدّها.',
        promptCount: 'كم حمامةً في البيت؟ اختر رقم بيتها.'
      }),
      T2.createBirdHouseScreen({
        id: 'g1_n123_s11_ducks',
        title: 'أتحقق: ثلاث بطات',
        species: 'duck',
        count: 3,
        cardOrder: [1, 3, 2],
        promptMove: 'احمل كل بطة إلى بيتها لتعدّها.',
        promptCount: 'كم بطةً في البيت؟ اختر رقم بيتها.'
      }),

      /* 12-14: أحل المسألة (س5 الحس العددي) - جدول الكتاب بالترتيب 3 | 1 | 2 */
      T2.createNumberSenseScreen({
        id: 'g1_n123_s12_ns_3',
        title: 'الحس العددي: تمثيل العدد 3',
        target: 3,
        colIndex: 0,
        posLabel: 'العمود الأيمن',
        quantityPhrase: 'ثلاثة أشياء',
        showCompletedTableAfter: false
      }),
      T2.createNumberSenseScreen({
        id: 'g1_n123_s13_ns_1',
        title: 'الحس العددي: تمثيل العدد 1',
        target: 1,
        colIndex: 1,
        posLabel: 'العمود الأوسط',
        quantityPhrase: 'شيئًا واحدًا',
        showCompletedTableAfter: false
      }),
      T2.createNumberSenseScreen({
        id: 'g1_n123_s14_ns_2',
        title: 'الحس العددي: تمثيل العدد 2',
        target: 2,
        colIndex: 2,
        posLabel: 'العمود الأيسر',
        quantityPhrase: 'شيئين',
        showCompletedTableAfter: true
      }),

      /* 15: النشاط المنزلي - صينية الضيافة والملاعق */
      T2.createHomeSpoonsScreen()
    ];
  }

  const engine = global.G1SharedEngine.create({
    id: 'u0Lesson2',
    hostId: 'g1-numbers123-view',
    manageHostVisibility: false,
    totalSlidesFallback: 15,
    getSlides: buildScreens,
    iconPreset: 'default',
    progressMode: 'completion',
    progressShape: 'standard',
    summaryShape: 'l2',
    promptMode: 'l2',
    actionAdapter: 'primary',
    primaryLockMs: 140,
    resetStageSceneKind: true,
    stagePropName: 'stageEl',
    audioControlSelector: '.g1n-interactive',
    feedback: {
      animatePop: false,
      strictSpeak: false,
      updateSpeakText: false,
      resetOnRender: false
    },
    speech: {},
    store: {
      getStore: () =>
        typeof global.getGrade1Lesson2Store === 'function' ? global.getGrade1Lesson2Store() : null,
      fallbackGlobalKey: '_g1N123FallbackStore',
      hasSlideRecords: true,
      hasTableColumns: true
    },
    keyboard: {
      escape: true,
      arrows: false
    },
    focusEntryDefault: true,
    clampOutOfBoundsSlideIndex: false,
    notifyExitDefault: false,
    openRenderViaGoTo: false,
    persistBeforeGoToRender: false,
    persistOnGoNext: true,
    persistOnClosedReset: false,
    syncMuteInRender: false,
    setStartedOnOpen: false,
    goNextExitsAtEnd: false,
    dom: {
      exitBtnId: 'g1n-exit-btn',
      prevBtnId: 'g1n-prev-slide',
      nextBtnId: 'g1n-next-slide',
      progressFillId: 'g1n-progress-fill',
      progressTrackId: 'g1n-progress-track',
      slideBadgeId: 'g1n-slide-badge',
      speakBtnId: 'g1n-speak-btn',
      muteBtnId: 'g1n-mute-btn',
      muteIconId: 'g1n-mute-icon',
      promptId: 'g1n-prompt',
      stepDotsId: 'g1n-step-dots',
      stageId: 'g1n-stage',
      feedbackId: 'g1n-feedback',
      feedbackIconId: 'g1n-feedback-icon',
      feedbackTextId: 'g1n-feedback-text',
      primaryBtnId: 'g1n-primary-btn'
    }
  });

  global.G1Numbers123Lesson = {
    __usesSharedEngine: true,
    get totalSlides() {
      return engine.getTotalSlides() || 15;
    },
    open: engine.open,
    close: engine.close,
    resetProgress: engine.resetProgress,
    getProgress: engine.getProgress,
    isOpen: engine.isOpen
  };
})(window);
