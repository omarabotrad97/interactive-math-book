/**
 * Unified stage, node, and progress context models for all 6 Grade 5 learning paths
 * (Unit 1 Lessons 1-5 & Unit 2 Lesson 1).
 */
import {
  getLessonTheme,
  type LessonTheme,
} from '../../lib/duolingo-nav';
import {
  L1_MISSION_STEP_COUNTS,
  L1_PATH_NODES,
  L1_STAGES,
  L2_NODE_POINTS,
  L3_NODE_POINTS,
  L4_NODE_POINTS,
  L5_NODE_POINTS,
  U2L1_NODE_POINTS,
} from './lessonNodeMeta';
import {
  isL1NodeCompleted,
  isL1NodeUnlocked,
  type BookState,
  type SubLessonState,
} from '../stores/persistence';
import type { Grade5LessonKey } from '../types/book';

export interface UnifiedStageDef {
  id: number;
  num: number;
  cls: 'u1' | 'u2' | string;
  title: string;
  subtitle: string;
  rangeLabel: string;
  nodeIds: readonly number[];
}

export interface UnifiedNodeDef {
  id: number;
  stage: number;
  kind: 'story' | 'playground' | 'mission' | 'lesson' | 'practice' | 'chest' | 'exit_ticket';
  icon: string;
  tag: string;
  title: string;
  sub: string;
  points: number;
  duration: string;
  isGate: boolean;
  stepCount: number;
}

export const L2_STAGES_DATA: readonly UnifiedStageDef[] = [
  {
    id: 0,
    num: 1,
    cls: 'stage-1',
    title: 'أكتشف المقارنة',
    rangeLabel: 'المحطات 1-3',
    subtitle: 'رحلة أعداد الحجاج، ومقارنة أول منزلة، ولوحة المنازل المزدوجة',
    nodeIds: [0, 1, 2],
  },
  {
    id: 1,
    num: 2,
    cls: 'stage-2',
    title: 'أفهم رموز المقارنة',
    rangeLabel: 'المحطات 4-6',
    subtitle: 'مختبر الرموز (> ، < ، =)، وتحدي المقارنة، وتشخيص أسباب المقارنة',
    nodeIds: [3, 4, 5],
  },
  {
    id: 2,
    num: 3,
    cls: 'stage-3',
    title: 'أرتب الأعداد',
    rangeLabel: 'المحطات 7-9',
    subtitle: 'سياح الأردن (تنازليًا)، والترتيب التصاعدي، وملعب ترتيب الأعداد التفاعلي',
    nodeIds: [6, 7, 8],
  },
  {
    id: 3,
    num: 4,
    cls: 'stage-4',
    title: 'أتدرب وأطبق',
    rangeLabel: 'المحطات 10-12',
    subtitle: 'الأرقام المفقودة متعددة الحلول، والصيغ المختلفة، ومساحات محيطات العالم',
    nodeIds: [9, 10, 11],
  },
  {
    id: 4,
    num: 5,
    cls: 'stage-5',
    title: 'أفكر وأتقن',
    rangeLabel: 'المحطات 13-15',
    subtitle: 'اكتشاف الأنماط، ومهارات التفكير العليا، وتحدي الإتقان النهائي وبطاقة الخروج',
    nodeIds: [12, 13, 14],
  },
];

export const L2_NODES_DATA: readonly UnifiedNodeDef[] = [
  {
    id: 0,
    stage: 0,
    kind: 'lesson',
    icon: 'table',
    tag: 'استكشاف وحياة',
    title: '1. رحلة أعداد الحجاج',
    sub: 'جدول حجاج بيت الله الحرام 2015-2019 واكتشاف العام الأكبر',
    points: L2_NODE_POINTS[0],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 1,
    stage: 0,
    kind: 'practice',
    icon: 'target',
    tag: 'توقع واكتشاف',
    title: '2. أي العددين أكبر؟',
    sub: 'مقارنة 3456210 و3759120 وتلوين أول رقم مختلف',
    points: L2_NODE_POINTS[1],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 2,
    stage: 0,
    kind: 'practice',
    icon: 'numbers',
    tag: 'لوحة تفاعلية',
    title: '3. لوحة المقارنة المنزلية',
    sub: 'فحص المنازل بالتتابع من اليسار والتوقف عند الاختلاف الحاسم',
    points: L2_NODE_POINTS[2],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 3,
    stage: 1,
    kind: 'practice',
    icon: 'sparkle',
    tag: 'مختبر الرموز',
    title: '4. مختبر الرموز (> ، < ، =)',
    sub: 'اتجاه فتحة الرمز وتفسير علاقة أكبر وأصغر ويساوي بدقة',
    points: L2_NODE_POINTS[3],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 4,
    stage: 1,
    kind: 'practice',
    icon: 'rocket',
    tag: 'تحدٍّ سريع',
    title: '5. أتحدى نفسي في المقارنة',
    sub: 'ستة أزواج أعداد من الكتاب بمنازل مختلفة ومتساوية',
    points: L2_NODE_POINTS[4],
    duration: '4 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 5,
    stage: 1,
    kind: 'practice',
    icon: 'search',
    tag: 'تشخيص وتفسير',
    title: '6. اكتشف سبب المقارنة',
    sub: 'تحديد قاعدة المقارنة وتصحيح الأخطاء المفاهيمية',
    points: L2_NODE_POINTS[5],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 6,
    stage: 2,
    kind: 'practice',
    icon: 'city',
    tag: 'ترتيب تنازلي',
    title: '7. أعداد السياح في الأردن',
    sub: 'ترتيب أعداد السياح للأعوام 2017-2019 تنازليًا من الأكبر للأصغر',
    points: L2_NODE_POINTS[6],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 7,
    stage: 2,
    kind: 'practice',
    icon: 'bridge',
    tag: 'ترتيب تصاعدي',
    title: '8. الترتيب التصاعدي',
    sub: 'ترتيب أعداد من 8 منازل من الأصغر إلى الأكبر بحركة بصرية',
    points: L2_NODE_POINTS[7],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 8,
    stage: 2,
    kind: 'playground',
    icon: 'hand',
    tag: 'ملعب تفاعلي',
    title: '9. ملعب ترتيب الأعداد',
    sub: 'سحب البطاقات، التبديل بين التصاعدي والتنازلي، ومقارنة المتجاورين',
    points: L2_NODE_POINTS[8],
    duration: '4 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 9,
    stage: 3,
    kind: 'practice',
    icon: 'puzzle',
    tag: 'تفكير رياضي',
    title: '10. الرقم المفقود',
    sub: 'إكمال الخانة المفقودة وقبول جميع الإجابات الصحيحة رياضيًا',
    points: L2_NODE_POINTS[9],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 10,
    stage: 3,
    kind: 'practice',
    icon: 'book',
    tag: 'ربط المفاهيم',
    title: '11. أرتب أعدادًا بصيغ مختلفة',
    sub: 'تحويل الصيغ التحليلية واللفظية والقياسية وترتيبها تصاعديًا',
    points: L2_NODE_POINTS[10],
    duration: '4 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 11,
    stage: 3,
    kind: 'practice',
    icon: 'eye',
    tag: 'علوم وجغرافيا',
    title: '12. محيطات العالم',
    sub: 'مقارنة مساحات المحيط الهادئ والأطلسي والهندي بمخطط بياني دقيق',
    points: L2_NODE_POINTS[11],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 12,
    stage: 4,
    kind: 'practice',
    icon: 'sparkle',
    tag: 'اكتشاف الأنماط',
    title: '13. اكتشاف الأنماط',
    sub: 'إكمال المتتاليات العددية والربط بين اتجاه النمط وترتيب الأعداد',
    points: L2_NODE_POINTS[12],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 13,
    stage: 4,
    kind: 'practice',
    icon: 'brain',
    tag: 'تفكير عليا',
    title: '14. مهارات التفكير العليا',
    sub: 'مسألة مفتوحة بمجال مفتوح، اكتشاف خطأ عبد الله، وتبرير المقارنة من اليسار',
    points: L2_NODE_POINTS[13],
    duration: '4 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 14,
    stage: 4,
    kind: 'exit_ticket',
    icon: 'trophy',
    tag: 'تقييم الإتقان',
    title: '15. تحدي الإتقان وبطاقة الخروج',
    sub: 'تقييم مستقل شامل لجميع مهارات الدرس الثاني مع مسارات علاجية',
    points: L2_NODE_POINTS[14],
    duration: '5 دقائق',
    isGate: true,
    stepCount: 6,
  },
];

export const L3_STAGES_DATA: readonly UnifiedStageDef[] = [
  {
    id: 0,
    num: 1,
    cls: 'u1',
    rangeLabel: 'المحطات 1 - 2',
    title: 'الاستكشاف والتقدير لأعلى منزلة',
    subtitle: 'الأعداد الكلية، التقريب، وتقدير المجموع والفرق',
    nodeIds: [0, 1],
  },
  {
    id: 1,
    num: 2,
    cls: 'u1',
    rangeLabel: 'المحطات 3 - 4',
    title: 'الجمع مع إعادة التجميع',
    subtitle: 'الجمع العمودي ضمن 7 و8 منازل مع الحمل',
    nodeIds: [2, 3],
  },
  {
    id: 2,
    num: 3,
    cls: 'u2',
    rangeLabel: 'المحطات 5 - 7',
    title: 'الطرح مع إعادة التجميع',
    subtitle: 'الاستلاف والتحقق من معقولية الإجابة',
    nodeIds: [4, 5, 6],
  },
  {
    id: 3,
    num: 4,
    cls: 'u2',
    rangeLabel: 'المحطات 8 - 11',
    title: 'أتدرب ومسائل الحياة اليومية',
    subtitle: 'الجمع المتعدد، المساحات الجغرافية، وصادرات الأسمدة',
    nodeIds: [7, 8, 9, 10],
  },
  {
    id: 4,
    num: 5,
    cls: 'u1',
    rangeLabel: 'المحطات 12 - 16',
    title: 'مهارات التفكير العليا والإتقان',
    subtitle: 'الأرقام المفقودة، المسائل متعددة الخطوات، وتذكرة الإتقان',
    nodeIds: [11, 12, 13, 14, 15],
  },
];

export const L3_NODES_DATA: readonly UnifiedNodeDef[] = [
  {
    id: 0,
    stage: 0,
    kind: 'lesson',
    icon: 'book',
    tag: 'استكشاف',
    title: 'أستكشف: أرباح الشركة',
    sub: 'مفهوم الأعداد الكلية وتقدير جمع 1,125,040 + 1,095,400',
    points: L3_NODE_POINTS[0],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 1,
    stage: 0,
    kind: 'practice',
    icon: 'target',
    tag: 'تقدير',
    title: 'أتعلّم: التقدير لأعلى منزلة',
    sub: 'تقريب الأعداد الكبيرة والحكم على معقولية الناتج',
    points: L3_NODE_POINTS[1],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 2,
    stage: 1,
    kind: 'lesson',
    icon: 'book',
    tag: 'مثال 1',
    title: 'مثال 1: الجمع مع الحمل',
    sub: 'جمع 3,421,664 + 1,897,632 عموديًا مع إعادة التجميع',
    points: L3_NODE_POINTS[2],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 3,
    stage: 1,
    kind: 'practice',
    icon: 'layers',
    tag: 'أتحقق',
    title: 'أتحقق (1): عشرات الملايين',
    sub: 'جمع 35,421,664 + 17,897,632 ضمن 8 منازل',
    points: L3_NODE_POINTS[3],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 4,
    stage: 2,
    kind: 'lesson',
    icon: 'book',
    tag: 'مثال 2',
    title: 'مثال 2: الطرح بالاستلاف',
    sub: 'طرح 6,938,179 - 3,165,478 مع إعادة التجميع',
    points: L3_NODE_POINTS[4],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 5,
    stage: 2,
    kind: 'practice',
    icon: 'target',
    tag: 'أتحقق',
    title: 'أتحقق (2): الطرح المتقن',
    sub: 'طرح 8,465,987 - 5,276,514 ومراجعة المعقولية',
    points: L3_NODE_POINTS[5],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 6,
    stage: 2,
    kind: 'practice',
    icon: 'layers',
    tag: 'أتدرب',
    title: 'أتدرب (1 و 2): جمع وتقدير',
    sub: 'تمارين كتاب الطالب 1 و 2 صفحة 18',
    points: L3_NODE_POINTS[6],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 7,
    stage: 3,
    kind: 'practice',
    icon: 'compass',
    tag: 'أتدرب',
    title: 'أتدرب (3 و 4): طرح دقيق',
    sub: 'طرح أعداد متقاربة ومنازل فيها أصفار',
    points: L3_NODE_POINTS[7],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 8,
    stage: 3,
    kind: 'practice',
    icon: 'layers',
    tag: 'أتدرب',
    title: 'أتدرب (5): جمع 3 أعداد',
    sub: 'جمع ثلاثة أعداد ضمن الملايين مع حمل متتابع',
    points: L3_NODE_POINTS[8],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 9,
    stage: 3,
    kind: 'chest',
    icon: 'sparkle',
    tag: 'تحدي الكتاب',
    title: 'مسألة 6: مساحات الدول العربية',
    sub: 'الجزائر وليبيا والمغرب: مجموع المساحات بتركيز المنازل',
    points: L3_NODE_POINTS[9],
    duration: '4 دقائق',
    isGate: true,
    stepCount: 3,
  },
  {
    id: 10,
    stage: 3,
    kind: 'practice',
    icon: 'target',
    tag: 'تطبيق',
    title: 'مسألة 7: صادرات الأسمدة',
    sub: 'قراءة الجدول وحساب مقدار الزيادة بين 2016 و 2017م',
    points: L3_NODE_POINTS[10],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 11,
    stage: 4,
    kind: 'practice',
    icon: 'compass',
    tag: 'تفكير عليا',
    title: 'مسألة 8: الأرقام المفقودة',
    sub: 'اكتشاف الأرقام الناقصة في الجمع العمودي',
    points: L3_NODE_POINTS[11],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 12,
    stage: 4,
    kind: 'practice',
    icon: 'layers',
    tag: 'تفكير عليا',
    title: 'مسألة 9: طائرات الشحن',
    sub: 'مسألة متعددة الخطوات باستعمال التمثيل بالأعمدة',
    points: L3_NODE_POINTS[12],
    duration: '4 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 13,
    stage: 4,
    kind: 'practice',
    icon: 'compass',
    tag: 'تبرير',
    title: 'مسألة 10: تبرير فارس',
    sub: 'التحقق من ناتج الطرح بالعملية العكسية (الجمع)',
    points: L3_NODE_POINTS[13],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 14,
    stage: 4,
    kind: 'practice',
    icon: 'target',
    tag: 'اكتشف الخطأ',
    title: 'مسألة 11 وأتحدث: لانا وريم',
    sub: 'اكتشاف خطأ إغفال الحمل وتوضيح سبب إعادة التجميع',
    points: L3_NODE_POINTS[14],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 3,
  },
  {
    id: 15,
    stage: 4,
    kind: 'exit_ticket',
    icon: 'trophy',
    tag: 'تقييم الإتقان',
    title: 'تذكرة الإتقان النهائية',
    sub: 'اختبار شامل لـ 8 مهارات أساسية في جمع وطرح الأعداد',
    points: L3_NODE_POINTS[15],
    duration: '5 دقائق',
    isGate: true,
    stepCount: 8,
  },
];

export const L4_STAGES_DATA: readonly UnifiedStageDef[] = [
  {
    id: 0,
    num: 1,
    cls: 'u1',
    rangeLabel: 'المحطات 1 - 3',
    title: 'أستكشف وأتعلّم: ما العدد السالب؟',
    subtitle: 'برد الشوبك، تعريف العدد السالب، وخط الأعداد من -5 إلى +5',
    nodeIds: [0, 1, 2],
  },
  {
    id: 1,
    num: 2,
    cls: 'u1',
    rangeLabel: 'المحطات 4 - 6',
    title: 'من الحياة وأتحقق من فهمي',
    subtitle: 'مستوى سطح البحر، الغوص والطيران، برج فندق روتانا، وبرد الطفيلة',
    nodeIds: [3, 4, 5],
  },
  {
    id: 2,
    num: 3,
    cls: 'u2',
    rangeLabel: 'المحطات 7 - 9',
    title: 'أتدرّب وأحل المسائل (1–4)',
    subtitle: 'جدول المواقف ومعنى الصفر، موازين الحرارة، وإكمال خط الأعداد',
    nodeIds: [6, 7, 8],
  },
  {
    id: 3,
    num: 4,
    cls: 'u2',
    rangeLabel: 'المحطات 10 - 13',
    title: 'التحليل والتفكير العليا وأتحدث (5–9)',
    subtitle: 'تحليل الحروف والتناظر، تبرير الصفر، خطأ نيفين، وموقفي الحياتي',
    nodeIds: [9, 10, 11, 12],
  },
  {
    id: 4,
    num: 5,
    cls: 'u2',
    rangeLabel: 'المحطة 14',
    title: 'تذكرة الإتقان النهائية',
    subtitle: 'اختبار مستقل لـ 6 مهارات أساسية في الأعداد السالبة + مسار علاجي',
    nodeIds: [13],
  },
];

export const L4_NODES_DATA: readonly UnifiedNodeDef[] = [
  {
    id: 0,
    stage: 0,
    kind: 'lesson',
    icon: 'book',
    tag: 'استكشاف',
    title: 'أستكشف: برد الشوبك وتحت الصفر',
    sub: 'مقارنة 5°C فوق الصفر مع 3°C تحت الصفر في شهر شباط (ص 20)',
    points: L4_NODE_POINTS[0],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 1,
    stage: 0,
    kind: 'lesson',
    icon: 'book',
    tag: 'تعلّم',
    title: 'أتعلّم: العدد السالب وخط الأعداد',
    sub: 'وضع الإشارة (-) وتمثيل الأعداد السالبة إلى يسار الصفر (ص 20)',
    points: L4_NODE_POINTS[1],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 2,
    stage: 0,
    kind: 'practice',
    icon: 'target',
    tag: 'تدريب',
    title: 'تثبيت المفهوم: قراءة وتحديد العدد السالب',
    sub: 'تدريب سريع على التمييز بين السالب والموجب والاتجاه حول 0',
    points: L4_NODE_POINTS[2],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 3,
    stage: 1,
    kind: 'practice',
    icon: 'sparkle',
    tag: 'مثال 1',
    title: 'مثال 1: مستوى سطح البحر (الطائرة والسمكة)',
    sub: 'القارب عند 0، والسمكة عند -20، والطائرة عند 40 (ص 20)',
    points: L4_NODE_POINTS[3],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 4,
    stage: 1,
    kind: 'practice',
    icon: 'target',
    tag: 'أتحقق',
    title: 'أتحقق من فهمي: الكائنات البحرية والطائر',
    sub: 'مواقع الطائر 10 والدلفين 0 والقرش -5 والأخطبوط -10 (ص 21)',
    points: L4_NODE_POINTS[4],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 5,
    stage: 1,
    kind: 'practice',
    icon: 'sparkle',
    tag: 'مثال 2',
    title: 'مثال 2 وأتحقق: فندق روتانا وبرد الطفيلة',
    sub: 'الطابق السابع تحت الأرض (-7) وحرارة الطفيلة 5 تحت الصفر (-5)',
    points: L4_NODE_POINTS[5],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 6,
    stage: 2,
    kind: 'practice',
    icon: 'target',
    tag: 'أتدرّب',
    title: 'أتدرّب (1–2): جدول المواقف ومعنى الصفر',
    sub: 'سحب مها 50 دينارًا، منزل يوسف +100 m، وأومياكون سيبيريا (-60)',
    points: L4_NODE_POINTS[6],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 7,
    stage: 2,
    kind: 'practice',
    icon: 'target',
    tag: 'موازين الحرارة',
    title: 'أتدرّب (3): قراءة وضبط موازين الحرارة',
    sub: 'قراءة الموازين الأربعة (+1، -3، -1، +3) وضبط مؤشر الميزان (ص 22)',
    points: L4_NODE_POINTS[7],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 8,
    stage: 2,
    kind: 'practice',
    icon: 'target',
    tag: 'خط الأعداد',
    title: 'أتدرّب (4): إكمال وتعيين خط الأعداد',
    sub: 'ملء الخانات المفقودة على خط الأعداد (-6، -1، +2) (ص 23)',
    points: L4_NODE_POINTS[8],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 9,
    stage: 3,
    kind: 'practice',
    icon: 'sparkle',
    tag: 'تحليل',
    title: 'تحليل (5–7): الحروف (أ، ب، جـ، د) والتناظر',
    sub: 'إشارة الحروف على خط الأعداد وتساوي بُعد (ب، جـ) عن الصفر (ص 23)',
    points: L4_NODE_POINTS[9],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 10,
    stage: 3,
    kind: 'practice',
    icon: 'target',
    tag: 'تبرير',
    title: 'مهارات عليا (8): تبرير مكانة الصفر',
    sub: 'هل الصفر عدد سالب أم موجب؟ وتبرير صفته المحايدة (ص 23)',
    points: L4_NODE_POINTS[10],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 11,
    stage: 3,
    kind: 'practice',
    icon: 'target',
    tag: 'اكتشف الخطأ',
    title: 'مهارات عليا (9): أكتشف خطأ نيفين في الميزان',
    sub: 'الأقل بـ 10 درجات من +5°C هو -5°C وليس -10 (ص 23)',
    points: L4_NODE_POINTS[11],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 12,
    stage: 3,
    kind: 'practice',
    icon: 'sparkle',
    tag: 'أتحدث',
    title: 'أتحدث: موقفي الحياتي بعدد سالب',
    sub: 'تركيب موقف يومي وتوليد العدد السالب ومعنى الصفر (ص 23)',
    points: L4_NODE_POINTS[12],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 13,
    stage: 4,
    kind: 'exit_ticket',
    icon: 'trophy',
    tag: 'تقييم الإتقان',
    title: 'تذكرة الإتقان النهائية: الأعداد السالبة',
    sub: 'اختبار مستقل لـ 6 مهارات أساسية في الدرس دون تلميحات',
    points: L4_NODE_POINTS[13],
    duration: '5 دقائق',
    isGate: true,
    stepCount: 6,
  },
];

export const L5_STAGES_DATA: readonly UnifiedStageDef[] = [
  {
    id: 0,
    num: 1,
    cls: 'u1',
    rangeLabel: 'المحطات 1 - 3',
    title: 'مسألة مهند: الخطوات الأربع',
    subtitle: 'أفهم وأخطط وأحل وأتحقق في مسألة 24 كرة زجاجية (كل 1 خضراء يقابلها 3 حمراء)',
    nodeIds: [0, 1, 2],
  },
  {
    id: 1,
    num: 2,
    cls: 'u1',
    rangeLabel: 'المحطات 4 - 5',
    title: 'أتدرّب (1–2): النِّسَب والتنسيقات',
    subtitle: 'جدول باقة زهور لمياء (36 زهرة) وجدول تنسيق قمصان مازن وربطات العنق',
    nodeIds: [3, 4],
  },
  {
    id: 2,
    num: 3,
    cls: 'u2',
    rangeLabel: 'المحطات 6 - 8',
    title: 'أتدرّب (3–4): النقود والأزواج والتدقيق',
    subtitle: 'آلة القهوة (50 قرشًا)، لعبة القفز بالحبل (6 طرق)، واكتشاف أخطاء الجداول',
    nodeIds: [5, 6, 7],
  },
  {
    id: 3,
    num: 4,
    cls: 'u2',
    rangeLabel: 'المحطات 9 - 10',
    title: 'تطبيقات حياتية وتذكرة الإتقان',
    subtitle: 'استكشاف جداول جديدة خطوة بخطوة + اختبار مستقل لـ 5 مهارات في خطة أنشئ جدولاً',
    nodeIds: [8, 9],
  },
];

export const L5_NODES_DATA: readonly UnifiedNodeDef[] = [
  {
    id: 0,
    stage: 0,
    kind: 'lesson',
    icon: 'book',
    tag: 'أفهم وأخطط',
    title: 'مسألة مهند: أفهم وأخطط',
    sub: 'تحديد المعطيات والمطلوب وقاعدة الجدول لمسألة 24 كرة زجاجية (ص 24)',
    points: L5_NODE_POINTS[0],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 1,
    stage: 0,
    kind: 'practice',
    icon: 'sparkle',
    tag: 'أنشئ الجدول',
    title: 'مسألة مهند: أنشئ الجدول',
    sub: 'إكمال جدول الكرات الخضراء والحمراء والمجموع خطوة بخطوة حتى 24 (ص 24)',
    points: L5_NODE_POINTS[1],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 2,
    stage: 0,
    kind: 'lesson',
    icon: 'book',
    tag: 'أتحقق',
    title: 'مسألة مهند: أتحقق من الحل',
    sub: 'فحص صحة النتيجة بالضرب 6 × 3 = 18 والجمع 6 + 18 = 24 (ص 24)',
    points: L5_NODE_POINTS[2],
    duration: '2 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 3,
    stage: 1,
    kind: 'practice',
    icon: 'target',
    tag: 'تدريب 1',
    title: 'باقة زهور لمياء (36 زهرة)',
    sub: 'مقابل كل 1 زهرة صفراء توجد 8 حمراء — إيجاد عدد الزهور الحمراء بالجدول (ص 25)',
    points: L5_NODE_POINTS[3],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 4,
    stage: 1,
    kind: 'practice',
    icon: 'target',
    tag: 'تدريب 2',
    title: 'ملابس مازن (القمصان والربطات)',
    sub: '3 قمصان و4 ربطات عنق — حساب جميع طرق التنسيق بجدول منظم (ص 25)',
    points: L5_NODE_POINTS[4],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 5,
    stage: 2,
    kind: 'practice',
    icon: 'target',
    tag: 'تدريب 3',
    title: 'آلة بيع القهوة (50 قرشًا)',
    sub: 'تنظيم قطع فئة 10 قروش وفئة 5 قروش لتكوين مبلغ 50 قرشًا (ص 25)',
    points: L5_NODE_POINTS[5],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 6,
    stage: 2,
    kind: 'practice',
    icon: 'sparkle',
    tag: 'تدريب 4',
    title: 'لعبة القفز بالحبل (6 طرق)',
    sub: 'ريما ولانا وسحر وديمة — حصر أزواج الإمساك والقفز بانتظام ودون تكرار (ص 25)',
    points: L5_NODE_POINTS[6],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 7,
    stage: 2,
    kind: 'practice',
    icon: 'target',
    tag: 'تدقيق الجداول',
    title: 'أكتشف الخطأ وأبرّر الخطة',
    sub: 'فحص أخطاء ملء الجداول وتفسير سبب منع تكرار الأزواج المتماثلة',
    points: L5_NODE_POINTS[7],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 8,
    stage: 3,
    kind: 'practice',
    icon: 'sparkle',
    tag: 'تطبيق حياتي',
    title: 'مصمّم جداول المسائل الحياتية',
    sub: 'بناء جداول لمواقف حياتية جديدة خطوة بخطوة والتحقق من كل حل',
    points: L5_NODE_POINTS[8],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 9,
    stage: 3,
    kind: 'exit_ticket',
    icon: 'trophy',
    tag: 'تقييم الإتقان',
    title: 'تذكرة الإتقان: أنشئ جدولاً',
    sub: 'اختبار مستقل لـ 5 مهارات أساسية في استراتيجية إنشاء جدول دون تلميحات',
    points: L5_NODE_POINTS[9],
    duration: '5 دقائق',
    isGate: true,
    stepCount: 5,
  },
];

export const U2L1_STAGES_DATA: readonly UnifiedStageDef[] = [
  {
    id: 0,
    num: 1,
    cls: 'u1',
    rangeLabel: 'المحطات 1 - 3',
    title: 'المضاعفة والتنصيف بالتجزئة',
    subtitle: 'أستكشف (8 × 36)، وتعريف المضاعفة والتنصيف، ومثال 1 وأتحقق من فهمي (75، 79، 480، 168)',
    nodeIds: [0, 1, 2],
  },
  {
    id: 1,
    num: 2,
    cls: 'u1',
    rangeLabel: 'المحطات 4 - 5',
    title: 'الضرب بالمضاعفة والتنصيف',
    subtitle: 'مثال 2 (35 × 16 و15 × 32) وأتحقق من فهمي (28 × 5 و12 × 15) عبر سلسلة ÷ 2 و× 2',
    nodeIds: [3, 4],
  },
  {
    id: 2,
    num: 3,
    cls: 'u2',
    rangeLabel: 'المحطات 6 - 9',
    title: 'أتدرّب وأحلّ المسائل (1 - 16)',
    subtitle: 'مضاعفة الأعداد (1 - 6)، وتنصيفها (7 - 12)، والضرب بالمضاعفة والتنصيف (13 - 16)',
    nodeIds: [5, 6, 7, 8],
  },
  {
    id: 3,
    num: 4,
    cls: 'u2',
    rangeLabel: 'المحطات 10 - 11',
    title: 'التفكير العليا، أتحدث، وتذكرة الإتقان',
    subtitle: 'بالونات أكتشف المختلف (17)، تبرير القطار (18)، أتحدث، واختبار الإتقان المستقل',
    nodeIds: [9, 10],
  },
];

export const U2L1_NODES_DATA: readonly UnifiedNodeDef[] = [
  {
    id: 0,
    stage: 0,
    kind: 'lesson',
    icon: 'book',
    tag: 'استكشاف وتعلّم',
    title: 'أستكشف وأتعلّم: المضاعفة والتنصيف',
    sub: 'تمهيد بسيط لفهم الضعف والنصف وثبات الناتج، ثم سلسلة أستكشف 8 × 36 خطوة بخطوة (ص 30)',
    points: U2L1_NODE_POINTS[0],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 1,
    stage: 0,
    kind: 'practice',
    icon: 'sparkle',
    tag: 'مثال 1',
    title: 'مثال 1 وأتحقق: ضعف العدد بالتجزئة',
    sub: 'شرح وتطبيق ضعف 57، ثم مثال 1 ضعف 75 (150)، وأتحقق من فهمي 1: ضعف العدد 79 (ص 30 - 31)',
    points: U2L1_NODE_POINTS[1],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 2,
    stage: 0,
    kind: 'practice',
    icon: 'sparkle',
    tag: 'مثال 1',
    title: 'مثال 1 وأتحقق: نصف العدد بالتجزئة',
    sub: 'شرح وتطبيق نصف 94، ثم مثال 1 نصف 480 (240)، وأتحقق من فهمي 2: نصف العدد 168 (ص 30 - 31)',
    points: U2L1_NODE_POINTS[2],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 3,
    stage: 1,
    kind: 'lesson',
    icon: 'book',
    tag: 'مثال 2',
    title: 'مثال 2: سلسلة الضرب الذهني',
    sub: 'سر الضرب في مضاعفات 10، ثم مثال 2 (35 × 16 و15 × 32) كل مثال في شريحة مستقلة (ص 31 - 32)',
    points: U2L1_NODE_POINTS[3],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 4,
    stage: 1,
    kind: 'practice',
    icon: 'target',
    tag: 'أتحقق',
    title: 'أتحقق من فهمي (3 - 4)',
    sub: 'إيجاد ناتج 28 × 5 و12 × 15 ذهنيًا باستعمال المضاعفة والتنصيف (ص 32)',
    points: U2L1_NODE_POINTS[4],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 5,
    stage: 2,
    kind: 'practice',
    icon: 'target',
    tag: 'أتدرّب (1 - 6)',
    title: 'أتدرّب (1 - 6): مضاعفة الأعداد ذهنيًا',
    sub: 'إيجاد ضعف الأعداد 34 و45 و58 ثم 330 و250 و490 باستخدام القيمة المنزلية (ص 32)',
    points: U2L1_NODE_POINTS[5],
    duration: '4 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 6,
    stage: 2,
    kind: 'practice',
    icon: 'target',
    tag: 'أتدرّب (7 - 12)',
    title: 'أتدرّب (7 - 12): تنصيف الأعداد ذهنيًا',
    sub: 'إيجاد نصف الأعداد 90 و36 و44 ثم 270 و550 و390 ذهنيًا (ص 32)',
    points: U2L1_NODE_POINTS[6],
    duration: '4 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 7,
    stage: 2,
    kind: 'practice',
    icon: 'sparkle',
    tag: 'أتدرّب (13 - 14)',
    title: 'أتدرّب (13 - 14): أزواج تصنع المئة',
    sub: 'ضرب 25 × 24 و25 × 16 عبر تحويل 25 إلى 50 ثم 100 بالمضاعفة والتنصيف (ص 33)',
    points: U2L1_NODE_POINTS[7],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 8,
    stage: 2,
    kind: 'practice',
    icon: 'sparkle',
    tag: 'أتدرّب (15 - 16)',
    title: 'أتدرّب (15 - 16): مضاعفات العشرة',
    sub: 'ضرب 28 × 45 و28 × 15 بتنصيف 28 ومضاعفة 45 أو 15 للوصول لمضاعفات 10 (ص 33)',
    points: U2L1_NODE_POINTS[8],
    duration: '3 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 9,
    stage: 3,
    kind: 'practice',
    icon: 'brain',
    tag: 'تفكير عليا',
    title: 'مهارات التفكير العليا وأتحدث (17 - 18)',
    sub: 'بالونات أكتشف المختلف (29 × 29)، وتبرير قطار الركاب (514 راكبًا)، وقاعدة أتحدث (ص 33)',
    points: U2L1_NODE_POINTS[9],
    duration: '4 دقائق',
    isGate: false,
    stepCount: 2,
  },
  {
    id: 10,
    stage: 3,
    kind: 'exit_ticket',
    icon: 'trophy',
    tag: 'تقييم الإتقان',
    title: 'تذكرة الإتقان: الضرب الذهني',
    sub: 'اختبار مستقل لـ 5 مهارات أساسية في المضاعفة والتنصيف دون تلميحات مع تدريب علاجي',
    points: U2L1_NODE_POINTS[10],
    duration: '5 دقائق',
    isGate: true,
    stepCount: 5,
  },
];

export const L1_NODES_DATA: readonly UnifiedNodeDef[] = L1_PATH_NODES.map((n) => ({
  id: n.id,
  stage: L1_STAGES.find((s) => s.nodeIds.includes(n.id))?.id ?? 0,
  kind: n.type,
  icon: n.icon,
  tag: n.tag,
  title: n.title,
  sub: n.sub,
  points: n.type === 'exit_ticket' ? 30 : n.type === 'mission' ? 20 : 15,
  duration: n.type === 'story' ? '2-3 دقائق' : n.type === 'exit_ticket' ? '5 دقائق' : '3 دقائق',
  isGate: n.id === 9 || n.type === 'exit_ticket',
  stepCount:
    n.type === 'story'
      ? n.slides?.length || 1
      : n.type === 'playground'
        ? n.questsRequired || 3
        : n.type === 'exit_ticket'
          ? 5
          : n.missionId !== undefined
            ? L1_MISSION_STEP_COUNTS[n.missionId] || 1
            : 1,
}));

export const L1_STAGES_DATA: readonly UnifiedStageDef[] = L1_STAGES.map((st) => ({
  id: st.id,
  num: st.num,
  cls: st.cls,
  title: st.title,
  subtitle: st.sub,
  rangeLabel: st.rangeLabel,
  nodeIds: st.nodeIds,
}));

export interface NodeProgressSnapshot {
  cur: number;
  tot: number;
  pct: number;
}

export interface LessonMapRuntimeContext {
  key: Grade5LessonKey;
  stages: readonly UnifiedStageDef[];
  nodes: readonly UnifiedNodeDef[];
  doneCount: number;
  totalCount: number;
  frontier: number;
  curStage: UnifiedStageDef;
  allDone: boolean;
  isCompleted: (nodeId: number) => boolean;
  isUnlocked: (nodeId: number) => boolean;
  getStars: (nodeId: number) => number;
  getProgress: (nodeId: number) => NodeProgressSnapshot;
}

function makeSubLessonContext(
  key: Grade5LessonKey,
  subState: SubLessonState | null,
  stages: readonly UnifiedStageDef[],
  nodes: readonly UnifiedNodeDef[],
  lessonUnlocked: boolean,
  testModeEnabled: boolean,
): LessonMapRuntimeContext {
  const completedSet = new Set(subState?.completedNodes ?? []);
  const isCompleted = (id: number) => completedSet.has(id);
  const isUnlocked = (id: number) => {
    if (testModeEnabled) return true;
    if (!lessonUnlocked) return false;
    if (id <= 0) return true;
    return isCompleted(id - 1) || isCompleted(id);
  };

  let frontier = nodes[nodes.length - 1]?.id ?? 0;
  for (const n of nodes) {
    if (!isCompleted(n.id) && isUnlocked(n.id)) {
      frontier = n.id;
      break;
    }
  }
  const doneCount = nodes.filter((n) => isCompleted(n.id)).length;
  const allDone = doneCount >= nodes.length;
  const curStage =
    stages.find((s) => s.nodeIds.includes(frontier)) ?? stages[0];

  const getStars = (id: number) => {
    if (!isCompleted(id)) return 0;
    const raw = subState?.nodeStars?.[String(id)];
    if (typeof raw === 'number' && raw > 0) return Math.min(3, Math.max(1, raw));
    return 3;
  };

  const getProgress = (id: number): NodeProgressSnapshot => {
    const node = nodes[id];
    const tot = Math.max(1, node?.stepCount ?? 1);
    if (isCompleted(id)) return { cur: tot, tot, pct: 100 };
    const rec = subState?.records?.[String(id)];
    const cur = Math.min(tot, rec?.passed?.length ?? 0);
    if (cur > 0) return { cur, tot, pct: Math.min(95, Math.round((cur / tot) * 100)) };
    return { cur: 0, tot, pct: 0 };
  };

  return {
    key,
    stages,
    nodes,
    doneCount,
    totalCount: nodes.length,
    frontier,
    curStage,
    allDone,
    isCompleted,
    isUnlocked,
    getStars,
    getProgress,
  };
}

export function isLesson2UnlockedState(book: BookState, testModeEnabled: boolean): boolean {
  if (testModeEnabled || book.lesson2?.unlocked || book.finished) return true;
  if (book.completed.length >= 12) return true;
  if (book.nodesCompleted.includes(19) || book.nodesCompleted.includes(20) || book.nodesCompleted.length >= 10) {
    return true;
  }
  if (book.exitTicket && (book.exitTicket.status === 'completed' || book.exitTicket.lastScore > 0)) {
    return true;
  }
  return L1_NODES_DATA.filter((n) => isL1NodeCompleted(book, n.id)).length >= 10;
}

export function isLesson3UnlockedState(book: BookState, testModeEnabled: boolean): boolean {
  if (testModeEnabled || book.lesson3?.unlocked !== false) return true;
  return (book.lesson2?.completedNodes?.length ?? 0) >= L2_NODES_DATA.length;
}

export function isLesson4UnlockedState(book: BookState, testModeEnabled: boolean): boolean {
  if (testModeEnabled || book.lesson4?.unlocked !== false) return true;
  return Boolean(book.lesson3?.completedNodes?.includes(15));
}

export function isLesson5UnlockedState(book: BookState, testModeEnabled: boolean): boolean {
  if (testModeEnabled || book.lesson5?.unlocked !== false) return true;
  return Boolean(book.lesson4?.completedNodes?.includes(13));
}

export function isUnit1ExamUnlockedState(book: BookState, testModeEnabled: boolean): boolean {
  if (testModeEnabled) return true;
  const l1Done = L1_NODES_DATA.filter((n) => isL1NodeCompleted(book, n.id)).length >= L1_NODES_DATA.length;
  const l2Done = (book.lesson2?.completedNodes?.length ?? 0) >= L2_NODES_DATA.length;
  const l3Done = (book.lesson3?.completedNodes?.length ?? 0) >= L3_NODES_DATA.length;
  const l4Done = (book.lesson4?.completedNodes?.length ?? 0) >= L4_NODES_DATA.length;
  const l5Done = (book.lesson5?.completedNodes?.length ?? 0) >= L5_NODES_DATA.length;
  return l1Done && l2Done && l3Done && l4Done && l5Done;
}

export function isUnit2UnlockedState(book: BookState, testModeEnabled: boolean): boolean {
  if (testModeEnabled) return true;
  return Boolean(book.unit1Exam?.formal?.passed);
}

export function getUnifiedLessonTheme(key: string): LessonTheme & { unitNum?: number; isExam?: boolean } {
  if (key === 'unit1_exam') {
    return {
      key: 'lesson1',
      num: 6,
      isExam: true,
      shortLabel: 'اختبار الوحدة',
      title: 'اختبار نهاية الوحدة الأولى',
      pages: '26 – 27',
      bannerBg: '#9a6814',
      bannerShadow: '#6b460a',
      bannerBorder: '#7d530e',
      tintBg: '#fbf3e1',
      accentText: '#6b460a',
      labLabel: 'بوابة الاختبار',
    };
  }
  if (key === 'u2_lesson1') {
    return {
      key: 'lesson1',
      num: 1,
      unitNum: 2,
      shortLabel: 'الضرب الذهني',
      title: 'الضرب الذهني (المضاعفة والتنصيف)',
      pages: '30 – 33',
      bannerBg: '#3b6b18',
      bannerShadow: '#1f3c0a',
      bannerBorder: '#2d5311',
      tintBg: '#eef6e6',
      accentText: '#25450d',
      labLabel: 'مختبر الضرب الذهني',
    };
  }
  return getLessonTheme(key);
}

export function getLessonMapContext(
  key: Grade5LessonKey,
  book: BookState,
  testModeEnabled: boolean,
): LessonMapRuntimeContext {
  if (key === 'lesson2') {
    return makeSubLessonContext(
      'lesson2',
      book.lesson2,
      L2_STAGES_DATA,
      L2_NODES_DATA,
      isLesson2UnlockedState(book, testModeEnabled),
      testModeEnabled,
    );
  }
  if (key === 'lesson3') {
    return makeSubLessonContext(
      'lesson3',
      book.lesson3,
      L3_STAGES_DATA,
      L3_NODES_DATA,
      isLesson3UnlockedState(book, testModeEnabled),
      testModeEnabled,
    );
  }
  if (key === 'lesson4') {
    return makeSubLessonContext(
      'lesson4',
      book.lesson4,
      L4_STAGES_DATA,
      L4_NODES_DATA,
      isLesson4UnlockedState(book, testModeEnabled),
      testModeEnabled,
    );
  }
  if (key === 'lesson5') {
    return makeSubLessonContext(
      'lesson5',
      book.lesson5,
      L5_STAGES_DATA,
      L5_NODES_DATA,
      isLesson5UnlockedState(book, testModeEnabled),
      testModeEnabled,
    );
  }
  if (key === 'u2_lesson1') {
    return makeSubLessonContext(
      'u2_lesson1',
      book.u2Lesson1,
      U2L1_STAGES_DATA,
      U2L1_NODES_DATA,
      isUnit2UnlockedState(book, testModeEnabled),
      testModeEnabled,
    );
  }

  // Lesson 1
  const isCompleted = (id: number) => isL1NodeCompleted(book, id);
  const isUnlocked = (id: number) => isL1NodeUnlocked(book, id, testModeEnabled);
  let frontier = L1_NODES_DATA[L1_NODES_DATA.length - 1].id;
  for (const n of L1_NODES_DATA) {
    if (!isCompleted(n.id)) {
      frontier = n.id;
      break;
    }
  }
  const doneCount = L1_NODES_DATA.filter((n) => isCompleted(n.id)).length;
  const allDone = doneCount >= L1_NODES_DATA.length;
  const curStage = L1_STAGES_DATA.find((s) => s.nodeIds.includes(frontier)) ?? L1_STAGES_DATA[0];

  const getStars = (id: number) => {
    if (!isCompleted(id)) return 0;
    const raw = book.nodeStars?.[String(id)];
    if (typeof raw === 'number' && raw > 0) return Math.min(3, Math.max(1, raw));
    return 3;
  };

  const getProgress = (id: number): NodeProgressSnapshot => {
    const node = L1_PATH_NODES[id];
    if (!node) return { cur: 0, tot: 1, pct: 0 };
    if (isCompleted(id)) return { cur: 1, tot: 1, pct: 100 };

    if (id === 0 && !book.onboarding?.reviewSlidesMode) {
      const ob = book.onboarding;
      const ph = ob?.station1Phase || 'warmup_q1';
      const mapPh: Record<string, number> = {
        warmup_q1: 1,
        warmup_q2: 2,
        adaptive_branch: 3,
        review: 3,
        bridge: 4 + (ob?.bridgeLevel || 0),
        gradual_millions: 7 + (ob?.gradualStep || 0),
      };
      const cur = mapPh[ph] ?? 1;
      return { cur, tot: 10, pct: Math.min(100, Math.round((cur / 10) * 100)) };
    }

    let cur = 0;
    let tot = 1;
    if (node.type === 'story') {
      tot = node.slides?.length || 1;
      cur = node.slides
        ? node.slides.filter((slideIdx) => book.viewedSlides[node.unit]?.includes(slideIdx)).length
        : 0;
    } else if (node.type === 'playground') {
      tot = 3;
      cur = Math.min(3, book.questsDone.length);
    } else if (node.type === 'exit_ticket') {
      tot = 5;
      cur = book.exitTicket?.status === 'completed' && book.exitTicket?.lastScore === 100 ? 5 : 0;
    } else if (node.type === 'mission' && node.missionId !== undefined) {
      tot = L1_MISSION_STEP_COUNTS[node.missionId] || 1;
      cur = book.records[node.missionId]?.passed?.length ?? 0;
    }
    return { cur, tot, pct: Math.min(100, Math.round((cur / Math.max(1, tot)) * 100)) };
  };

  return {
    key: 'lesson1',
    stages: L1_STAGES_DATA,
    nodes: L1_NODES_DATA,
    doneCount,
    totalCount: L1_NODES_DATA.length,
    frontier,
    curStage,
    allDone,
    isCompleted,
    isUnlocked,
    getStars,
    getProgress,
  };
}
