/* ==========================================================================
   Slide Engine Facade - Grade 1 Unit 0 Lesson 1: الموقع والاتجاه
   Backed by G1SharedEngine with LegacyActionRowAdapter.
   All 16 slide modules remain unmodified and mount with identical ctx behavior.
   ========================================================================== */

(function initG1LessonEngine(global) {
  function getApprovedSlides() {
    return [
      global.G1Slide01Above,
      global.G1Slide02Under,
      global.G1Slide03InFront,
      global.G1Slide04Behind,
      global.G1Slide05Right,
      global.G1Slide06Left,
      global.G1Slide07CatFront,
      global.G1Slide08RoosterBehind,
      global.G1Slide09RabbitAbove,
      global.G1Slide10ChickUnder,
      global.G1Slide11PathPart1,
      global.G1Slide12PathPart2,
      global.G1Slide13PathPart3,
      global.G1Slide14PathFull,
      global.G1Slide15TalkSummary,
      global.G1Slide16HomeActivity
    ].filter(Boolean);
  }

  function resolveLesson1Store() {
    if (typeof global.getGrade1LessonStore === 'function') {
      return global.getGrade1LessonStore();
    }
    if (typeof global.state !== 'object' || !global.state) return null;
    if (!global.state.grade1 || typeof global.state.grade1 !== 'object') {
      global.state.grade1 = {
        u0Lesson1: { completedSlides: [], lastSlideIndex: 0, started: false }
      };
    }
    if (!global.state.grade1.u0Lesson1 || typeof global.state.grade1.u0Lesson1 !== 'object') {
      global.state.grade1.u0Lesson1 = { completedSlides: [], lastSlideIndex: 0, started: false };
    }
    return global.state.grade1.u0Lesson1;
  }

  const APPROVED_SLIDES = getApprovedSlides();

  const engine = global.G1SharedEngine.create({
    id: 'u0Lesson1',
    hostId: 'g1-position-view',
    manageHostVisibility: false,
    totalSlidesFallback: 16,
    slides: APPROVED_SLIDES,
    getSlides: getApprovedSlides,
    hasCleanupMethodOnSlide: 'obj',
    iconPreset: 'default',
    progressMode: 'positional',
    progressShape: 'standard',
    hideSingleSlideNav: true,
    promptMode: 'l1',
    actionAdapter: 'legacyRow',
    resetStageSceneKind: false,
    stagePropName: 'sceneRoot',
    audioControlSelector: '.g1-tile-btn',
    autoSpeakPromptOnRender: true,
    ctxSpeakNowUpdatesText: true,
    ctxSpeakAutoAlwaysAuto: true,
    persistAfterMount: true,
    hydrateIndexOnProgress: true,
    feedback: {
      animatePop: true,
      strictSpeak: true,
      updateSpeakText: true,
      resetOnRender: false
    },
    speech: {
      labels: {
        unmute: 'تشغيل الصوت',
        mute: 'كتم الصوت',
        mutedText: 'الصوت مكتوم',
        unmutedText: 'كتم'
      },
      useAttentionAttr: true,
      speakIndicatorOpts: {
        clearAttentionWhenActive: true,
        clearAttentionOnMute: true
      }
    },
    store: {
      getStore: resolveLesson1Store,
      fallbackGlobalKey: '_g1L1FallbackStore',
      useCompletedSet: true,
      hasSlideRecords: false,
      hasTableColumns: false
    },
    keyboard: {
      escape: true,
      arrows: false
    },
    focusEntryDefault: true,
    clampOutOfBoundsSlideIndex: false,
    notifyExitDefault: false,
    openRenderViaGoTo: false,
    persistOnGoNext: false,
    persistOnClosedReset: false,
    dom: {
      speakBtnId: 'g1-speak-btn',
      muteBtnId: 'g1-mute-btn',
      muteIconId: 'g1-mute-icon',
      muteLabelId: 'g1-mute-label',
      progressFillId: 'g1-progress-fill',
      progressTrackId: 'g1-progress-track',
      slideBadgeId: 'g1-slide-badge',
      navWrapId: 'g1-slide-nav',
      prevBtnId: 'g1-prev-slide',
      nextBtnId: 'g1-next-slide',
      exitBtnId: 'g1-exit-btn',
      promptId: 'g1-prompt',
      sceneId: 'g1-scene-stage',
      feedbackId: 'g1-feedback',
      feedbackIconId: 'g1-feedback-icon',
      feedbackTextId: 'g1-feedback-text',
      actionRowId: 'g1-action-row',
      retryBtnId: 'g1-retry-btn',
      retryLabelId: 'g1-retry-label',
      nextActionBtnId: 'g1-next-action-btn'
    }
  });

  global.G1PositionLesson = {
    __usesSharedEngine: true,
    totalSlides: APPROVED_SLIDES.length,
    open: engine.open,
    close: engine.close,
    resetProgress: engine.resetProgress,
    getProgress: engine.getProgress,
    isOpen: engine.isOpen
  };
})(window);
