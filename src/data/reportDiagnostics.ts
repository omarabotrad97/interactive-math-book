/**
 * Pure skill diagnostics, Independent Mastery Triad computation, and level/certificate metadata
 * matching legacy `js/lesson1/engine.js` (`computeSkillReport` and `renderReportModal`).
 */
import {
  L2_STAGES_DATA,
  getLessonMapContext,
} from './lessonMapsData';
import {
  L2_NODE_POINTS,
  L3_NODE_POINTS,
  L4_NODE_POINTS,
  L5_NODE_POINTS,
  U2L1_NODE_POINTS,
} from './lessonNodeMeta';
import {
  computeSubLessonPoints,
  computeTotalPoints,
  type BookState,
  type SubLessonState,
} from '../stores/persistence';
import type { Grade5LessonKey, SkillKey } from '../types/book';

export interface SkillReportRow {
  key: string;
  name: string;
  targetNodeId: number;
  passedSteps: number;
  totalSteps: number;
  independentCount: number;
  assistedCount: number;
  progressPct: number;
  assessed: boolean;
  verifiedScore: number | null;
  score: number;
  status: 'متقن' | 'قيد الإتقان' | 'يحتاج إلى تدريب' | 'لم يُقيّم';
  needsReview: boolean;
}

export interface LessonDiagnosticReport {
  lessonKey: Grade5LessonKey;
  eyebrow: string;
  title: string;
  subtitle: string;
  skillDiagHeading: string;
  certTitle: string;
  certScope: string;
  statLabels: [string, string, string, string];
  points: number;
  doneStations: number;
  totalStations: number;
  thirdStatValue: number;
  errorsCount: number;
  hasExitTicket: boolean;
  verifiedScore: number | null;
  verifiedStatus: 'متقن' | 'قيد الإتقان' | 'يحتاج إلى تدريب' | 'لم يُقيّم';
  exitQCount: number;
  exitTargetNodeId: number;
  levelIndex: number;
  levelName: string;
  progressPct: number;
  totalPassedSteps: number;
  totalStepsAll: number;
  totalIndependent: number;
  totalAssisted: number;
  rows: SkillReportRow[];
  allDone: boolean;
}

export const LEVEL_NAMES = ['مبتدئ', 'مستكشف', 'خبير', 'بطل', 'أسطورة'] as const;
export const LEVEL_ICONS = ['sprout', 'compass', 'lightbulb', 'star', 'crown'] as const;

const L1_MISSION_STEP_SKILLS: readonly (readonly SkillKey[])[] = [
  ['place'],
  ['place'],
  ['standard'],
  ['verbal', 'verbal', 'expanded'],
  ['place', 'verbal', 'expanded'],
  ['place'],
  ['place', 'place', 'place'],
  ['place'],
  ['verbal', 'expanded', 'verbal', 'expanded', 'verbal', 'expanded', 'verbal', 'expanded'],
  ['standard', 'expanded', 'standard', 'expanded', 'standard', 'expanded'],
  ['expanded', 'expanded', 'place', 'expanded'],
  ['expanded', 'place', 'verbal'],
];

export function computeLevelMeta(book: BookState): { index: number; name: string; icon: string } {
  const ctx = getLessonMapContext('lesson1', book, true);
  const done = book.completed.length;
  const nodesDone = ctx.doneCount;
  const idx = Math.min(4, done === 12 ? 4 : Math.floor(nodesDone / 5));
  return {
    index: idx,
    name: LEVEL_NAMES[idx] ?? 'مبتدئ',
    icon: LEVEL_ICONS[idx] ?? 'sprout',
  };
}

function computeL1Rows(book: BookState): SkillReportRow[] {
  const meta: Array<{ key: SkillKey; name: string; exitKeys: string[] }> = [
    { key: 'place', name: 'تحديد المنزلة والقيمة المنزلية', exitKeys: ['place'] },
    { key: 'verbal', name: 'قراءة الأعداد والصيغة اللفظية', exitKeys: ['reading'] },
    { key: 'standard', name: 'بناء العدد والصيغة القياسية', exitKeys: ['standard'] },
    { key: 'expanded', name: 'الصيغة التحليلية واكتشاف الخطأ', exitKeys: ['expanded', 'reasoning'] },
  ];

  const et = book.exitTicket;
  const lastResult = et?.lastResult as
    | { skillResults?: Record<string, { pts?: number; max?: number }> }
    | undefined;
  const hasET = Boolean(et && et.status === 'completed' && et.lastScore !== null && lastResult);
  const etSkills = hasET ? lastResult?.skillResults ?? {} : {};

  return meta.map((m) => {
    let totalSteps = 0;
    let passedSteps = 0;
    let independentCount = 0;
    let assistedCount = 0;

    L1_MISSION_STEP_SKILLS.forEach((stepSkills, mIdx) => {
      stepSkills.forEach((sk, sIdx) => {
        if (sk === m.key) {
          totalSteps++;
          const rec = book.records[mIdx];
          if (rec?.passed?.includes(sIdx)) {
            passedSteps++;
            const sData = rec.data?.[String(sIdx)] || {};
            const isAssisted = Boolean(
              sData.usedHelp ||
                sData.assisted ||
                Number(sData.hintTier || 0) >= 3 ||
                sData.status === 'assisted' ||
                rec.assistedSteps?.includes(sIdx),
            );
            if (isAssisted) assistedCount++;
            else independentCount++;
          }
        }
      });
    });

    const progressPct = totalSteps ? Math.round((passedSteps / totalSteps) * 100) : 0;
    let verifiedScore: number | null = null;
    let isAssessed = false;
    if (hasET) {
      let totalPts = 0;
      let maxPts = 0;
      for (const ek of m.exitKeys) {
        if (etSkills[ek]) {
          totalPts += Number(etSkills[ek]?.pts || 0);
          maxPts += Number(etSkills[ek]?.max || 20);
        }
      }
      if (maxPts > 0) {
        isAssessed = true;
        verifiedScore = Math.round((totalPts / maxPts) * 100);
      }
    }

    const status: SkillReportRow['status'] = !isAssessed
      ? 'لم يُقيّم'
      : verifiedScore === 100
        ? 'متقن'
        : (verifiedScore ?? 0) >= 50
          ? 'قيد الإتقان'
          : 'يحتاج إلى تدريب';

    return {
      key: m.key,
      name: m.name,
      targetNodeId: 20,
      passedSteps,
      totalSteps,
      independentCount,
      assistedCount,
      progressPct,
      assessed: isAssessed,
      verifiedScore,
      score: isAssessed ? (verifiedScore ?? 0) : 0,
      status,
      needsReview: isAssessed && (verifiedScore ?? 0) < 100,
    };
  });
}

function buildMultiLessonRows(
  groups: Array<{ key: string; name: string; nodeIds: readonly number[]; exitSkills: string[] }>,
  lessonKey: Grade5LessonKey,
  subState: SubLessonState | null,
  exitNodeId: number,
  book: BookState,
  testModeEnabled: boolean,
  opts?: { extraExitSkills?: Record<string, boolean> | null; fallbackExitScore?: number | null },
): SkillReportRow[] {
  const ctx = getLessonMapContext(lessonKey, book, testModeEnabled);
  const etDone = ctx.isCompleted(exitNodeId);
  const etRec = subState?.records?.[String(exitNodeId)];
  const etData = etRec?.data as { skills?: Record<string, boolean> } | undefined;
  const etSkills =
    (etData?.skills && typeof etData.skills === 'object' ? etData.skills : null) ??
    opts?.extraExitSkills ??
    {};
  const hasExitAttempt =
    etDone ||
    Object.keys(etSkills).length > 0 ||
    typeof opts?.fallbackExitScore === 'number';

  return groups.map((grp) => {
    let totalSteps = 0;
    let passedSteps = 0;
    let independentCount = 0;
    let assistedCount = 0;
    let firstUncompleted: number | null = null;
    let firstUnlocked: number | null = null;

    for (const id of grp.nodeIds) {
      const stepCnt = Math.max(1, ctx.nodes[id]?.stepCount ?? 1);
      const rec = subState?.records?.[String(id)];
      const isDone = ctx.isCompleted(id);
      const pSize = rec?.passed?.length ?? 0;
      const iSize = rec?.independentSteps?.length ?? 0;
      const aSize = rec?.assistedSteps?.length ?? 0;
      totalSteps += stepCnt;
      passedSteps += isDone ? stepCnt : Math.min(stepCnt, pSize);
      independentCount += iSize;
      assistedCount += aSize;
      if (!isDone && firstUncompleted === null) firstUncompleted = id;
      if (!isDone && firstUnlocked === null && ctx.isUnlocked(id)) firstUnlocked = id;
    }

    const targetNodeId = firstUnlocked ?? firstUncompleted ?? grp.nodeIds[0] ?? 0;
    const progressPct = totalSteps ? Math.round((passedSteps / totalSteps) * 100) : 0;

    let assessed = false;
    let verifiedScore = 0;
    if (etDone) {
      assessed = true;
      verifiedScore = 100;
    } else if (hasExitAttempt) {
      if (grp.exitSkills.length > 0 && Object.keys(etSkills).length > 0) {
        assessed = true;
        const hit = grp.exitSkills.filter((k) => etSkills[k] === true).length;
        verifiedScore = Math.round((hit / grp.exitSkills.length) * 100);
      } else if (typeof opts?.fallbackExitScore === 'number') {
        assessed = true;
        verifiedScore = opts.fallbackExitScore;
      }
    }

    const status: SkillReportRow['status'] = !assessed
      ? 'لم يُقيّم'
      : verifiedScore === 100
        ? 'متقن'
        : verifiedScore >= 50
          ? 'قيد الإتقان'
          : 'يحتاج إلى تدريب';

    return {
      key: grp.key,
      name: grp.name,
      targetNodeId,
      passedSteps,
      totalSteps,
      independentCount,
      assistedCount,
      progressPct,
      assessed,
      verifiedScore: assessed ? verifiedScore : null,
      score: assessed ? verifiedScore : progressPct,
      status,
      needsReview: assessed && verifiedScore < 100,
    };
  });
}

export function detectReportLesson(book: BookState, override?: Grade5LessonKey | null): Grade5LessonKey {
  if (override) return override;
  const vm = book.viewMode;
  const sub = book.mapSubView;
  if (vm === 'u2_lesson1' || (vm === 'map' && (sub === 'u2_lesson1' || sub === 'u2_sections'))) {
    return 'u2_lesson1';
  }
  if (vm === 'lesson5' || (vm === 'map' && sub === 'lesson5')) return 'lesson5';
  if (vm === 'lesson4' || (vm === 'map' && sub === 'lesson4')) return 'lesson4';
  if (vm === 'lesson3' || (vm === 'map' && sub === 'lesson3')) return 'lesson3';
  if (vm === 'lesson2' || (vm === 'map' && sub === 'lesson2')) return 'lesson2';
  return 'lesson1';
}

export function computeLessonDiagnosticReport(
  book: BookState,
  testModeEnabled: boolean,
  lessonOverride?: Grade5LessonKey | null,
): LessonDiagnosticReport {
  const lessonKey = detectReportLesson(book, lessonOverride);
  const ctx = getLessonMapContext(lessonKey, book, testModeEnabled);
  const levelMeta = computeLevelMeta(book);

  let rows: SkillReportRow[] = [];
  let hasET = false;
  let verifiedScore: number | null = null;
  let exitQCount = 5;
  let exitTargetNodeId = 20;
  let points = 0;
  let doneStations = ctx.doneCount;
  let totalStations = ctx.totalCount;
  let thirdStatValue = 0;
  let errorsCount = 0;

  let eyebrow = 'تقرير الإنجاز وتشخيص المهارات';
  let title = 'تقرير رحلة الملايين وتشخيص المهارات';
  let subtitle = 'تعرّف على الفرق بين تقدّمك في التدريبات ومستوى إتقانك المستقل المعتمد.';
  let skillDiagHeading = 'بطاقة تشخيص المهارات';
  let certTitle = 'شهادة أسطورة الملايين';
  let certScope = 'للأعداد ضمن الملايين';
  let statLabels: [string, string, string, string] = [
    'مجموع النقاط',
    'مهام الكتاب',
    'تحديات متجددة',
    'محاولات تعلّمت منها',
  ];

  const sumErrors = (sub: SubLessonState | null, count: number) => {
    let err = 0;
    for (let i = 0; i < count; i++) {
      err += Number(sub?.records?.[String(i)]?.errors || 0);
    }
    return err;
  };

  if (lessonKey === 'u2_lesson1') {
    points = computeSubLessonPoints(book.u2Lesson1, U2L1_NODE_POINTS, 0);
    errorsCount = sumErrors(book.u2Lesson1, totalStations);
    rows = buildMultiLessonRows(
      [
        { key: 'u2l1_concept', name: 'فهم المضاعفة والتنصيف وتجزئة العدد', nodeIds: [0], exitSkills: ['u2l1_concept_split'] },
        { key: 'u2l1_double', name: 'مضاعفة الأعداد الكلية ذهنيًا (× 2)', nodeIds: [1, 5], exitSkills: ['u2l1_doubling'] },
        { key: 'u2l1_half', name: 'تنصيف الأعداد الكلية ذهنيًا (÷ 2)', nodeIds: [2, 6], exitSkills: ['u2l1_halving'] },
        { key: 'u2l1_mul', name: 'الضرب بالمضاعفة والتنصيف المتتالي', nodeIds: [3, 4, 7, 8], exitSkills: ['u2l1_dh_multiply'] },
        { key: 'u2l1_reason', name: 'اكتشاف المختلف والتبرير والمسائل الحياتية', nodeIds: [9], exitSkills: ['u2l1_reasoning'] },
      ],
      'u2_lesson1',
      book.u2Lesson1,
      10,
      book,
      testModeEnabled,
    );
    thirdStatValue = rows.reduce((acc, r) => acc + r.passedSteps, 0);
    exitTargetNodeId = 10;
    exitQCount = 5;
    const etDone = ctx.isCompleted(10);
    const etSkills =
      ((book.u2Lesson1?.records?.['10']?.data as { skills?: Record<string, boolean> } | undefined)?.skills) || {};
    if (etDone) {
      hasET = true;
      verifiedScore = 100;
    } else if (Object.keys(etSkills).length > 0) {
      hasET = true;
      const right = Object.values(etSkills).filter((v) => v === true).length;
      verifiedScore = Math.round((right / exitQCount) * 100);
    }
    statLabels = ['نقاط الضرب الذهني', 'محطات الدرس', 'تمارين منجزة', 'محاولات تعلّمت منها'];
    eyebrow = 'تقرير الإنجاز وتشخيص مهارات الوحدة 2 · الدرس 1';
    title =
      hasET && verifiedScore === 100
        ? 'أنت بطل الضرب الذهني (إتقان تام معتمد)!'
        : doneStations === totalStations
          ? 'أكملت مسار الضرب الذهني (بانتظار التحقق المستقل)'
          : 'تقرير الوحدة 2 · الدرس 1: الضرب الذهني';
    subtitle =
      hasET && verifiedScore === 100
        ? 'أثبتت إتقان جميع أهداف الضرب الذهني (المضاعفة والتنصيف) بنتيجة 100% في بطاقة الخروج المستقلة.'
        : 'تعرّف على تقدّمك في محطات الضرب الذهني وتشخيص مهارات المضاعفة والتنصيف والتبرير.';
    skillDiagHeading = 'بطاقة تشخيص مهارات الضرب الذهني';
    certTitle = 'شهادة إتقان الضرب الذهني (المضاعفة والتنصيف)';
    certScope = 'للضرب الذهني باستعمال المضاعفة والتنصيف';
  } else if (lessonKey === 'lesson5') {
    points = computeSubLessonPoints(book.lesson5, L5_NODE_POINTS, 0);
    errorsCount = sumErrors(book.lesson5, totalStations);
    rows = buildMultiLessonRows(
      [
        { key: 'l5_plan', name: 'فهم المسألة وتحديد قاعدة الجدول', nodeIds: [0, 2, 8], exitSkills: ['l5_understand_plan'] },
        { key: 'l5_ratio', name: 'جداول النِّسَب والمجاميع (مهند ولمياء)', nodeIds: [1, 3], exitSkills: ['l5_ratio_table'] },
        { key: 'l5_comb', name: 'توافيق القمصان وربطات العنق (مازن)', nodeIds: [4], exitSkills: ['l5_combinations_grid'] },
        { key: 'l5_coin', name: 'مجموعات القطع النقدية (آلة القهوة)', nodeIds: [5], exitSkills: ['l5_coin_table'] },
        { key: 'l5_pair', name: 'بدائل الأزواج والتحقق (القفز بالحبل)', nodeIds: [6, 7], exitSkills: ['l5_pairing_list'] },
      ],
      'lesson5',
      book.lesson5,
      9,
      book,
      testModeEnabled,
    );
    thirdStatValue = rows.reduce((acc, r) => acc + r.passedSteps, 0);
    exitTargetNodeId = 9;
    exitQCount = 5;
    const etDone = ctx.isCompleted(9);
    const etSkills =
      ((book.lesson5?.records?.['9']?.data as { skills?: Record<string, boolean> } | undefined)?.skills) || {};
    if (etDone) {
      hasET = true;
      verifiedScore = 100;
    } else if (Object.keys(etSkills).length > 0) {
      hasET = true;
      verifiedScore = Math.round((Object.values(etSkills).filter((v) => v === true).length / exitQCount) * 100);
    }
    statLabels = ['نقاط الدرس 5', 'محطات الدرس', 'تمارين منجزة', 'محاولات تعلّمت منها'];
    eyebrow = 'تقرير الإنجاز وتشخيص مهارات الدرس الخامس';
    title =
      hasET && verifiedScore === 100
        ? 'أنت بطل خطة أنشئ جدولاً (إتقان تام معتمد)!'
        : doneStations === totalStations
          ? 'أكملت مسار الدرس الخامس (بانتظار التحقق المستقل)'
          : 'تقرير الدرس 5: خطة حل المسألة: أنشئ جدولاً';
    subtitle =
      hasET && verifiedScore === 100
        ? 'أثبتت إتقان جميع أهداف الدرس الخامس بنتيجة 100% في بطاقة الخروج المستقلة.'
        : 'تعرّف على تقدّمك في محطات الدرس الخامس وتشخيص مهارات إنشاء الجداول وحصر البدائل.';
    skillDiagHeading = 'بطاقة تشخيص مهارات الدرس 5';
    certTitle = 'شهادة إتقان خطة حل المسألة (أنشئ جدولاً)';
    certScope = 'لخطة حل المسألة: أنشئ جدولاً';
  } else if (lessonKey === 'lesson4') {
    points = computeSubLessonPoints(book.lesson4, L4_NODE_POINTS, 0);
    errorsCount = sumErrors(book.lesson4, totalStations);
    rows = buildMultiLessonRows(
      [
        { key: 'l4_neg', name: 'تمثيل المواقف بأعداد سالبة وموجبة', nodeIds: [2, 3, 5, 12], exitSkills: ['l4_neg_meaning'] },
        { key: 'l4_zero', name: 'دلالة الصفر ومكانته المحايدة', nodeIds: [4, 6, 10], exitSkills: ['l4_zero_ref'] },
        { key: 'l4_line', name: 'تمثيل وإكمال خط الأعداد', nodeIds: [1, 8], exitSkills: ['l4_number_line'] },
        { key: 'l4_thermo', name: 'قراءة موازين الحرارة والحرارة دون الصفر', nodeIds: [0, 7], exitSkills: ['l4_thermometer'] },
        { key: 'l4_sym', name: 'تحليل الحروف والتناظر حول الصفر', nodeIds: [9], exitSkills: ['l4_analysis_sym'] },
        { key: 'l4_shift', name: 'التغير عبر الصفر واكتشاف الخطأ', nodeIds: [11], exitSkills: ['l4_temp_shift'] },
      ],
      'lesson4',
      book.lesson4,
      13,
      book,
      testModeEnabled,
    );
    thirdStatValue = rows.reduce((acc, r) => acc + r.passedSteps, 0);
    exitTargetNodeId = 13;
    exitQCount = 6;
    const etDone = ctx.isCompleted(13);
    const etSkills =
      ((book.lesson4?.records?.['13']?.data as { skills?: Record<string, boolean> } | undefined)?.skills) || {};
    if (etDone) {
      hasET = true;
      verifiedScore = 100;
    } else if (Object.keys(etSkills).length > 0) {
      hasET = true;
      verifiedScore = Math.round((Object.values(etSkills).filter((v) => v === true).length / exitQCount) * 100);
    }
    statLabels = ['نقاط الدرس 4', 'محطات الدرس', 'تمارين منجزة', 'محاولات تعلّمت منها'];
    eyebrow = 'تقرير الإنجاز وتشخيص مهارات الدرس الرابع';
    title =
      hasET && verifiedScore === 100
        ? 'أنت بطل الأعداد السالبة (إتقان تام معتمد)!'
        : doneStations === totalStations
          ? 'أكملت مسار الدرس الرابع (بانتظار التحقق المستقل)'
          : 'تقرير الدرس 4: الأعداد السالبة';
    subtitle =
      hasET && verifiedScore === 100
        ? 'أثبتت إتقان جميع أهداف الدرس الرابع بنتيجة 100% في بطاقة الخروج المستقلة.'
        : 'تعرّف على تقدّمك في محطات الدرس الرابع وتشخيص مهارات الأعداد السالبة وخط الأعداد والميزان.';
    skillDiagHeading = 'بطاقة تشخيص مهارات الدرس 4';
    certTitle = 'شهادة إتقان الأعداد السالبة';
    certScope = 'للأعداد السالبة وتمثيلها على خط الأعداد';
  } else if (lessonKey === 'lesson3') {
    points = computeSubLessonPoints(book.lesson3, L3_NODE_POINTS, 0);
    errorsCount = sumErrors(book.lesson3, totalStations);
    rows = buildMultiLessonRows(
      [
        { key: 'l3_add', name: 'جمع الأعداد ضمن 7 منازل', nodeIds: [2, 3, 8], exitSkills: ['l3_add_regroup', 'l3_three_addends'] },
        { key: 'l3_sub', name: 'طرح الأعداد ضمن 7 منازل مع الاستلاف', nodeIds: [4, 5, 7], exitSkills: ['l3_sub_borrow', 'l3_sub_zeros'] },
        { key: 'l3_est', name: 'تقدير المجموع والفرق', nodeIds: [0, 1, 6], exitSkills: ['l3_est_round'] },
        { key: 'l3_open', name: 'الجمل المفتوحة واكتشاف الخطأ', nodeIds: [11, 13, 14], exitSkills: ['l3_missing_digit', 'l3_error_detect'] },
        { key: 'l3_life', name: 'المسائل الحياتية ومتعددة الخطوات', nodeIds: [9, 10, 12], exitSkills: ['l3_word_multistep'] },
      ],
      'lesson3',
      book.lesson3,
      15,
      book,
      testModeEnabled,
    );
    thirdStatValue = rows.reduce((acc, r) => acc + r.passedSteps, 0);
    exitTargetNodeId = 15;
    exitQCount = 8;
    const etDone = ctx.isCompleted(15);
    const etSkills =
      ((book.lesson3?.records?.['15']?.data as { skills?: Record<string, boolean> } | undefined)?.skills) || {};
    if (etDone) {
      hasET = true;
      verifiedScore = 100;
    } else if (Object.keys(etSkills).length > 0) {
      hasET = true;
      verifiedScore = Math.round((Object.values(etSkills).filter((v) => v === true).length / exitQCount) * 100);
    }
    statLabels = ['نقاط الدرس 3', 'محطات الدرس', 'تمارين منجزة', 'محاولات تعلّمت منها'];
    eyebrow = 'تقرير الإنجاز وتشخيص مهارات الدرس الثالث';
    title =
      hasET && verifiedScore === 100
        ? 'أنت بطل الجمع والطرح (إتقان تام معتمد)!'
        : doneStations === totalStations
          ? 'أكملت مسار الدرس الثالث (بانتظار التحقق المستقل)'
          : 'تقرير الدرس 3: جمع الأعداد الكلية وطرحها';
    subtitle =
      hasET && verifiedScore === 100
        ? 'أثبتت إتقان جميع أهداف الدرس الثالث بنتيجة 100% في بطاقة الخروج المستقلة.'
        : 'تعرّف على تقدّمك في محطات الدرس الثالث وتشخيص مهارات الجمع والطرح والتقدير.';
    skillDiagHeading = 'بطاقة تشخيص مهارات الدرس 3';
    certTitle = 'شهادة إتقان جمع الأعداد وطرحها';
    certScope = 'لجمع الأعداد الكلية وطرحها';
  } else if (lessonKey === 'lesson2') {
    points = computeSubLessonPoints(book.lesson2, L2_NODE_POINTS, 15);
    errorsCount = sumErrors(book.lesson2, totalStations);
    const etObj = book.lesson2?.exitTicket;
    const hasSavedScore = Boolean(etObj && etObj.status === 'completed' && typeof etObj.lastScore === 'number');
    rows = buildMultiLessonRows(
      L2_STAGES_DATA.map((st) => ({
        key: `l2_stage_${st.id}`,
        name: st.title,
        nodeIds: st.nodeIds,
        exitSkills: [],
      })),
      'lesson2',
      book.lesson2,
      14,
      book,
      testModeEnabled,
      {
        extraExitSkills: (etObj as { skills?: Record<string, boolean> } | null)?.skills ?? null,
        fallbackExitScore: hasSavedScore ? etObj!.lastScore : null,
      },
    );
    thirdStatValue = rows.reduce((acc, r) => acc + r.passedSteps, 0);
    exitTargetNodeId = 14;
    exitQCount = 6;
    if (ctx.isCompleted(14)) {
      hasET = true;
      verifiedScore = 100;
    } else if (hasSavedScore) {
      hasET = true;
      verifiedScore = etObj!.lastScore;
    }
    statLabels = ['نقاط الدرس 2', 'محطات الدرس', 'تمارين منجزة', 'محاولات تعلّمت منها'];
    eyebrow = 'تقرير الإنجاز وتشخيص مهارات الدرس الثاني';
    title =
      hasET && verifiedScore === 100
        ? 'أنت بطل المقارنة والترتيب (إتقان تام معتمد)!'
        : doneStations === totalStations
          ? 'أكملت مسار الدرس الثاني (بانتظار التحقق المستقل)'
          : 'تقرير الدرس 2: مقارنة الأعداد وترتيبها';
    subtitle =
      hasET && verifiedScore === 100
        ? 'أثبتت إتقان جميع أهداف الدرس الثاني بنتيجة 100% في بطاقة الخروج المستقلة.'
        : 'تعرّف على تقدّمك في محطات الدرس الثاني وتشخيص مهارات المقارنة والترتيب.';
    skillDiagHeading = 'بطاقة تشخيص مهارات الدرس 2';
    certTitle = 'شهادة إتقان المقارنة والترتيب';
    certScope = 'لمقارنة الأعداد وترتيبها';
  } else {
    doneStations = book.completed.length;
    totalStations = 12;
    points = computeTotalPoints(book);
    rows = computeL1Rows(book);
    thirdStatValue = book.infiniteStats.solved;
    errorsCount = book.errors;
    const et = book.exitTicket;
    hasET = Boolean(et && et.status === 'completed' && et.lastScore !== null);
    verifiedScore = hasET ? Number(et!.lastScore) : null;
    exitTargetNodeId = 20;
    exitQCount = 5;
    title =
      hasET && verifiedScore === 100
        ? 'أنت أسطورة الملايين (إتقان تام معتمد)!'
        : doneStations === 12
          ? 'أكملت مسار التدريب (بانتظار التحقق المستقل)'
          : 'تقرير رحلة الملايين وتشخيص المهارات';
    subtitle =
      hasET && verifiedScore === 100
        ? 'أثبتت إتقان جميع أهداف الدرس بنتيجة 100% في التقييم المستقل واستحققت الشهادة المعتمدة.'
        : 'تعرّف على الفرق بين تقدّمك في التدريبات ومستوى إتقانك المستقل المعتمد.';
  }

  const totalIndependent = rows.reduce((acc, r) => acc + r.independentCount, 0);
  const totalAssisted = rows.reduce((acc, r) => acc + r.assistedCount, 0);
  const totalPassedSteps = rows.reduce((acc, r) => acc + r.passedSteps, 0);
  const totalStepsAll = rows.reduce((acc, r) => acc + r.totalSteps, 0);
  const progressPct = Math.round((doneStations / Math.max(1, totalStations)) * 100);
  const verifiedStatus: LessonDiagnosticReport['verifiedStatus'] = !hasET
    ? 'لم يُقيّم'
    : verifiedScore === 100
      ? 'متقن'
      : (verifiedScore ?? 0) >= 60
        ? 'قيد الإتقان'
        : 'يحتاج إلى تدريب';

  return {
    lessonKey,
    eyebrow,
    title,
    subtitle,
    skillDiagHeading,
    certTitle,
    certScope,
    statLabels,
    points,
    doneStations,
    totalStations,
    thirdStatValue,
    errorsCount,
    hasExitTicket: hasET,
    verifiedScore,
    verifiedStatus,
    exitQCount,
    exitTargetNodeId,
    levelIndex: levelMeta.index,
    levelName: levelMeta.name,
    progressPct,
    totalPassedSteps,
    totalStepsAll,
    totalIndependent,
    totalAssisted,
    rows,
    allDone: doneStations >= totalStations,
  };
}
