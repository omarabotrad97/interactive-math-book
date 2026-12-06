import {
  isStaticPagesHost,
  normalizeAiApiBase,
  resolveAiApiUrl,
  resolveLiveWsUrl,
} from '../../lib/tutor-api-config';
import {
  ALLOWED_CHAT_MODELS,
  ALLOWED_TTS_MODELS,
  ALLOWED_VOICES,
  LESSON_CATALOG,
  buildVisualDiagramSpec,
  generateDeterministicLessonQuiz,
  normalizeArabicDigits,
  type ChatModelId,
  type GeneratedQuiz,
  type StudentSlideContext,
  type TtsModelId,
  type VisualDiagramSpec,
  type VoiceId,
} from '../../lib/tutor-engine';
import { sanitizeTutorText } from '../../lib/tutor-ui';
import { GRADE1_LESSONS } from '../data/grade1Registry';
import { computeCurriculumOverview } from '../data/curriculumCatalog';
import { getLessonMapContext, getUnifiedLessonTheme } from '../data/lessonMapsData';
import type { BookState } from '../stores/persistence';
import type { Grade5LessonKey } from '../types/book';
import { speakArabicText, stopAllSpeech } from './audioService';

export type TtsEngineMode = TtsModelId | 'browser';
export type PromptKind = 'chat' | 'explain' | 'example' | 'hint' | 'quiz' | 'visual';

export interface TutorSlideContext extends StudentSlideContext {
  lessonTitle?: string;
  grade?: 'grade1' | 'grade5';
  g1LessonKey?: string;
  g5LessonKey?: Grade5LessonKey | 'unit1_exam';
  rewardedCount?: number;
}

export interface TutorStarterSuggestion {
  label: string;
  kind?: 'explain' | 'example' | 'hint' | 'visualize';
  query?: string;
}

export interface HealthCheckResult {
  backendAvailable: boolean;
  serverConfigured: boolean;
  staticTutorMode: boolean;
}

export const AI_MODEL_STORAGE = 'millions_gemini_model_v2';
export const AI_TTS_MODE_STORAGE = 'millions_gemini_tts_mode_v2';
export const AI_TTS_VOICE_STORAGE = 'millions_gemini_tts_voice_v2';

export const VALID_TTS_MODES: readonly TtsEngineMode[] = [
  ...ALLOWED_TTS_MODELS,
  'browser',
];

const G5_LESSON_NUMBER_MAP: Record<Grade5LessonKey | 'unit1_exam', number> = {
  lesson1: 1,
  lesson2: 2,
  lesson3: 3,
  lesson4: 4,
  lesson5: 5,
  unit1_exam: 6,
  u2_lesson1: 7,
};

export function loadSavedModel(): ChatModelId {
  try {
    const val = localStorage.getItem(AI_MODEL_STORAGE);
    if (val && (ALLOWED_CHAT_MODELS as readonly string[]).includes(val)) {
      return val as ChatModelId;
    }
  } catch {}
  return 'gemini-3.1-flash-lite';
}

export function saveModelPref(model: ChatModelId) {
  try {
    localStorage.setItem(AI_MODEL_STORAGE, model);
  } catch {}
}

export function loadSavedTtsMode(): TtsEngineMode {
  try {
    const val = localStorage.getItem(AI_TTS_MODE_STORAGE);
    if (val && (VALID_TTS_MODES as readonly string[]).includes(val)) {
      return val as TtsEngineMode;
    }
  } catch {}
  return 'gemini-3.8-flash-lite-tts';
}

export function saveTtsModePref(mode: TtsEngineMode) {
  try {
    localStorage.setItem(AI_TTS_MODE_STORAGE, mode);
  } catch {}
}

export function loadSavedTtsVoice(): VoiceId {
  try {
    const val = localStorage.getItem(AI_TTS_VOICE_STORAGE);
    if (val && (ALLOWED_VOICES as readonly string[]).includes(val)) {
      return val as VoiceId;
    }
  } catch {}
  return 'Kore';
}

export function saveTtsVoicePref(voice: VoiceId) {
  try {
    localStorage.setItem(AI_TTS_VOICE_STORAGE, voice);
  } catch {}
}

export function detectConfiguredApiBase(): string {
  if (typeof window === 'undefined') return '';
  const win = window as unknown as { __AI_API_BASE__?: string };
  const fromGlobal = normalizeAiApiBase(win.__AI_API_BASE__);
  if (fromGlobal) return fromGlobal;
  const metaEl = document.querySelector('meta[name="ai-api-base"]');
  const fromMeta = normalizeAiApiBase(metaEl?.getAttribute('content'));
  return fromMeta || '';
}

export function isInitialStaticHost(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    isStaticPagesHost(window.location.hostname, window.location.protocol) &&
    !detectConfiguredApiBase()
  );
}

export function getTutorApiUrl(apiPath: string): string {
  return resolveAiApiUrl(apiPath, detectConfiguredApiBase());
}

export function getTutorLiveWsUrl(): string {
  return resolveLiveWsUrl(
    { protocol: window.location.protocol, host: window.location.host },
    detectConfiguredApiBase(),
  );
}

export async function checkTutorBackendHealth(): Promise<HealthCheckResult> {
  if (isInitialStaticHost()) {
    return {
      backendAvailable: false,
      serverConfigured: false,
      staticTutorMode: true,
    };
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 5000);
  try {
    const res = await fetch(getTutorApiUrl('/api/ai/health'), {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    if (res.ok && contentType.includes('application/json')) {
      const data = (await res.json()) as { configured?: boolean };
      return {
        backendAvailable: true,
        serverConfigured: Boolean(data?.configured),
        staticTutorMode: false,
      };
    }
    return {
      backendAvailable: false,
      serverConfigured: false,
      staticTutorMode: true,
    };
  } catch {
    window.clearTimeout(timer);
    return {
      backendAvailable: false,
      serverConfigured: false,
      staticTutorMode: true,
    };
  }
}

/**
 * Derives accurate curriculum context from the current React Router path and student state
 * when no slide-specific context has been pushed.
 */
export function deriveRouteTutorContext(
  pathname: string,
  book: BookState,
  totalPoints: number,
  testModeEnabled: boolean,
): TutorSlideContext {
  const rewardedCount = Math.min(3, Math.max(0, Number(book.aiQuiz?.rewarded || 0)));
  const studentName = book.studentName || 'بطل الأعداد';
  const ov = computeCurriculumOverview(book, testModeEnabled);

  const g1Match = pathname.match(/^\/g1\/(u0-lesson[1-5])/);
  if (g1Match || pathname.includes('/grade/1')) {
    const g1Meta =
      GRADE1_LESSONS.find(
        (g) =>
          g.curriculumId === (g1Match ? `g1_u0_l${g1Match[1].replace('u0-lesson', '')}` : ''),
      ) ?? GRADE1_LESSONS[0];
    return {
      grade: 'grade1',
      g1LessonKey: g1Meta.storeKey,
      lesson: 1,
      linkedLesson: 1,
      lessonTitle: `الصف الأول · ${g1Meta.title}`,
      stationTitle: g1Meta.shortTitle,
      slideTitle: g1Meta.headingText,
      slideBody: g1Meta.documentTitle,
      stepKind: 'grade1_lesson',
      studentName,
      points: totalPoints,
      completedCount: ov.g1.done,
      totalCount: ov.g1.total,
      rewardedCount,
      weakSkillLabel: 'التأسيس العددي والمفاهيمي المبكر',
    };
  }

  const g5Match = pathname.match(/^\/lesson\/(lesson[1-5]|u2_lesson1|unit1_exam)/);
  const candidateKey = g5Match?.[1] as Grade5LessonKey | 'unit1_exam' | undefined;
  const fallbackKey: Grade5LessonKey = pathname.includes('/grade/5/u2')
    ? 'u2_lesson1'
    : book.lastActiveLesson || 'lesson1';
  const rawKey: Grade5LessonKey | 'unit1_exam' = candidateKey ?? fallbackKey;

  const lessonNum = G5_LESSON_NUMBER_MAP[rawKey] ?? 1;
  const catalogMeta = LESSON_CATALOG[lessonNum] || LESSON_CATALOG[1];

  if (rawKey === 'unit1_exam') {
    const sec0 = book.unit1Exam?.sections?.[0]?.passed?.length || 0;
    const sec1 = book.unit1Exam?.sections?.[1]?.passed?.length || 0;
    const sec2 = book.unit1Exam?.sections?.[2]?.passed?.length || 0;
    const mastered = Math.min(21, Math.max(book.unit1Exam?.formal?.bestScore || 0, sec0 + sec1 + sec2));
    return {
      grade: 'grade5',
      g5LessonKey: 'unit1_exam',
      lesson: 6,
      linkedLesson: 1,
      examSocraticMode: book.unit1Exam?.formal?.status === 'in_progress',
      lessonTitle: 'اختبار نهاية الوحدة الأولى',
      stationTitle: 'بوابة اختبار نهاية الوحدة الأولى',
      slideTitle: 'اختبار نهاية الوحدة الأولى (21 سؤالاً)',
      slideBody: 'يغطي القيمة المنزلية والمقارنة والجمع والطرح والأعداد السالبة وإنشاء الجدول.',
      stepKind: 'unit1_exam',
      studentName,
      points: totalPoints,
      completedCount: mastered,
      totalCount: 21,
      rewardedCount,
      weakSkillLabel: 'مراجعة شاملة لمهارات الوحدة الأولى',
    };
  }

  const g5LessonKey = rawKey as Grade5LessonKey;
  const mapCtx = getLessonMapContext(g5LessonKey, book, testModeEnabled);
  const theme = getUnifiedLessonTheme(g5LessonKey);
  const activeNode = mapCtx.nodes[mapCtx.frontier] ?? mapCtx.nodes[0];

  return {
    grade: 'grade5',
    g5LessonKey,
    lesson: lessonNum,
    linkedLesson: lessonNum,
    lessonTitle: catalogMeta.title,
    stationTitle: activeNode?.title || theme.title,
    slideTitle: activeNode?.title || catalogMeta.title,
    slideBody: activeNode?.sub || catalogMeta.coreIdea,
    stepKind: activeNode?.kind || 'lesson_map',
    studentName,
    points: totalPoints,
    completedCount: mapCtx.doneCount,
    totalCount: mapCtx.totalCount,
    rewardedCount,
    weakSkillLabel: activeNode?.tag || catalogMeta.keyRules?.[0] || '',
  };
}

function extractNumbersFromStr(str: string): number[] {
  const norm = normalizeArabicDigits(str);
  const matches = norm.match(/[+-]?\d[\d,]*/g) || [];
  return matches
    .map((m) => Number(m.replace(/,/g, '')))
    .filter((n) => Number.isFinite(n));
}

/**
 * Generates deterministic, slide-aware step-by-step math replies offline using
 * `lib/tutor-engine.ts` diagram calculators so learners always receive real computation.
 */
export function buildComputedMathReply(userText: string, ctx: TutorSlideContext): string | null {
  const qNorm = normalizeArabicDigits(String(userText || '').trim());
  const qNums = extractNumbersFromStr(qNorm);
  const wantsRead = /اقرأ|قراءة|لفظية|بالكلمات/.test(qNorm);
  const wantsExpanded = /تحليلية|تحليلي/.test(qNorm);
  const wantsPlace = /منزل|دورة|أصفار|كم صفر/.test(qNorm);
  const wantsCompare = /قارن|مقارنة|أكبر|أصغر|أيهما|ترتيب|[><=]/.test(qNorm);
  const wantsOps = /جمع|طرح|استلاف|نستلف|ناتج|احسب|كم يساوي|\d[\d,]*\s*[+−-]\s*\d[\d,]*/.test(qNorm);
  const wantsNeg =
    /سالب|تحت الصفر|فوق الصفر|معاكس|خط الأعداد|درجة حرارة|عمق|سطح البحر/.test(qNorm) ||
    qNums.some((n) => n < 0 && n >= -50);
  const wantsTable = /جدول|نمط|يدخر|يدّخر|أسابيع|أسبوع|باقة|وردات/.test(qNorm);

  if (wantsCompare && (qNums.filter((n) => n >= 10).length >= 2 || ctx.lesson === 2)) {
    const spec = buildVisualDiagramSpec(qNorm, ctx, 'comparison');
    const d = spec.comparison;
    if (d) {
      const decCol = d.columns[d.decisiveIndexFromLeft];
      if (!d.sameLength) {
        return (
          `لنقارن بين ${d.formattedA} و ${d.formattedB} خطوة بخطوة:\n` +
          `1. نعدّ المنازل أولاً: العدد ${d.formattedA} له ${d.lenA} منازل، والعدد ${d.formattedB} له ${d.lenB} منازل.\n` +
          `2. العدد ذو المنازل الأكثر هو الأكبر مباشرةً.\n` +
          `3. النتيجة: ${d.formattedA} ${d.symbol} ${d.formattedB}.`
        );
      }
      if (d.symbol === '=') {
        return `بعد عدّ المنازل (${d.lenA} منازل) ومقارنة كل منزلة من اليسار، نجد تطابق جميع الأرقام؛ إذن ${d.formattedA} = ${d.formattedB}.`;
      }
      return (
        `لنقارن بين ${d.formattedA} و ${d.formattedB} خطوة بخطوة:\n` +
        `1. كلا العددين مكوّن من ${d.lenA} منازل.\n` +
        `2. نفحص من أقصى اليسار منزلة بمنزلة حتى نجد أول اختلاف في منزلة «${decCol.placeName}» (${decCol.digitA} مقابل ${decCol.digitB}).\n` +
        `3. لأن ${decCol.digitA} ${decCol.digitA > decCol.digitB ? '>' : '<'} ${decCol.digitB} فإن: ${d.formattedA} ${d.symbol} ${d.formattedB}.`
      );
    }
  }

  if (wantsOps && (qNums.filter((n) => n >= 0).length >= 2 || ctx.lesson === 3)) {
    const spec = buildVisualDiagramSpec(qNorm, ctx, 'vertical_ops');
    const ops = spec.verticalOps;
    if (ops) {
      const opWord = ops.op === 'add' ? 'الجمع' : 'الطرح';
      const firstRegroup = ops.columns.find((c) => c.carryIn > 0 || c.borrowed);
      const stepNote = firstRegroup
        ? firstRegroup.noteAr
        : 'نجري العملية لكل عمود من اليمين إلى اليسار مباشرةً.';
      return (
        `حل مسألة ${opWord} العمودي (${ops.numA.toLocaleString('en-US')} ${ops.op === 'add' ? '+' : '−'} ${ops.numB.toLocaleString('en-US')}):\n` +
        `1. نحاذي المنازل عمودياً من اليمين (الآحاد تحت الآحاد).\n` +
        `2. ${stepNote}\n` +
        `3. الناتج النهائي الدقيق: ${ops.result.toLocaleString('en-US')}.`
      );
    }
  }

  if (wantsNeg) {
    const spec = buildVisualDiagramSpec(qNorm, ctx, 'number_line');
    const nl = spec.numberLine;
    if (nl) {
      return (
        `فهم العدد ${nl.value > 0 ? `+${nl.value}` : nl.value} على خط الأعداد:\n` +
        `1. الصفر 0 هو نقطة المرجع الفاصلة.\n` +
        `2. ${nl.contextLabelAr}.\n` +
        `3. المسافة عن الصفر هي ${nl.distanceFromZero} وحدات، ومعاكس العدد هو ${nl.oppositeValue > 0 ? `+${nl.oppositeValue}` : nl.oppositeValue}.`
      );
    }
  }

  if (wantsTable) {
    const spec = buildVisualDiagramSpec(qNorm, ctx, 'pattern_table');
    const tbl = spec.patternTable;
    if (tbl) {
      return (
        `الحل باستعمال خطة إنشاء جدول:\n` +
        `1. نكتشف القاعدة من الجدول: في كل خطوة نضيف +${tbl.stepDeltaB}.\n` +
        `2. نتابع الأعمدة بانتظام: ${tbl.columns.map((c) => `(${c.rowA} ← ${c.rowB})`).join('، ')}.\n` +
        `3. ${tbl.summaryAr}`
      );
    }
  }

  const bigNum = qNums.find((n) => Math.abs(n) >= 10) ?? extractNumbersFromStr(ctx.numbersInvolved || '')[0];
  if ((wantsPlace || wantsExpanded || wantsRead) && bigNum && Math.abs(bigNum) >= 10) {
    const spec = buildVisualDiagramSpec(qNorm, ctx, 'place_value');
    const pv = spec.placeValue;
    if (pv) {
      const targetCell = pv.cells[pv.focusIndexFromLeft] || pv.cells[0];
      if (wantsExpanded) {
        return (
          `الصيغة التحليلية للعدد ${pv.formattedNumber}:\n` +
          `1. نكتب قيمة كل رقم غير صفري بحسب عدد المنازل عن يمينه.\n` +
          `2. ${pv.formattedNumber} = ${pv.expandedTerms.join(' + ')}.`
        );
      }
      return (
        `تحليل العدد ${pv.formattedNumber} خطوة بخطوة:\n` +
        `1. نقسّم العدد من اليمين إلى دورات ثلاثية (الآحاد، ثم الألوف، ثم الملايين).\n` +
        `2. الرقم ${targetCell.digit} يقع في منزلة «${targetCell.placeName}» ضمن ${targetCell.periodName}.\n` +
        `3. عن يمينه ${targetCell.zerosCount} منازل، لذلك قيمته المنزلية تساوي ${targetCell.placeValue.toLocaleString('en-US')}.`
      );
    }
  }

  return null;
}

export function buildSlideAwareFallback(
  kind: PromptKind,
  userText: string,
  ctx: TutorSlideContext,
): string {
  const q = String(userText || '').trim().toLowerCase();
  const slideSnippet = ctx.slideTitle || ctx.questionPrompt || ctx.stationTitle || ctx.lessonTitle || '';
  const numNote = ctx.numbersInvolved ? ` (الأعداد في الشريحة: ${ctx.numbersInvolved})` : '';

  if (ctx.grade === 'grade1') {
    if (kind === 'hint' || q.includes('تلميح')) {
      return `تلميح لطيف لدرس «${slideSnippet}»:\n1. لاحظ الصورة أو الأشياء المعدودة أمامك بهدوء.\n2. عدّ بالترتيب أو حدّد الموقع المطلوب خطوة بخطوة ثم اختر إجابتك.`;
    }
    if (kind === 'example' || q.includes('مثال')) {
      return `مثال مبسط لدرس الصف الأول «${slideSnippet}»:\n1. نبدأ بأشياء ملموسة واضحة من 1 إلى 5.\n2. نربط بين الكلمة والرمز وشكل العدد على خط الأعداد.`;
    }
    return `نحن الآن في الصف الأول — ${ctx.lessonTitle}:\n1. ركّز على فكرة واحدة واضحة في الشريحة: ${ctx.slideBody || slideSnippet}.\n2. خذ وقتك في العدّ أو تتبّع مسار العدد بثبات.`;
  }

  if (ctx.examSocraticMode) {
    const targetLesson = Number(ctx.linkedLesson) || 1;
    const socraticRules: Record<number, string> = {
      1: 'قسّم العدد من اليمين إلى دورات ثلاثية (الآحاد، الألوف، الملايين)، ثم عدّ المنازل عن يمين الرقم لتحديد قيمته دون نسيان الأصفار الحافظة للمنازل.',
      2: 'ابدأ بعدّ منازل كل عدد أولاً؛ فالأكثر منازل هو الأكبر، وإذا تساوت المنازل قارن من أقصى اليسار منزلة بمنزلة.',
      3: 'في التقدير قرّب العددين إلى المنزلة المناسبة قبل الجمع أو الطرح، وفي الجمع العمودي حاذِ المنازل من اليمين.',
      4: 'تذكّر موقع الصفر 0 على خط الأعداد: الأعداد السالبة تقع عن يساره وتنقص خطوة واحدة كلما اتجهنا يساراً (-1، -2، -3...).',
      5: 'اقرأ صفوف الجدول وأعمدته بعناية، احسب مجموع كل صف على حدة، ثم قارن بين المجاميع النهائية بدقة.',
    };
    const baseHint = ctx.hintText
      ? `تلميح موجّه (دون كشف الجواب):\n1. ${sanitizeTutorText(ctx.hintText)}`
      : 'تلميح موجّه (دون كشف الجواب):';
    return (
      `${baseHint}\n` +
      `2. القاعدة المساعدة: ${socraticRules[targetLesson] || socraticRules[1]}\n` +
      'جرّب تطبيق هذه الخطوة بنفسك ثم اختر إجابتك، وبعد تسليم الاختبار سأشرح لك الحل الكامل بالتفصيل.'
    );
  }

  const lessonNum = Number(ctx.lesson) || 1;

  if (kind === 'example' || q.includes('مثال')) {
    const examplesByLesson: Record<number, string> = {
      1: `مثال مبسط على «${slideSnippet}»:\n1. نأخذ العدد 4,350,200 ونحدّد الرقم 3 في منزلة مئات الألوف.\n2. نعدّ المنازل عن يمينه فنجد 5 منازل، فتكون قيمته المنزلية 300,000.\n3. يُقرأ العدد: أربعة ملايين وثلاثمائة وخمسون ألفاً ومئتان.`,
      2: 'مثال مبسط على مقارنة الأعداد:\n1. نقارن بين 6,420,100 و 6,710,000 بعدّ المنازل أولاً (7 منازل لكل عدد).\n2. نفحص من أقصى اليسار: 6 = 6 في آحاد الملايين.\n3. في مئات الألوف نجد 4 < 7، إذن 6,710,000 > 6,420,100.',
      3: 'مثال مبسط على الجمع والطرح العمودي:\n1. عند طرح 5,000 − 1,350 نرتّب المنازل عمودياً من اليمين.\n2. نستلف 1 من آحاد الألوف فتصبح الأصفار الوسطى 9 وعشرة الآحاد 10.\n3. نحسب الناتج الدقيق: 5,000 − 1,350 = 3,650.',
      4: 'مثال مبسط على الأعداد السالبة:\n1. نعدّ مستوى سطح البحر نقطة المرجع 0.\n2. ارتفاع طائر 12 متراً فوق البحر يُكتب +12.\n3. عمق غواص 12 متراً تحت البحر يُكتب -12 وهما عددان متعاكسان.',
      5: 'مثال مبسط على خطة إنشاء جدول:\n1. إذا كان ثمن التذكرة 3 دنانير، ننشئ جدولاً بصفّين: عدد التذاكر والثمن.\n2. نتابع النمط: (1 ← 3)، (2 ← 6)، (3 ← 9)، (4 ← 12).\n3. نتحقق بالضرب: 4 × 3 = 12 ديناراً.',
      7: 'مثال مبسط على الضرب الذهني بالمضاعفة والتنصيف:\n1. لإيجاد 35 × 16 نلاحظ أن 16 عدد زوجي فننصّفه إلى 8، ونضاعف 35 إلى 70.\n2. تصبح المسألة 70 × 8.\n3. نستخدم حقيقة الضرب الأساسية (7 × 8 = 56) فيكون الناتج 560.',
    };
    return examplesByLesson[lessonNum] || examplesByLesson[1];
  }

  if (kind === 'hint' || q.includes('تلميح') || q.includes('ساعدني على حل')) {
    if (ctx.hintText) {
      return `تلميح خطوة بخطوة:\n${sanitizeTutorText(ctx.hintText)}`;
    }
    const hintsByLesson: Record<number, string> = {
      1: `تلميح للحل${numNote}:\n1. حدّد في أي دورة يقع الرقم المطلوب (الآحاد أم الألوف أم الملايين).\n2. عدّ كم خانة تقع عن يمينه لتعرف عدد الأصفار في قيمته المنزلية.`,
      2: `تلميح للحل${numNote}:\n1. عدّ منازل كل عدد أولاً.\n2. إن تساوت المنازل، ابدأ من أقصى رقم في اليسار وقارن حتى يظهر أول اختلاف.`,
      3: `تلميح للحل${numNote}:\n1. ابدأ من عمود الآحاد في أقصى اليمين.\n2. انتبه: هل مجموع العمود 10 فأكثر فنرفع 1، أم الرقم العلوي أصغر فنستلف؟`,
      4: `تلميح للحل${numNote}:\n1. عيّن موقع الصفر 0 أولاً على خط الأعداد.\n2. اسأل نفسك: هل القيمة فوق/يمين الصفر (+) أم تحت/يسار الصفر (-)؟`,
      5: `تلميح للحل${numNote}:\n1. اكتشف مقدار الزيادة الثابتة في الصف الأول من الجدول.\n2. طبّق الزيادة نفسها على العمود التالي خطوة بخطوة.`,
      7: `تلميح للحل${numNote}:\n1. لمضاعفة عدد أو تنصيفه: جزّئه حسب القيمة المنزلية (مئات + عشرات + آحاد) ثم طبّق × 2 أو ÷ 2 على كل جزء واجمع.\n2. لضرب عددين: نصّف العدد الزوجي وضاعف العدد الآخر حتى تصل إلى ضرب سهل.`,
    };
    return hintsByLesson[lessonNum] || hintsByLesson[1];
  }

  if (kind === 'chat') {
    const computed = buildComputedMathReply(userText, ctx);
    if (computed) return computed;
  }

  if (
    kind === 'explain' ||
    ctx.isTeachingSlide ||
    q.includes('اشرح') ||
    q.includes('وضح') ||
    q.includes('فهم') ||
    q.includes('شريحة')
  ) {
    const explainByLesson: Record<number, string> = {
      1: `توضح شريحة «${slideSnippet}»${numNote} طريقة قراءة الأعداد وتحديد القيمة المنزلية:\n1. نقسّم العدد من اليمين إلى دورات ثلاثية: الآحاد، ثم الألوف، ثم الملايين.\n2. نقرأ العدد بدءاً من الدورة الكبرى في اليسار.\n3. لمعرفة القيمة المنزلية لأي رقم، نستبدل كل خانة عن يمينه بصفر.`,
      2: `توضح شريحة «${slideSnippet}»${numNote} خطوات مقارنة الأعداد وترتيبها:\n1. نعدّ منازل كل عدد أولاً؛ فالعدد ذو المنازل الأكثر هو الأكبر.\n2. إذا تساوى عدد المنازل، نقارن الأرقام من أقصى اليسار منزلة بمنزلة حتى نجد أول رقمين مختلفين.`,
      3: `توضح شريحة «${slideSnippet}»${numNote} خطوات الجمع والطرح العمودي:\n1. نحاذي المنازل من اليمين (الآحاد تحت الآحاد).\n2. نجمع أو نطرح من اليمين إلى اليسار مع إعادة التجميع عند الحاجة.\n3. نتحقق من معقولية الجواب بالتقريب لأعلى منزلة.`,
      4: `توضح شريحة «${slideSnippet}»${numNote} مفهوم الأعداد السالبة:\n- الصفر 0 هو نقطة المرجع الفاصلة (ليس موجباً ولا سالباً).\n- الأعداد الموجبة أكبر من 0 وتقع يمينه أو فوقه.\n- الأعداد السالبة أصغر من 0 وتقع يساره أو تحته وتُكتب بإشارة سالب مثل -3.`,
      5: `توضح شريحة «${slideSnippet}»${numNote} خطة حل المسألة بإنشاء جدول:\n1. أفهم المعطيات والمطلوب في المسألة.\n2. أخطط بإنشاء جدول منظم للصفوف والأعمدة.\n3. أحل بمتابعة النمط عموداً بعد عمود ثم أتحقق من صحة الجواب.`,
      7: `توضح شريحة «${slideSnippet}»${numNote} طريقة الضرب الذهني بالمضاعفة والتنصيف:\n1. المضاعفة تعني الضرب في 2، والتنصيف يعني القسمة على 2، ولتسهيلهما نجزّئ العدد حسب قيمته المنزلية.\n2. لضرب عددين أحدهما زوجي، ننصّف العدد الزوجي ونضاعف الآخر فيبقى الناتج ثابتاً، ونستمر حتى نصل إلى أعداد يسهل ضربها (مثل مضاعفات 10 أو 100).`,
    };
    return explainByLesson[lessonNum] || explainByLesson[1];
  }

  const computedFallback = buildComputedMathReply(userText, ctx);
  if (computedFallback) return computedFallback;

  const lessonTips: Record<number, string> = {
    1: 'في درس «القيمة المنزلية ضمن الملايين» نقسّم العدد إلى دورات ثلاثية من اليمين، وقيمة أي رقم تساوي الرقم متبوعاً بأصفار بعدد الخانات عن يمينه.',
    2: 'في درس «مقارنة الأعداد وترتيبها» نعدّ المنازل أولاً، وإن تساوت نقارن من أقصى اليسار حتى يظهر أول رقمين مختلفين.',
    3: 'في درس «جمع الأعداد الكلية وطرحها» نبدأ من منزلة الآحاد يميناً مع إعادة التجميع أو الاستلاف عند الحاجة.',
    4: 'في درس «الأعداد السالبة» يقف الصفر في المنتصف؛ الموجب يمينه أو فوقه والسالب يساره أو تحته.',
    5: 'في درس «خطة إنشاء جدول» ننظّم المعطيات في أعمدة متتابعة ونتابع الزيادة الثابتة حتى نصل للمطلوب.',
    7: 'في درس «الضرب الذهني» نجزّئ العدد لمضاعفته أو تنصيفه، وعند ضرب عددين ننصّف العدد الزوجي ونضاعف الآخر مع بقاء الناتج ثابتاً.',
  };
  return (
    `نحن الآن في «${slideSnippet}»${numNote}.\n` +
    `${lessonTips[lessonNum] || lessonTips[1]}\n` +
    'جرّب كتابة أي عدد أو مسألة (مثل: ما القيمة المنزلية للرقم 5 في 2,540,310؟ أو قارن 3,759,120 و 3,456,210) وسأحلّها معك فوراً بالرسم التفاعلي!'
  );
}

export function buildLessonStarterSuggestions(ctx: TutorSlideContext): TutorStarterSuggestion[] {
  if (ctx.grade === 'grade1') {
    return [
      { label: 'اشرح فكرة هذا الدرس ببساطة', kind: 'explain' },
      { label: 'أعطني مثالاً سهلاً بالأشياء المحسوسة', kind: 'example' },
      { label: 'أعطني تلميحاً لطيفاً للحل', kind: 'hint' },
    ];
  }
  const byLesson: Record<number, TutorStarterSuggestion[]> = {
    1: [
      { label: 'اشرح فكرة هذا الدرس ببساطة', kind: 'explain' },
      { label: 'كيف أحدد القيمة المنزلية لرقم؟', query: 'كيف أحدد القيمة المنزلية لأي رقم في عدد ضمن الملايين؟' },
      { label: 'اعرض لوحة المنازل التفاعلية', kind: 'visualize' },
    ],
    2: [
      { label: 'اشرح خطوات مقارنة عددين', kind: 'explain' },
      { label: 'متى نعدّ المنازل ومتى نقارن من اليسار؟', query: 'متى نعدّ المنازل أولاً ومتى نقارن الأرقام من أقصى اليسار؟' },
      { label: 'أعطني مثالاً على المقارنة', kind: 'example' },
    ],
    3: [
      { label: 'اشرح خطوات الجمع أو الطرح هنا', kind: 'explain' },
      { label: 'كيف أستلف عبر الأصفار في الطرح؟', query: 'اشرح لي خطوة بخطوة كيف أستلف عبر الأصفار في الطرح العمودي.' },
      { label: 'أعطني مثالاً عددياً مشابهاً', kind: 'example' },
    ],
    4: [
      { label: 'ما الفرق بين الموجب والسالب والصفر؟', kind: 'explain' },
      { label: 'مثّل لي الأعداد السالبة على خط الأعداد', kind: 'visualize' },
      { label: 'أعطني مثالاً من درجات الحرارة', kind: 'example' },
    ],
    5: [
      { label: 'كيف أنشئ جدولاً لحل هذه المسألة؟', kind: 'explain' },
      { label: 'اعرض جدول النمط التفاعلي', kind: 'visualize' },
      { label: 'أعطني تلميحاً للخطوة الأولى', kind: 'hint' },
    ],
    7: [
      { label: 'كيف أستخدم المضاعفة والتنصيف في الضرب الذهني؟', kind: 'explain' },
      { label: 'أعطني مثالاً على ضرب عددين بالتنصيف والمضاعفة', kind: 'example' },
      { label: 'أعطني تلميحاً للخطوة الحالية', kind: 'hint' },
    ],
  };
  return byLesson[Number(ctx.lesson) || 1] || byLesson[1];
}

export async function streamTutorChatFromServer(params: {
  promptText: string;
  history: Array<{ role: 'user' | 'model'; text: string }>;
  context: TutorSlideContext;
  model: ChatModelId;
  signal?: AbortSignal;
  onChunk: (delta: string, accumulated: string) => void;
  onVisual?: (spec: VisualDiagramSpec) => void;
}): Promise<string> {
  const res = await fetch(getTutorApiUrl('/api/ai/chat'), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify({
      message: params.promptText,
      history: params.history.slice(-10),
      context: params.context,
      model: params.model,
    }),
    signal: params.signal,
  });

  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  if (res.status === 404 || res.status === 405 || contentType.includes('text/html')) {
    const err = new Error('Static host without AI API') as Error & { code?: string };
    err.code = 'BACKEND_UNAVAILABLE';
    throw err;
  }

  if (!res.ok) {
    let errData: { error?: string; code?: string } | null = null;
    try {
      errData = (await res.json()) as { error?: string; code?: string };
    } catch {}
    const err = new Error(errData?.error || `HTTP ${res.status}`) as Error & { code?: string };
    err.code = errData?.code;
    throw err;
  }

  const reader = res.body?.getReader();
  if (!reader) return '';
  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let accumulated = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith('data:')) continue;
      const jsonStr = trimmed.slice(5).trim();
      if (!jsonStr) continue;
      try {
        const ev = JSON.parse(jsonStr) as {
          text?: string;
          visual?: VisualDiagramSpec;
          fallback?: boolean;
          done?: boolean;
          error?: string;
          code?: string;
        };
        if (ev.visual) params.onVisual?.(ev.visual);
        if (ev.fallback) return '';
        if (ev.error) {
          const err = new Error(ev.error) as Error & { code?: string };
          err.code = ev.code;
          throw err;
        }
        if (ev.text) {
          accumulated += ev.text;
          params.onChunk(ev.text, accumulated);
        }
      } catch (e) {
        if (e instanceof Error && (e as Error & { code?: string }).code) throw e;
      }
    }
  }
  return accumulated;
}

export async function requestTutorVisual(
  query: string,
  ctx: TutorSlideContext,
  backendAvailable: boolean,
  staticTutorMode: boolean,
): Promise<VisualDiagramSpec> {
  let spec = buildVisualDiagramSpec(query, ctx);
  if (backendAvailable && !staticTutorMode) {
    try {
      const res = await fetch(getTutorApiUrl('/api/ai/visualize'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, context: ctx }),
      });
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (res.ok && contentType.includes('application/json')) {
        const data = (await res.json()) as { visual?: VisualDiagramSpec };
        if (data?.visual) spec = data.visual;
      }
    } catch {}
  }
  return spec;
}

export async function requestTutorQuiz(
  lessonNum: number,
  ctx: TutorSlideContext,
  variant: number,
  history: Array<{ role: 'user' | 'model'; text: string }>,
  backendAvailable: boolean,
  staticTutorMode: boolean,
): Promise<GeneratedQuiz> {
  if (!staticTutorMode && backendAvailable) {
    try {
      const res = await fetch(getTutorApiUrl('/api/ai/quiz'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          context: ctx,
          history: history.slice(-6),
        }),
      });
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      if (res.ok && contentType.includes('application/json')) {
        const data = (await res.json()) as { quiz?: GeneratedQuiz };
        if (data?.quiz && Array.isArray(data.quiz.options)) {
          return data.quiz;
        }
      }
    } catch {}
  }
  return generateDeterministicLessonQuiz(lessonNum, variant);
}

class TutorTtsController {
  private audioEl: HTMLAudioElement | null = null;
  private cache = new Map<string, string>();
  private token = 0;

  stop() {
    this.token++;
    if (this.audioEl) {
      try {
        this.audioEl.pause();
        this.audioEl.currentTime = 0;
      } catch {}
      this.audioEl = null;
    }
    stopAllSpeech();
  }

  async speak(
    rawText: string,
    opts: {
      ttsMode: TtsEngineMode;
      voice: VoiceId;
      useServer: boolean;
      muted: boolean;
      onStateChange: (phase: 'loading' | 'playing' | 'idle') => void;
    },
  ) {
    const cleanText = sanitizeTutorText(rawText).slice(0, 1200);
    if (!cleanText || opts.muted) {
      opts.onStateChange('idle');
      return;
    }

    this.stop();
    const myToken = this.token;

    if (!opts.useServer || opts.ttsMode === 'browser') {
      opts.onStateChange('playing');
      speakArabicText(cleanText, {
        rate: 0.94,
        muted: opts.muted,
        onEnd: () => {
          if (myToken === this.token) opts.onStateChange('idle');
        },
        onError: () => {
          if (myToken === this.token) opts.onStateChange('idle');
        },
      });
      return;
    }

    const cacheKey = `${opts.ttsMode}|${opts.voice}|${cleanText}`;
    const cachedSrc = this.cache.get(cacheKey);
    opts.onStateChange(cachedSrc ? 'playing' : 'loading');

    try {
      let dataUri = cachedSrc;
      if (!dataUri) {
        const res = await fetch(getTutorApiUrl('/api/ai/tts'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: cleanText,
            model: opts.ttsMode,
            voice: opts.voice,
          }),
        });
        const contentType = (res.headers.get('content-type') || '').toLowerCase();
        if (!res.ok || !contentType.includes('application/json')) {
          throw new Error('TTS unavailable');
        }
        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (!data?.audioBase64) throw new Error('Empty audio payload');
        dataUri = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
        if (this.cache.size >= 36) {
          const firstKey = this.cache.keys().next().value;
          if (firstKey) this.cache.delete(firstKey);
        }
        this.cache.set(cacheKey, dataUri);
      }

      if (myToken !== this.token) return;
      const audio = new Audio(dataUri);
      this.audioEl = audio;
      audio.onplaying = () => {
        if (myToken === this.token) opts.onStateChange('playing');
      };
      audio.onended = () => {
        if (myToken === this.token) {
          this.audioEl = null;
          opts.onStateChange('idle');
        }
      };
      audio.onerror = () => {
        if (myToken === this.token) {
          this.audioEl = null;
          opts.onStateChange('idle');
        }
      };
      await audio.play();
    } catch {
      if (myToken !== this.token) return;
      opts.onStateChange('playing');
      speakArabicText(cleanText, {
        rate: 0.94,
        muted: opts.muted,
        onEnd: () => {
          if (myToken === this.token) opts.onStateChange('idle');
        },
        onError: () => {
          if (myToken === this.token) opts.onStateChange('idle');
        },
      });
    }
  }
}

export const tutorTtsController = new TutorTtsController();

export function float32ToPcm16Base64(float32Arr: Float32Array, inputRate = 16000): string {
  const targetRate = 16000;
  let pcmSamples: Int16Array;
  if (inputRate === targetRate) {
    pcmSamples = new Int16Array(float32Arr.length);
    for (let i = 0; i < float32Arr.length; i++) {
      const s = Math.max(-1, Math.min(1, float32Arr[i]));
      pcmSamples[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
  } else {
    const ratio = inputRate / targetRate;
    const outLen = Math.floor(float32Arr.length / ratio);
    pcmSamples = new Int16Array(outLen);
    for (let i = 0; i < outLen; i++) {
      const idx = Math.floor(i * ratio);
      const s = Math.max(-1, Math.min(1, float32Arr[idx] || 0));
      pcmSamples[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
    }
  }
  const bytes = new Uint8Array(pcmSamples.buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, Array.from(bytes.subarray(i, i + chunkSize)));
  }
  return btoa(binary);
}
