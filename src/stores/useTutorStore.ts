/**
 * Zustand store orchestrating the Native React AI Tutor drawer:
 * conversation stream, SSE chat with deterministic math fallback, interactive SVG visuals,
 * daily-rewarded quick quizzes, TTS playback, and Gemini Live / Browser Voice sessions.
 */
import { create } from 'zustand';
import type {
  ChatModelId,
  GeneratedQuiz,
  VisualDiagramSpec,
  VoiceId,
} from '../../lib/tutor-engine';
import { sanitizeTutorText } from '../../lib/tutor-ui';
import { speakArabicText, stopAllSpeech } from '../services/audioService';
import {
  buildLessonStarterSuggestions,
  buildSlideAwareFallback,
  checkTutorBackendHealth,
  deriveRouteTutorContext,
  float32ToPcm16Base64,
  getTutorLiveWsUrl,
  isInitialStaticHost,
  loadSavedModel,
  loadSavedTtsMode,
  loadSavedTtsVoice,
  requestTutorQuiz,
  requestTutorVisual,
  saveModelPref,
  saveTtsModePref,
  saveTtsVoicePref,
  streamTutorChatFromServer,
  tutorTtsController,
  type PromptKind,
  type TtsEngineMode,
  type TutorSlideContext,
  type TutorStarterSuggestion,
} from '../services/tutorClient';
import { useBookStore } from './useBookStore';

export interface TutorMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  customLabel?: string;
  isTyping?: boolean;
  isStreaming?: boolean;
  isWelcome?: boolean;
  hideSpeak?: boolean;
  starters?: TutorStarterSuggestion[];
  quiz?: GeneratedQuiz;
  visual?: VisualDiagramSpec;
  visualExpanded?: boolean;
}

export interface LiveSessionState {
  active: boolean;
  mode: 'server' | 'browser';
  status: 'idle' | 'connecting' | 'listening' | 'speaking' | 'error';
  titleText: string;
  statusText: string;
}

export interface TutorStoreState {
  isOpen: boolean;
  pathname: string;
  slideContext: Partial<TutorSlideContext> | null;
  messages: TutorMessage[];
  chatHistory: Array<{ role: 'user' | 'model'; text: string }>;
  lastContextSig: string;
  undoSnapshot: {
    messages: TutorMessage[];
    chatHistory: Array<{ role: 'user' | 'model'; text: string }>;
  } | null;
  clearConfirmOpen: boolean;
  isBusy: boolean;
  headerBadgeText: string;
  selectedModel: ChatModelId;
  selectedTtsMode: TtsEngineMode;
  selectedTtsVoice: VoiceId;
  backendAvailable: boolean;
  serverConfigured: boolean;
  staticTutorMode: boolean;
  healthChecked: boolean;
  speakingMsgId: string | null;
  speakingPhase: 'idle' | 'loading' | 'playing';
  liveSession: LiveSessionState;
  quizVariantCounter: number;

  syncRoutePath: (pathname: string) => void;
  setSlideContext: (ctx: Partial<TutorSlideContext> | null) => void;
  getEffectiveContext: () => TutorSlideContext;
  checkHealth: () => Promise<void>;
  openTutor: (
    initialAction?: 'explain' | 'hint' | 'example' | 'live' | 'visualize' | 'quiz',
  ) => void;
  closeTutor: () => void;
  setModel: (model: ChatModelId) => void;
  setTtsMode: (mode: TtsEngineMode) => void;
  setTtsVoice: (voice: VoiceId) => void;
  sendQuestion: (
    promptText: string,
    fallbackKind?: PromptKind,
    displayUserText?: string,
  ) => Promise<void>;
  requestVisualDiagram: (customQuery?: string) => Promise<void>;
  requestQuickQuiz: () => Promise<void>;
  toggleVisualExpanded: (msgId: string) => void;
  toggleClearConfirm: (open?: boolean) => void;
  confirmClearChat: () => void;
  undoClearChat: () => void;
  toggleSpeakMessage: (msgId: string) => Promise<void>;
  stopSpeaking: () => void;
  startLiveSession: (autoExplain?: boolean) => Promise<void>;
  stopLiveSession: (reasonText?: string) => void;
  sendLiveTextTurn: (text: string) => void;
}

let msgSeq = 0;
function nextMsgId(prefix = 'msg'): string {
  msgSeq += 1;
  return `${prefix}_${Date.now()}_${msgSeq}`;
}

let activeChatAbort: AbortController | null = null;
let liveWs: WebSocket | null = null;
let liveMicStream: MediaStream | null = null;
let liveInputCtx: AudioContext | null = null;
let livePlayCtx: AudioContext | null = null;
let liveProcessor: ScriptProcessorNode | null = null;
let liveSilentGain: GainNode | null = null;
let liveNextPlayTime = 0;
const liveActiveSources: AudioBufferSourceNode[] = [];
let liveBrowserToken = 0;
let liveRecognition: {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results?: ArrayLike<ArrayLike<{ transcript?: string }>> }) => void) | null;
  onerror: ((ev: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
} | null = null;

function createWelcomeMessage(ctx: TutorSlideContext): TutorMessage {
  return {
    id: nextMsgId('welcome'),
    role: 'assistant',
    text: `أهلاً بك! أنا معك في درس «${ctx.lessonTitle || 'القيمة المنزلية ضمن الملايين'}».\nاختر سؤالاً للبدء أو اكتب ما تريد فهمه حول الدرس الحالي:`,
    isWelcome: true,
    hideSpeak: true,
    starters: buildLessonStarterSuggestions(ctx),
  };
}

function clearLivePlaybackQueue() {
  while (liveActiveSources.length > 0) {
    const src = liveActiveSources.pop();
    try {
      src?.stop();
    } catch {}
  }
  if (livePlayCtx) {
    liveNextPlayTime = livePlayCtx.currentTime;
  }
}

function cleanupLiveResources() {
  clearLivePlaybackQueue();
  liveBrowserToken += 1;
  if (liveRecognition) {
    try {
      liveRecognition.onresult = null;
      liveRecognition.onerror = null;
      liveRecognition.onend = null;
      liveRecognition.stop();
    } catch {}
    liveRecognition = null;
  }
  if (liveProcessor) {
    try {
      liveProcessor.disconnect();
    } catch {}
    liveProcessor = null;
  }
  if (liveSilentGain) {
    try {
      liveSilentGain.disconnect();
    } catch {}
    liveSilentGain = null;
  }
  if (liveMicStream) {
    liveMicStream.getTracks().forEach((t) => {
      try {
        t.stop();
      } catch {}
    });
    liveMicStream = null;
  }
  if (liveInputCtx) {
    liveInputCtx.close().catch(() => {});
    liveInputCtx = null;
  }
  if (livePlayCtx) {
    livePlayCtx.close().catch(() => {});
    livePlayCtx = null;
  }
  if (liveWs) {
    try {
      if (liveWs.readyState === WebSocket.OPEN || liveWs.readyState === WebSocket.CONNECTING) {
        liveWs.close();
      }
    } catch {}
    liveWs = null;
  }
}

const initialStatic = isInitialStaticHost();

export const useTutorStore = create<TutorStoreState>((set, get) => ({
  isOpen: false,
  pathname: '/grades',
  slideContext: null,
  messages: [],
  chatHistory: [],
  lastContextSig: '',
  undoSnapshot: null,
  clearConfirmOpen: false,
  isBusy: false,
  headerBadgeText: '',
  selectedModel: loadSavedModel(),
  selectedTtsMode: loadSavedTtsMode(),
  selectedTtsVoice: loadSavedTtsVoice(),
  backendAvailable: !initialStatic,
  serverConfigured: !initialStatic,
  staticTutorMode: initialStatic,
  healthChecked: initialStatic,
  speakingMsgId: null,
  speakingPhase: 'idle',
  quizVariantCounter: 0,
  liveSession: {
    active: false,
    mode: initialStatic ? 'browser' : 'server',
    status: 'idle',
    titleText: '',
    statusText: '',
  },

  syncRoutePath: (pathname) => {
    set({ pathname });
    const st = get();
    if (st.isOpen && st.messages.length === 1 && st.messages[0].isWelcome && st.chatHistory.length === 0) {
      const ctx = st.getEffectiveContext();
      const sig = `${ctx.grade}:${ctx.lesson}:${ctx.stationTitle}:${ctx.stepIndex ?? 'map'}`;
      if (sig !== st.lastContextSig) {
        set({
          lastContextSig: sig,
          messages: [createWelcomeMessage(ctx)],
        });
      }
    }
  },

  setSlideContext: (ctx) => {
    set({ slideContext: ctx });
    const st = get();
    if (st.isOpen && st.messages.length === 1 && st.messages[0].isWelcome && st.chatHistory.length === 0) {
      const eff = st.getEffectiveContext();
      const sig = `${eff.grade}:${eff.lesson}:${eff.stationTitle}:${eff.stepIndex ?? 'map'}`;
      if (sig !== st.lastContextSig) {
        set({
          lastContextSig: sig,
          messages: [createWelcomeMessage(eff)],
        });
      }
    }
  },

  getEffectiveContext: () => {
    const { pathname, slideContext } = get();
    const { book, totalPoints, testModeEnabled } = useBookStore.getState();
    const routeCtx = deriveRouteTutorContext(pathname, book, totalPoints, testModeEnabled);
    if (!slideContext) return routeCtx;
    return { ...routeCtx, ...slideContext };
  },

  checkHealth: async () => {
    const res = await checkTutorBackendHealth();
    set({
      backendAvailable: res.backendAvailable,
      serverConfigured: res.serverConfigured,
      staticTutorMode: res.staticTutorMode,
      healthChecked: true,
    });
  },

  openTutor: (initialAction) => {
    const st = get();
    const ctx = st.getEffectiveContext();
    const sig = `${ctx.grade}:${ctx.lesson}:${ctx.stationTitle}:${ctx.stepIndex ?? 'map'}`;

    if (st.messages.length === 0) {
      set({
        isOpen: true,
        lastContextSig: sig,
        messages: [createWelcomeMessage(ctx)],
      });
    } else if (
      st.messages.length === 1 &&
      st.messages[0].isWelcome &&
      st.chatHistory.length === 0 &&
      sig !== st.lastContextSig
    ) {
      set({
        isOpen: true,
        lastContextSig: sig,
        messages: [createWelcomeMessage(ctx)],
      });
    } else {
      set({ isOpen: true });
    }

    if (!st.healthChecked) {
      void st.checkHealth();
    }

    if (initialAction === 'explain') {
      void st.sendQuestion(
        `اشرح لي محتوى هذه الخطوة («${ctx.slideTitle || ctx.stationTitle}») بوضوح مع مثال مبسط.`,
        'explain',
        'اشرح لي هذه الخطوة بوضوح',
      );
    } else if (initialAction === 'hint') {
      void st.sendQuestion(
        'أعطني تلميحاً ذكياً يساعدني على فهم وحل هذه الخطوة دون كشف الحل النهائي.',
        'hint',
        'أعطني تلميحاً للحل',
      );
    } else if (initialAction === 'example') {
      void st.sendQuestion(
        `أعطني مثالاً عددياً إضافياً مبسطاً يوضح فكرة «${ctx.lessonTitle}».`,
        'example',
        'أعطني مثالاً إضافياً',
      );
    } else if (initialAction === 'visualize') {
      void st.requestVisualDiagram();
    } else if (initialAction === 'quiz') {
      void st.requestQuickQuiz();
    } else if (initialAction === 'live' && !st.liveSession.active) {
      void st.startLiveSession(true);
    }
  },

  closeTutor: () => {
    get().stopLiveSession();
    get().stopSpeaking();
    set({
      isOpen: false,
      clearConfirmOpen: false,
    });
  },

  setModel: (model) => {
    saveModelPref(model);
    set({ selectedModel: model });
  },

  setTtsMode: (mode) => {
    saveTtsModePref(mode);
    set({ selectedTtsMode: mode });
  },

  setTtsVoice: (voice) => {
    saveTtsVoicePref(voice);
    set({ selectedTtsVoice: voice });
  },

  toggleVisualExpanded: (msgId) => {
    set((s) => ({
      messages: s.messages.map((m) =>
        m.id === msgId ? { ...m, visualExpanded: !m.visualExpanded } : m,
      ),
    }));
  },

  toggleClearConfirm: (open) => {
    const st = get();
    if (open === false) {
      set({ clearConfirmOpen: false });
      return;
    }
    const hasConversation = st.chatHistory.length > 0 || st.messages.length > 1;
    if (!hasConversation) {
      st.confirmClearChat();
      return;
    }
    set({ clearConfirmOpen: true, undoSnapshot: null });
  },

  confirmClearChat: () => {
    if (activeChatAbort) {
      try {
        activeChatAbort.abort();
      } catch {}
      activeChatAbort = null;
    }
    get().stopSpeaking();
    const st = get();
    const hasPrev = st.messages.length > 1 || st.chatHistory.length > 0;
    const snapshot = hasPrev
      ? { messages: st.messages.slice(), chatHistory: st.chatHistory.slice() }
      : null;
    const ctx = st.getEffectiveContext();
    const sig = `${ctx.grade}:${ctx.lesson}:${ctx.stationTitle}:${ctx.stepIndex ?? 'map'}`;
    set({
      isBusy: false,
      headerBadgeText: '',
      clearConfirmOpen: false,
      undoSnapshot: snapshot,
      chatHistory: [],
      lastContextSig: sig,
      messages: [createWelcomeMessage(ctx)],
    });
  },

  undoClearChat: () => {
    const snap = get().undoSnapshot;
    if (!snap) return;
    set({
      messages: snap.messages,
      chatHistory: snap.chatHistory,
      undoSnapshot: null,
    });
  },

  stopSpeaking: () => {
    tutorTtsController.stop();
    set({ speakingMsgId: null, speakingPhase: 'idle' });
  },

  toggleSpeakMessage: async (msgId) => {
    const st = get();
    if (st.speakingMsgId === msgId && st.speakingPhase !== 'idle') {
      st.stopSpeaking();
      return;
    }
    const msg = st.messages.find((m) => m.id === msgId);
    if (!msg || !msg.text) return;

    const muted = useBookStore.getState().book.muted;
    set({ speakingMsgId: msgId, speakingPhase: 'loading' });

    await tutorTtsController.speak(msg.text, {
      ttsMode: st.selectedTtsMode,
      voice: st.selectedTtsVoice,
      useServer: !st.staticTutorMode && st.backendAvailable && st.serverConfigured,
      muted,
      onStateChange: (phase) => {
        if (phase === 'idle') {
          set({ speakingMsgId: null, speakingPhase: 'idle' });
        } else {
          set({ speakingMsgId: msgId, speakingPhase: phase });
        }
      },
    });
  },

  sendQuestion: async (rawPrompt, fallbackKind = 'chat', displayUserText) => {
    const cleanPrompt = String(rawPrompt || '').trim();
    if (!cleanPrompt) return;

    if (activeChatAbort) {
      try {
        activeChatAbort.abort();
      } catch {}
      activeChatAbort = null;
    }

    const st = get();
    const ctx = st.getEffectiveContext();
    const userMsgId = nextMsgId('user');
    const botMsgId = nextMsgId('bot');

    const userMsg: TutorMessage = {
      id: userMsgId,
      role: 'user',
      text: displayUserText || cleanPrompt,
    };
    const typingMsg: TutorMessage = {
      id: botMsgId,
      role: 'assistant',
      text: '',
      isTyping: true,
      isStreaming: true,
    };

    set({
      undoSnapshot: null,
      clearConfirmOpen: false,
      isBusy: true,
      headerBadgeText: !st.staticTutorMode && st.backendAvailable && st.serverConfigured ? 'يتصل…' : 'يحسب الشرح…',
      messages: [...st.messages, userMsg, typingMsg],
    });

    const applyLocalExplanation = async () => {
      const reply = buildSlideAwareFallback(fallbackKind, cleanPrompt, ctx);
      const wantsVisual =
        fallbackKind === 'chat' || fallbackKind === 'example' || fallbackKind === 'explain';
      let spec: VisualDiagramSpec | undefined;
      if (wantsVisual && !ctx.examSocraticMode && ctx.grade !== 'grade1') {
        spec = await requestTutorVisual(
          `${cleanPrompt} ${ctx.numbersInvolved || ''}`,
          ctx,
          false,
          true,
        );
      }

      set((curr) => ({
        isBusy: false,
        headerBadgeText: '',
        chatHistory: [
          ...curr.chatHistory,
          { role: 'user' as const, text: cleanPrompt },
          { role: 'model' as const, text: reply },
        ].slice(-20),
        messages: curr.messages.map((m) =>
          m.id === botMsgId
            ? {
                ...m,
                text: reply,
                isTyping: false,
                isStreaming: false,
                visual: spec,
                visualExpanded: Boolean(spec),
              }
            : m,
        ),
      }));
    };

    if (!get().healthChecked) {
      await get().checkHealth();
    }
    const latestState = get();
    if (latestState.staticTutorMode || !latestState.backendAvailable || !latestState.serverConfigured) {
      await applyLocalExplanation();
      return;
    }

    const controller = new AbortController();
    activeChatAbort = controller;
    const timeoutId = window.setTimeout(() => controller.abort(), 55000);
    let receivedVisual: VisualDiagramSpec | undefined;

    try {
      const fullReply = await streamTutorChatFromServer({
        promptText: cleanPrompt,
        history: get().chatHistory,
        context: ctx,
        model: get().selectedModel,
        signal: controller.signal,
        onVisual: (spec) => {
          receivedVisual = spec;
          set((curr) => ({
            messages: curr.messages.map((m) =>
              m.id === botMsgId ? { ...m, visual: spec, visualExpanded: true } : m,
            ),
          }));
        },
        onChunk: (_delta, accumulated) => {
          const sanitized = sanitizeTutorText(accumulated);
          set((curr) => ({
            headerBadgeText: 'يكتب…',
            messages: curr.messages.map((m) =>
              m.id === botMsgId
                ? { ...m, text: sanitized, isTyping: false, isStreaming: true }
                : m,
            ),
          }));
        },
      });
      window.clearTimeout(timeoutId);

      if (!fullReply || !fullReply.trim()) {
        await applyLocalExplanation();
        return;
      }

      const finalClean = sanitizeTutorText(fullReply);
      set((curr) => ({
        isBusy: false,
        headerBadgeText: '',
        chatHistory: [
          ...curr.chatHistory,
          { role: 'user' as const, text: cleanPrompt },
          { role: 'model' as const, text: finalClean },
        ].slice(-20),
        messages: curr.messages.map((m) =>
          m.id === botMsgId
            ? {
                ...m,
                text: finalClean,
                isTyping: false,
                isStreaming: false,
                visual: receivedVisual ?? m.visual,
              }
            : m,
        ),
      }));
    } catch (err) {
      window.clearTimeout(timeoutId);
      const errCode = err instanceof Error ? (err as Error & { code?: string }).code : '';
      if (controller.signal.aborted) {
        await applyLocalExplanation();
        return;
      }
      if (errCode === 'BACKEND_UNAVAILABLE' || errCode === 'MISSING_API_KEY') {
        set({
          backendAvailable: false,
          staticTutorMode: true,
          serverConfigured: false,
        });
      }
      await applyLocalExplanation();
    } finally {
      if (activeChatAbort === controller) {
        activeChatAbort = null;
      }
      set({ isBusy: false, headerBadgeText: '' });
    }
  },

  requestVisualDiagram: async (customQuery) => {
    const st = get();
    const ctx = st.getEffectiveContext();
    const qText = String(customQuery || '').trim();
    const userMsg: TutorMessage = {
      id: nextMsgId('user'),
      role: 'user',
      text: qText ? `رسم توضيحي لـ: ${qText}` : 'اعرض رسماً توضيحياً لهذا الدرس',
    };

    const spec = await requestTutorVisual(
      qText,
      ctx,
      st.backendAvailable && st.serverConfigured,
      st.staticTutorMode,
    );
    const introText =
      spec.placeValue?.summaryAr ||
      spec.comparison?.summaryAr ||
      spec.verticalOps?.summaryAr ||
      spec.numberLine?.summaryAr ||
      spec.patternTable?.summaryAr ||
      'إليك الرسم التوضيحي التفاعلي؛ اضغط على الخانات أو غيّر الأرقام لاستكشاف المفهوم:';

    const botMsg: TutorMessage = {
      id: nextMsgId('vis'),
      role: 'assistant',
      text: introText,
      visual: spec,
      visualExpanded: true,
    };

    set((curr) => ({
      undoSnapshot: null,
      clearConfirmOpen: false,
      messages: [...curr.messages, userMsg, botMsg],
    }));
  },

  requestQuickQuiz: async () => {
    const st = get();
    const ctx = st.getEffectiveContext();
    const variant = st.quizVariantCounter;
    const lessonNum = Number(ctx.lesson) || 1;
    const botMsgId = nextMsgId('quiz');

    const userMsg: TutorMessage = {
      id: nextMsgId('user'),
      role: 'user',
      text: 'اختبر فهمي بسؤال سريع',
    };

    const loadingMsg: TutorMessage = {
      id: botMsgId,
      role: 'assistant',
      text: '',
      isTyping: true,
    };

    set({
      undoSnapshot: null,
      clearConfirmOpen: false,
      isBusy: true,
      headerBadgeText: 'يجهّز سؤالاً…',
      messages: [...st.messages, userMsg, loadingMsg],
      quizVariantCounter: variant + 1,
    });

    const quiz = await requestTutorQuiz(
      lessonNum,
      ctx,
      variant,
      st.chatHistory,
      st.backendAvailable && st.serverConfigured,
      st.staticTutorMode,
    );

    set((curr) => ({
      isBusy: false,
      headerBadgeText: '',
      messages: curr.messages.map((m) =>
        m.id === botMsgId
          ? {
              ...m,
              text: quiz.intro || 'اختبر فهمك بهذا السؤال السريع:',
              isTyping: false,
              quiz,
            }
          : m,
      ),
    }));
  },

  stopLiveSession: (reasonText) => {
    cleanupLiveResources();
    stopAllSpeech();
    set({
      liveSession: {
        active: false,
        mode: get().staticTutorMode ? 'browser' : 'server',
        status: reasonText ? 'error' : 'idle',
        titleText: reasonText ? 'انتهت المحادثة الصوتية' : '',
        statusText: reasonText || '',
      },
    });
  },

  sendLiveTextTurn: (text) => {
    const clean = String(text || '').trim();
    if (!clean) return;
    const st = get();
    if (!st.liveSession.active) {
      void st.sendQuestion(clean, 'chat', clean);
      return;
    }

    if (st.liveSession.mode === 'server' && liveWs && liveWs.readyState === WebSocket.OPEN) {
      clearLivePlaybackQueue();
      set((curr) => ({
        messages: [
          ...curr.messages,
          { id: nextMsgId('u'), role: 'user', text: clean, customLabel: 'إلى المعلم الصوتي' },
        ],
      }));
      liveWs.send(JSON.stringify({ type: 'text', text: clean }));
      return;
    }

    // Browser Fallback Live Turn
    const ctx = st.getEffectiveContext();
    const reply = buildSlideAwareFallback('chat', clean, ctx);
    const token = liveBrowserToken;
    set((curr) => ({
      chatHistory: [
        ...curr.chatHistory,
        { role: 'user' as const, text: clean },
        { role: 'model' as const, text: reply },
      ].slice(-20),
      messages: [
        ...curr.messages,
        { id: nextMsgId('u'), role: 'user', text: clean, customLabel: 'صوت مباشر' },
        { id: nextMsgId('b'), role: 'assistant', text: reply, customLabel: 'صوت مباشر' },
      ],
      liveSession: {
        ...curr.liveSession,
        status: 'speaking',
        titleText: 'المعلم يتحدث',
        statusText: 'المعلم يشرح لك صوتياً الآن…',
      },
    }));

    const muted = useBookStore.getState().book.muted;
    if (!muted) {
      speakArabicText(sanitizeTutorText(reply), { rate: 0.95, muted });
      const waitMs = Math.min(18000, Math.max(2500, reply.length * 80));
      window.setTimeout(() => {
        if (liveBrowserToken === token && get().liveSession.active) {
          set((curr) => ({
            liveSession: {
              ...curr.liveSession,
              status: 'listening',
              titleText: 'الصوت التفاعلي نشط',
              statusText: 'تفضّل بطرح سؤالك التالي أو اكتبه في الأسفل',
            },
          }));
        }
      }, waitMs);
    }
  },

  startLiveSession: async (autoExplainSlide = false) => {
    const st = get();
    if (st.liveSession.active) {
      st.stopLiveSession();
      return;
    }

    st.stopSpeaking();
    const ctx = st.getEffectiveContext();

    const startBrowserLive = () => {
      cleanupLiveResources();
      const myToken = liveBrowserToken;
      const slideLabel = ctx.slideTitle || ctx.stationTitle || ctx.lessonTitle || '';
      const openingText = autoExplainSlide
        ? buildSlideAwareFallback('explain', slideLabel, ctx)
        : `أهلاً بك يا ${ctx.studentName || 'بطل الأعداد'} في درس «${ctx.lessonTitle}»! أنا مستعد لمساعدتك صوتياً وكتابياً.`;

      set((curr) => ({
        messages: [
          ...curr.messages,
          { id: nextMsgId('b'), role: 'assistant', text: openingText, customLabel: 'صوت مباشر' },
        ],
        liveSession: {
          active: true,
          mode: 'browser',
          status: 'listening',
          titleText: 'الصوت التفاعلي نشط',
          statusText: 'اكتب سؤالك في الأسفل أو تحدّث ليجيبك المعلم فوراً',
        },
      }));

      const muted = useBookStore.getState().book.muted;
      if (!muted) {
        speakArabicText(sanitizeTutorText(openingText), { rate: 0.95, muted });
      }

      const win = window as unknown as {
        SpeechRecognition?: new () => NonNullable<typeof liveRecognition>;
        webkitSpeechRecognition?: new () => NonNullable<typeof liveRecognition>;
      };
      const RecCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
      if (RecCtor) {
        try {
          const rec = new RecCtor();
          rec.lang = 'ar-SA';
          rec.interimResults = false;
          rec.maxAlternatives = 1;
          liveRecognition = rec;
          rec.onresult = (ev) => {
            if (liveBrowserToken !== myToken) return;
            const spoken = String(ev.results?.[0]?.[0]?.transcript || '').trim();
            if (spoken) get().sendLiveTextTurn(spoken);
          };
          rec.onerror = () => {};
          rec.onend = () => {
            if (liveRecognition === rec) liveRecognition = null;
          };
          rec.start();
        } catch {}
      }
    };

    if (st.staticTutorMode || !st.backendAvailable || !st.serverConfigured || typeof WebSocket === 'undefined') {
      startBrowserLive();
      return;
    }

    cleanupLiveResources();
    set({
      liveSession: {
        active: true,
        mode: 'server',
        status: 'connecting',
        titleText: 'جارٍ الاتصال…',
        statusText: 'يتم تجهيز المحادثة الصوتية المباشرة مع المعلم…',
      },
    });

    try {
      const AudioCtxCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      livePlayCtx = new AudioCtxCtor({ sampleRate: 24000 });
      liveNextPlayTime = livePlayCtx.currentTime;

      if (navigator.mediaDevices?.getUserMedia) {
        try {
          liveMicStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          liveInputCtx = new AudioCtxCtor({ sampleRate: 16000 });
        } catch {
          liveMicStream = null;
        }
      }

      const ws = new WebSocket(getTutorLiveWsUrl());
      liveWs = ws;
      let ready = false;
      let userTurnMsgId: string | null = null;
      let botTurnMsgId: string | null = null;

      ws.onopen = () => {
        const slideLabel = ctx.slideTitle || ctx.questionPrompt || ctx.stationTitle || '';
        const kickOff = autoExplainSlide
          ? `رحّب بالطالب «${ctx.studentName}» بجملة قصيرة، ثم اشرح له بصوت واضح ومبسط الشريحة الحالية («${slideLabel}») في درس «${ctx.lessonTitle}».`
          : `رحّب بالطالب «${ctx.studentName}» بجملة عربية قصيرة ومشجعة وأخبره أنك تستمع إليه في درس «${ctx.lessonTitle}».`;
        ws.send(
          JSON.stringify({
            type: 'setup',
            voice: get().selectedTtsVoice,
            context: ctx,
            initialPrompt: kickOff,
          }),
        );
      };

      ws.onmessage = (event) => {
        let msg: {
          type?: string;
          audio?: string;
          interrupted?: boolean;
          text?: string;
          error?: string;
        } | null = null;
        try {
          msg = JSON.parse(String(event.data || ''));
        } catch {
          return;
        }
        if (!msg) return;

        if (msg.type === 'ready') {
          ready = true;
          set({
            liveSession: {
              active: true,
              mode: 'server',
              status: 'listening',
              titleText: 'محادثة صوتية مباشرة',
              statusText: liveMicStream
                ? 'تحدّث الآن واسأل عن أي خطوة في الدرس'
                : 'متصل بالصوت — اكتب سؤالك في الأسفل ليجيبك المعلم صوتياً',
            },
          });

          if (liveMicStream && liveInputCtx) {
            const source = liveInputCtx.createMediaStreamSource(liveMicStream);
            const processor = liveInputCtx.createScriptProcessor(4096, 1, 1);
            const silentGain = liveInputCtx.createGain();
            silentGain.gain.value = 0;
            source.connect(processor);
            processor.connect(silentGain);
            silentGain.connect(liveInputCtx.destination);
            const rate = liveInputCtx.sampleRate || 16000;
            processor.onaudioprocess = (e) => {
              if (liveWs === ws && ws.readyState === WebSocket.OPEN) {
                const base64 = float32ToPcm16Base64(e.inputBuffer.getChannelData(0), rate);
                ws.send(JSON.stringify({ audio: base64 }));
              }
            };
            liveProcessor = processor;
            liveSilentGain = silentGain;
          }
          return;
        }

        if (msg.type === 'audio' && msg.audio && livePlayCtx) {
          try {
            const bin = atob(msg.audio);
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            const pcm16 = new Int16Array(bytes.buffer);
            const buf = livePlayCtx.createBuffer(1, pcm16.length, 24000);
            const ch = buf.getChannelData(0);
            for (let i = 0; i < pcm16.length; i++) ch[i] = pcm16[i] / 32768;
            const src = livePlayCtx.createBufferSource();
            src.buffer = buf;
            src.connect(livePlayCtx.destination);
            const startAt = Math.max(livePlayCtx.currentTime, liveNextPlayTime);
            src.start(startAt);
            liveNextPlayTime = startAt + buf.duration;
            liveActiveSources.push(src);
          } catch {}
          return;
        }

        if (msg.type === 'interrupted' || msg.interrupted) {
          clearLivePlaybackQueue();
          botTurnMsgId = null;
          return;
        }

        if (msg.type === 'inputTranscript' && msg.text) {
          if (!userTurnMsgId) {
            userTurnMsgId = nextMsgId('live_u');
            set((curr) => ({
              messages: [
                ...curr.messages,
                {
                  id: userTurnMsgId!,
                  role: 'user',
                  text: msg!.text || '',
                  customLabel: 'صوت مباشر',
                },
              ],
            }));
          } else {
            const uidTarget = userTurnMsgId;
            set((curr) => ({
              messages: curr.messages.map((m) =>
                m.id === uidTarget ? { ...m, text: `${m.text}${msg!.text || ''}` } : m,
              ),
            }));
          }
          return;
        }

        if (msg.type === 'outputTranscript' && msg.text) {
          userTurnMsgId = null;
          if (!botTurnMsgId) {
            botTurnMsgId = nextMsgId('live_b');
            set((curr) => ({
              messages: [
                ...curr.messages,
                {
                  id: botTurnMsgId!,
                  role: 'assistant',
                  text: msg!.text || '',
                  customLabel: 'صوت مباشر',
                },
              ],
            }));
          } else {
            const bidTarget = botTurnMsgId;
            set((curr) => ({
              messages: curr.messages.map((m) =>
                m.id === bidTarget ? { ...m, text: `${m.text}${msg!.text || ''}` } : m,
              ),
            }));
          }
          return;
        }

        if (msg.type === 'turnComplete') {
          userTurnMsgId = null;
          botTurnMsgId = null;
          return;
        }

        if (msg.type === 'error') {
          get().stopLiveSession(msg.error || 'تعذّر بدء الجلسة الصوتية حالياً');
        }
      };

      ws.onerror = () => {
        if (liveWs !== ws) return;
        if (!ready) {
          set({ backendAvailable: false, staticTutorMode: true, serverConfigured: false });
          startBrowserLive();
        } else {
          get().stopLiveSession('انقطع الاتصال الصوتي بالخادم');
        }
      };

      ws.onclose = () => {
        if (liveWs !== ws) return;
        if (!ready) {
          set({ backendAvailable: false, staticTutorMode: true, serverConfigured: false });
          startBrowserLive();
        } else {
          get().stopLiveSession();
        }
      };
    } catch {
      startBrowserLive();
    }
  },
}));
