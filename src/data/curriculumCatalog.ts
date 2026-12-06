/**
 * Curriculum catalog data, milestone badges, overview metrics (via `lib/curriculum-progress.ts`),
 * Arabic catalog search normalization, and smart resume calculation.
 */
import { computeCurriculumProgress, type CurriculumProgressMetrics } from '../../lib/curriculum-progress';
import { GRADE1_LESSONS } from './grade1Registry';
import {
  L1_NODES_DATA,
  L2_NODES_DATA,
  L3_NODES_DATA,
  L4_NODES_DATA,
  L5_NODES_DATA,
  U2L1_NODES_DATA,
  getLessonMapContext,
  isLesson2UnlockedState,
  isLesson3UnlockedState,
  isLesson4UnlockedState,
  isLesson5UnlockedState,
  isUnit1ExamUnlockedState,
  isUnit2UnlockedState,
} from './lessonMapsData';
import type { BookState } from '../stores/persistence';
import type { Grade5LessonKey } from '../types/book';

export interface MilestoneBadgeDef {
  id: string;
  nodeId: number;
  stationNumber: number;
  title: string;
  tag: string;
  desc: string;
  detail: string;
  icon: string;
}

export const MILESTONE_BADGES: readonly MilestoneBadgeDef[] = [
  {
    id: 'million-reader',
    nodeId: 4,
    stationNumber: 5,
    title: 'وسام قارئ الملايين',
    tag: 'المحطة 5',
    desc: 'أتقنت قراءة المنازل الكبرى ودورة الملايين وأثبت جدارتك الحسابية!',
    detail: 'يُمنح عند إنهاء المحطة 5 (إتقان قراءة المنازل ودورة الملايين)',
    icon: 'million-reader',
  },
  {
    id: 'zero-hunter',
    nodeId: 9,
    stationNumber: 10,
    title: 'وسام صياد الأصفار',
    tag: 'المحطة 10 · بوابة الفصل',
    desc: 'أتقنت القيمة المنزلية وتحويل المنازل إلى أصفار واجتزت بوابة الفصل الأول!',
    detail: 'يُمنح عند إنهاء المحطة 10 (إتقان القيمة المنزلية وتحويل المنازل إلى أصفار واجتياز بوابة الفصل)',
    icon: 'zero-hunter',
  },
  {
    id: 'formula-architect',
    nodeId: 14,
    stationNumber: 15,
    title: 'وسام مهندس الصيغ',
    tag: 'المحطة 15',
    desc: 'أتقنت التحويل السلس بين الصيغ القياسية واللفظية والتحليلية كمهندس بارع!',
    detail: 'يُمنح عند إنهاء المحطة 15 (إتقان التحويل بين الصيغ القياسية واللفظية والتحليلية)',
    icon: 'formula-architect',
  },
  {
    id: 'million-legend',
    nodeId: 19,
    stationNumber: 20,
    title: 'وسام أسطورة الملايين',
    tag: 'الختام والشهادة',
    desc: 'أكملت جميع مهام الكتاب الـ 12 وحققت مرتبة الشرف والأسطورة!',
    detail: 'يُمنح عند إتمام جميع مهام الكتاب بنجاح',
    icon: 'crown',
  },
];

export interface CurriculumMetadataItem {
  id: string;
  kicker: string;
  kickerCls?: string;
  title: string;
  sub: string;
  desc: string;
  duration: string;
  points: string;
  kind: string;
  badgeType?: 'project' | 'lesson' | 'locked' | 'exam';
  badgeNum?: number;
  isAvailable?: boolean;
  isUpcoming?: boolean;
  unlockReq?: string;
}

export const GRADE1_UNITS_META: readonly CurriculumMetadataItem[] = [
  {
    id: 'g1_u0',
    kicker: 'الوحدة التمهيدية · ص 7 - 24',
    title: 'الوحدة التمهيدية: الأعداد حتى 10',
    sub: 'الموقع والاتجاه، والأعداد من 0 حتى 10، والعدّ الترتيبي، وقطار الأعداد.',
    desc: 'تُمهّد هذه الوحدة لمفاهيم الموقع والاتجاه (فوق، تحت، أمام، خلف، يمين، يسار) والأعداد حتى 10 عبر أنشطة بصرية وصوتية مخصّصة لطفل الصف الأول الأساسي.',
    duration: '5 دروس تفاعلية متاحة الآن',
    points: '73 شاشة تفاعلية',
    kind: 'وحدة تفاعلية · الصف الأول الأساسي',
    isAvailable: true,
  },
  {
    id: 'g1_u1',
    kicker: 'الوحدة 1 · ص 27 - 44',
    title: 'الوحدة 1: الأعداد ضمن منزلتين',
    sub: 'العشرات، الآحاد والعشرات، تمثيل الأعداد، القيمة المنزلية، والأعداد الزوجية والفردية.',
    desc: 'تتناول الوحدة الأولى بناء فهم العشرات والآحاد والقيمة المنزلية للأعداد ضمن منزلتين، وقراءتها وكتابتها، ولوحة الأعداد.',
    duration: '7 دروس + مشروع واختبار',
    points: 'قريباً',
    kind: 'الوحدة 1 · الصف الأول الأساسي',
    isUpcoming: true,
    unlockReq: 'هذه الوحدة قيد الإعداد وستُضاف قريباً ضمن كتاب الصف الأول الأساسي.',
  },
  {
    id: 'g1_u2',
    kicker: 'الوحدة 2 · ص 47 - 62',
    title: 'الوحدة 2: مقارنة الأعداد وترتيبها',
    sub: 'العدّ تصاعدياً وتنازلياً، العدّ القفزي، العدد السابق والتالي، والمقارنة والترتيب والتقدير.',
    desc: 'يتدرّب الطفل في هذه الوحدة على العدّ القفزي وتحديد العدد السابق والتالي ومقارنة الأعداد وترتيبها وتقديرها.',
    duration: '6 دروس + مشروع واختبار',
    points: 'قريباً',
    kind: 'الوحدة 2 · الصف الأول الأساسي',
    isUpcoming: true,
    unlockReq: 'هذه الوحدة قيد الإعداد وستُضاف قريباً ضمن كتاب الصف الأول الأساسي.',
  },
  {
    id: 'g1_u3',
    kicker: 'الوحدة 3 · ص 65 - 82',
    title: 'الوحدة 3: الجمع',
    sub: 'الجمع باستعمال خط الأعداد، الضعف، مكوّنات العدد 10، الإكمال إلى العشرة، وخصائص الجمع.',
    desc: 'يتعلّم الطالب استراتيجيات الجمع الذهني والعملي باستعمال خط الأعداد والضعف ومكوّنات العدد 10 وجمع ثلاثة أعداد.',
    duration: '7 دروس + مشروع واختبار',
    points: 'قريباً',
    kind: 'الوحدة 3 · الصف الأول الأساسي',
    isUpcoming: true,
    unlockReq: 'هذه الوحدة قيد الإعداد وستُضاف قريباً ضمن كتاب الصف الأول الأساسي.',
  },
  {
    id: 'g1_u4',
    kicker: 'الوحدة 4 · ص 85 - 98',
    title: 'الوحدة 4: الطرح',
    sub: 'الطرح باستعمال خط الأعداد، الضعف، إيجاد عشرة، الحقائق المترابطة، والعدد المفقود.',
    desc: 'يستكشف الطفل مفاهيم الطرح والحقائق المترابطة وإيجاد العدد المفقود بخطوات محسوسة وتدريجية.',
    duration: '5 دروس + مشروع واختبار',
    points: 'قريباً',
    kind: 'الوحدة 4 · الصف الأول الأساسي',
    isUpcoming: true,
    unlockReq: 'هذه الوحدة قيد الإعداد وستُضاف قريباً ضمن كتاب الصف الأول الأساسي.',
  },
  {
    id: 'g1_u5',
    kicker: 'الوحدة 5 · ص 101 - 112',
    title: 'الوحدة 5: معالجة البيانات',
    sub: 'التصنيف وفق خاصية واحدة أو أكثر، جداول البيانات، وتمثيل البيانات بالصور وتفسيرها.',
    desc: 'يتعلّم الطالب تصنيف الأشياء وتنظيمها في جداول وتمثيلها بالصور وتفسيرها بسهولة.',
    duration: '5 دروس + مشروع ونشاط',
    points: 'قريباً',
    kind: 'الوحدة 5 · الصف الأول الأساسي',
    isUpcoming: true,
    unlockReq: 'هذه الوحدة قيد الإعداد وستُضاف قريباً ضمن كتاب الصف الأول الأساسي.',
  },
];

export const GRADE1_U0_CURRICULUM_ITEMS: readonly CurriculumMetadataItem[] = [
  {
    id: 'g1_u0_project',
    kicker: 'مشروع الوحدة · ص 7',
    title: 'مشروع الوحدة: أخطبوط الأعداد',
    sub: 'نشاط تمهيدي ممتع لعدّ الأذرع وتمثيل الأعداد حتى 10.',
    desc: 'مشروع تطبيقي يربط العدّ حتى 10 بتركيب أذرع أخطبوط الأعداد بأسلوب مرح.',
    duration: 'نشاط تطبيقي',
    points: 'قريباً',
    kind: 'مشروع الوحدة التمهيدية',
    badgeType: 'project',
    isUpcoming: true,
    unlockReq: 'مشروع الوحدة التمهيدية قيد الإعداد، ويمكنك البدء الآن بالدرس 1: الموقع والاتجاه.',
  },
  {
    id: 'g1_u0_l1',
    kicker: 'الدرس 1 · ص 8 - 9',
    title: 'الدرس 1: الموقع والاتجاه',
    sub: 'تعرّف المفاهيم المكانية والاتجاهات: فوق، تحت، أمام، خلف، يمين، يسار عبر 16 شريحة صوتية تفاعلية.',
    desc: 'يستكشف طفل الصف الأول المفاهيم المكانية والاتجاهات بالصوت العربي الواضح واللمس والسحب، ويساعد القرد في الوصول إلى الزهرة، مع فقرة أتحدّث والنشاط المنزلي.',
    duration: '16 شريحة تفاعلية',
    points: '16 شريحة',
    kind: 'درس تفاعلي كامل (متاح الآن)',
    badgeType: 'lesson',
    badgeNum: 1,
    isAvailable: true,
  },
  {
    id: 'g1_u0_l2',
    kicker: 'الدرس 2 · ص 10 - 11',
    title: 'الدرس 2: الأعداد: 1، 2، 3',
    sub: 'عدّ الفراشات، عقد الأصداف، قراءة الأعداد مع النملة، كتابة 1 و2 و3، جدول الحس العددي، ونشاط الملاعق عبر 15 شاشة تفاعلية.',
    desc: 'تجربة تعليمية تفاعلية كاملة لقراءة وكتابة وتمثيل الأعداد 1 و2 و3 بخطوات واضحة وصوت عربي ومطابقة 1:1 وتتبع موجّه.',
    duration: '15 شاشة تفاعلية',
    points: '15 شاشة',
    kind: 'درس تفاعلي كامل (متاح الآن)',
    badgeType: 'lesson',
    badgeNum: 2,
    isAvailable: true,
  },
  {
    id: 'g1_u0_l3',
    kicker: 'الدرس 3 · ص 12 - 13',
    title: 'الدرس 3: العددان: 4، 5',
    sub: 'حديقة الأزهار، مرآب السيارات، الدببة، قراءة الأعداد مع النملة، صندوق الفواكه والكتابة، أوراق التفاح، ونشاط المجموعتين عبر 11 شاشة تفاعلية.',
    desc: 'تجربة تعليمية تفاعلية كاملة لقراءة وكتابة وتمثيل العددين 4 و5 بالعد التفاعلي والفيزياء والكتابة الموجّهة.',
    duration: '11 شاشة تفاعلية',
    points: '11 شاشة',
    kind: 'درس تفاعلي كامل (متاح الآن)',
    badgeType: 'lesson',
    badgeNum: 3,
    isAvailable: true,
  },
  {
    id: 'g1_u0_l4',
    kicker: 'الدرس 4 · ص 14 - 15',
    title: 'الدرس 4: العدد صفر',
    sub: 'فهم معنى العدد صفر عندما لا توجد عناصر في المجموعة، كتابة 0، وتطبيقات من الحياة اليومية.',
    desc: 'درس تفاعلي كامل يوضّح مفهوم الصفر من خلال مشاهد مألوفة للطفل عبر 13 شاشة تفاعلية.',
    duration: '13 شاشة تفاعلية',
    points: '13 شاشة',
    kind: 'درس تفاعلي كامل (متاح الآن)',
    badgeType: 'lesson',
    badgeNum: 4,
    isAvailable: true,
  },
  {
    id: 'g1_u0_l5',
    kicker: 'الدرس 5 · ص 16 - 17',
    title: 'الدرس 5: الأعداد: 6، 7، 8',
    sub: 'عدّ السيارات والفواكه، قراءة الأعداد 6 و7 و8 مع النملة، وكتابتها وتطبيقات الإتقان عبر 18 شاشة.',
    desc: 'درس تفاعلي متدرج للعدّ والتمييز والكتابة للأعداد 6 و7 و8.',
    duration: '18 شاشة تفاعلية',
    points: '18 شاشة',
    kind: 'درس تفاعلي كامل (متاح الآن)',
    badgeType: 'lesson',
    badgeNum: 5,
    isAvailable: true,
  },
  {
    id: 'g1_u0_l6',
    kicker: 'الدرس 6 · ص 18',
    title: 'الدرس 6: العددان: 9، 10',
    sub: 'استكمال العدّ حتى 10 وتمثيل العددين 9 و10.',
    desc: 'درس تفاعلي لإتقان العدّ والتمثيل للعددين 9 و10.',
    duration: 'درس تفاعلي',
    points: 'قريباً',
    kind: 'الوحدة التمهيدية · الصف الأول',
    badgeType: 'locked',
    badgeNum: 6,
    isUpcoming: true,
    unlockReq: 'هذا الدرس قيد الإعداد وسيُضاف قريباً. يمكنك استكمال الدروس 1 إلى 5 الآن.',
  },
  {
    id: 'g1_u0_l7',
    kicker: 'الدرس 7 · ص 20',
    title: 'الدرس 7: العدّ الترتيبي',
    sub: 'تحديد مواقع الأشياء بالأعداد الترتيبية من الأول حتى العاشر.',
    desc: 'درس تفاعلي لتعرّف الترتيب المكاني والأعداد الترتيبية.',
    duration: 'درس تفاعلي',
    points: 'قريباً',
    kind: 'الوحدة التمهيدية · الصف الأول',
    badgeType: 'locked',
    badgeNum: 7,
    isUpcoming: true,
    unlockReq: 'هذا الدرس قيد الإعداد وسيُضاف قريباً.',
  },
  {
    id: 'g1_u0_play',
    kicker: 'لنلعب معاً · ص 22',
    title: 'لنلعب معاً: قطار الأعداد',
    sub: 'لعبة تفاعلية لمراجعة الأعداد حتى 10 بالترتيب.',
    desc: 'نشاط لعب جماعي لمراجعة مفاهيم الوحدة التمهيدية.',
    duration: 'لعبة مراجعة',
    points: 'قريباً',
    kind: 'نشاط مراجعة · الصف الأول',
    badgeType: 'locked',
    badgeNum: 8,
    isUpcoming: true,
    unlockReq: 'نشاط قطار الأعداد قيد الإعداد وسيُضاف قريباً.',
  },
  {
    id: 'g1_u0_exam',
    kicker: 'تقويم ختامي · ص 24',
    title: 'اختبار نهاية الوحدة',
    sub: 'مراجعة شاملة لمهارات الوحدة التمهيدية (الأعداد حتى 10).',
    desc: 'اختبار مبسّط بالصوت والصور لقياس إتقان مهارات الوحدة التمهيدية.',
    duration: 'اختبار الوحدة',
    points: 'قريباً',
    kind: 'اختبار نهاية الوحدة · الصف الأول',
    badgeType: 'exam',
    badgeNum: 9,
    isUpcoming: true,
    unlockReq: 'اختبار نهاية الوحدة التمهيدية قيد الإعداد وسيُضاف قريباً.',
  },
];

export const UNIT1_CURRICULUM_ITEMS: readonly CurriculumMetadataItem[] = [
  {
    id: 'project',
    kicker: 'مشروع الوحدة',
    kickerCls: 'project',
    title: 'مشروع الوحدة: الرياضيات والاجتماعيات',
    sub: 'استقصاء أعداد السكان والمسافات الجغرافية في الأردن وتمثيلها بالصيغ الثلاث',
    desc: 'يربط هذا المشروع بين الرياضيات والدراسات الاجتماعية؛ حيث تجمع بيانات حقيقية عن عدد سكان محافظات المملكة الأردنية الهاشمية والمسافات بينها، ثم ترتّبها وتكتبها بالصيغ القياسية واللفظية والتحليلية.',
    duration: '10 دقائق',
    points: '25 نقطة',
    kind: 'مشروع تطبيقي (الرياضيات والاجتماعيات)',
  },
  {
    id: 'lesson1',
    kicker: 'الدرس 1',
    title: 'الدرس 1: القيمة المنزلية ضمن الملايين',
    sub: 'تحديد القيمة المنزلية لكل رقم وقراءة الأعداد ضمن الملايين وكتابتها بالصيغ الثلاث',
    desc: 'أحدّد القيمة المنزلية لكل رقم في عدد ضمن الملايين، وأقرأ الأعداد وأكتبها بالصيغ القياسية واللفظية والتحليلية من خلال 21 محطة تفاعلية متدرجة.',
    duration: '21 محطة',
    points: '350 نقطة',
    kind: 'درس تفاعلي كامل (متاح الآن)',
  },
  {
    id: 'lesson2',
    kicker: 'الدرس 2',
    title: 'الدرس 2: مقارنة الأعداد وترتيبها',
    sub: 'المقارنة باستعمال لوحة المنازل وخط الأعداد والترتيب تصاعديًا وتنازليًا',
    desc: 'في هذا الدرس ستقارن بين الأعداد ضمن الملايين باستعمال الرموز (> ، < ، =)، وترتّبها تصاعديًا وتنازليًا بالاعتماد على القيمة المنزلية التي أتقنتها في الدرس الأول.',
    duration: '15 محطة',
    points: '250 نقطة',
    kind: 'درس تفاعلي في الوحدة الأولى',
    unlockReq: 'لفتح «الدرس 2: مقارنة الأعداد وترتيبها»، أكمل أولاً جميع محطات «الدرس 1: القيمة المنزلية ضمن الملايين» العشرين.',
  },
  {
    id: 'lesson3',
    kicker: 'الدرس 3',
    title: 'الدرس 3: جمع الأعداد الكلية وطرحها',
    sub: 'تقدير نواتج الجمع والطرح وإيجاد الناتج الدقيق ضمن الملايين مع إعادة التجميع',
    desc: 'في هذا الدرس ستتعلّم جمع الأعداد الكبيرة وطرحها عموديًا وأفقيًا ضمن الملايين، والتحقق من معقولية الإجابة بالتقدير.',
    duration: '16 محطة',
    points: '260 نقطة',
    kind: 'درس تفاعلي في الوحدة الأولى',
    unlockReq: 'لفتح «الدرس 3: جمع الأعداد الكلية وطرحها»، أكمل أولاً «الدرس 1» و«الدرس 2: مقارنة الأعداد وترتيبها».',
  },
  {
    id: 'lesson4',
    kicker: 'الدرس 4',
    title: 'الدرس 4: الأعداد السالبة',
    sub: 'تعرّف الأعداد السالبة وتمثيلها على خط الأعداد في درجات الحرارة والارتفاعات',
    desc: 'في هذا الدرس ستستكشف الأعداد الأقل من الصفر (الأعداد السالبة)، وتمثّلها على خط الأعداد، وتفسّر معنى الصفر في المواقف الحياتية كدرجات الحرارة ومستوى سطح البحر.',
    duration: '14 محطة',
    points: '220 نقطة',
    kind: 'درس تفاعلي في الوحدة الأولى',
    unlockReq: 'لفتح «الدرس 4: الأعداد السالبة»، أكمل الدروس الثلاثة الأولى من الوحدة الأولى بالترتيب.',
  },
  {
    id: 'lesson5',
    kicker: 'الدرس 5',
    kickerCls: 'strategy',
    title: 'الدرس 5: خطة حل المسألة: أنشئ جدولاً',
    sub: 'تنظيم المعطيات في جدول منظم لحل المسائل الحياتية متعددة الخطوات',
    desc: 'في هذا الدرس ستتعلّم استراتيجية «إنشاء جدول» لتنظيم البيانات ومقارنتها والوصول إلى الحل الصحيح بخطوات واضحة.',
    duration: '10 محطات',
    points: '180 نقطة',
    kind: 'خطة حل المسألة',
    unlockReq: 'لفتح «الدرس 5: خطة حل المسألة: أنشئ جدولاً»، أكمل دروس الوحدة الأولى الأربعة السابقة.',
  },
  {
    id: 'unit1_exam',
    kicker: 'تقويم ختامي',
    kickerCls: 'exam',
    title: 'اختبار نهاية الوحدة',
    sub: 'اختبار شامل تفاعلي (21 سؤالاً) لقياس إتقان مهارات الوحدة الأولى: الأعداد جمعها وطرحها',
    desc: 'يقيّم هذا الاختبار الشامل إتقانك لجميع مهارات الوحدة الأولى (ص 26–27) عبر 3 أقسام تدريبية تفاعلية واختبار شامل متواصل مع تقرير تشخيصي وشهادة الوحدة.',
    duration: '21 سؤالاً',
    points: '400 نقطة + شهادة الوحدة',
    kind: 'اختبار نهاية الوحدة الأولى',
    unlockReq: 'يفتح «اختبار نهاية الوحدة» بعد إتمام الدروس الخمسة في الوحدة الأولى (أو بتفعيل وضع الاختبار للمعلّم).',
  },
];

export const UNIT2_CURRICULUM_ITEMS: readonly CurriculumMetadataItem[] = [
  {
    id: 'u2_project',
    kicker: 'مشروع الوحدة 2',
    kickerCls: 'project',
    title: 'مشروع الوحدة: أبحث وأكتشف (الخطوط والشبكية)',
    sub: 'غلاف الوحدة 2 وطريقتان جديدتان للضرب: الضرب بالخطوط (23 × 13) والطريقة الشبكية (349 × 63)',
    desc: 'تعرّف أهمية الضرب والقسمة في الحياة اليومية (ص 28)، واستكشف تفاعليًا طريقتي «الضرب بالخطوط» و«الطريقة الشبكية» خطوة بخطوة (ص 29).',
    duration: 'تجربتان تفاعليتان',
    points: '25 نقطة',
    kind: 'مشروع الوحدة الثانية التفاعلي (ص 28 - 29)',
    unlockReq: 'يفتح مشروع الوحدة الثانية بعد اجتياز اختبار نهاية الوحدة الأولى (أو بتفعيل وضع الاختبار).',
  },
  {
    id: 'u2_lesson1',
    kicker: 'الدرس 1',
    title: 'الدرس 1: الضرب الذهني',
    sub: 'إيجاد ناتج ضرب أعداد كلية ذهنيًا باستعمال المضاعفة والتنصيف والتجزئة (ص 30 - 33)',
    desc: 'أتعلّم مضاعفة الأعداد وتنصيفها بالتجزئة، ثم استعمال استراتيجية المضاعفة والتنصيف المتتالي لإيجاد ناتج الضرب ذهنيًا عبر 11 محطة تفاعلية ومختبر مستقل.',
    duration: '11 محطة',
    points: '220 نقطة',
    kind: 'درس تفاعلي كامل في الوحدة الثانية',
    unlockReq: 'لفتح «الوحدة 2 · الدرس 1: الضرب الذهني»، اجتز أولاً «اختبار نهاية الوحدة الأولى» (أو فعّل وضع الاختبار للمعلّم).',
  },
  {
    id: 'u2_lesson2_soon',
    isUpcoming: true,
    kicker: 'الدرس 2 · قريبًا',
    title: 'الدرس 2: تقدير نواتج الضرب',
    sub: 'تقريب الأعداد إلى أعلى منزلة لتقدير نواتج الضرب والتحقق من معقولية الإجابة',
    desc: 'درس قادم ضمن الوحدة الثانية (الضرب والقسمة).',
    duration: 'قريباً',
    points: 'قريباً',
    kind: 'درس قادم في الوحدة الثانية',
    unlockReq: 'هذا الدرس قيد الإعداد وسيُضاف قريباً ضمن مسار الوحدة الثانية.',
  },
  {
    id: 'u2_lesson3_soon',
    isUpcoming: true,
    kicker: 'الدرس 3 · قريبًا',
    title: 'الدرس 3: الضرب في عدد من منزلة واحدة',
    sub: 'ضرب عدد من 4 منازل على الأكثر في عدد من منزلة واحدة باستخدام نماذج المساحة والخوارزمية',
    desc: 'درس قادم ضمن الوحدة الثانية (الضرب والقسمة).',
    duration: 'قريباً',
    points: 'قريباً',
    kind: 'درس قادم في الوحدة الثانية',
    unlockReq: 'هذا الدرس قيد الإعداد وسيُضاف قريباً ضمن مسار الوحدة الثانية.',
  },
  {
    id: 'u2_lesson4_soon',
    isUpcoming: true,
    kicker: 'الدرس 4 · قريبًا',
    title: 'الدرس 4: الضرب في عدد من منزلتين',
    sub: 'ضرب عدد من 3 منازل على الأكثر في عدد من منزلتين مع التحقق بالتقدير',
    desc: 'درس قادم ضمن الوحدة الثانية (الضرب والقسمة).',
    duration: 'قريباً',
    points: 'قريباً',
    kind: 'درس قادم في الوحدة الثانية',
    unlockReq: 'هذا الدرس قيد الإعداد وسيُضاف قريباً ضمن مسار الوحدة الثانية.',
  },
];

export interface UpcomingSectionDef {
  id: string;
  secNum: number;
  title: string;
  sub: string;
  desc: string;
  unlockReq: string;
}

export const UPCOMING_SECTIONS: readonly UpcomingSectionDef[] = [
  {
    id: 'sec3',
    secNum: 3,
    title: 'القسم 3 · الوحدة 3: خصائص الأعداد',
    sub: 'قابلية القسمة، العوامل والمضاعفات، الأعداد الأولية وغير الأولية، والتحليل إلى العوامل',
    desc: 'يتناول القسم الثالث (الوحدة الثالثة من الكتاب) خصائص الأعداد وقابلية القسمة على 2 و3 و5 و10، والعوامل والمضاعفات، واختبار نهاية الوحدة الثالثة.',
    unlockReq: 'يفتح «القسم 3 (الوحدة 3: خصائص الأعداد)» بعد إتمام القسم الثاني.',
  },
];

export interface Grade1OverviewData {
  done: number;
  total: number;
  pct: number;
  started: boolean;
  lastActiveLesson: string;
  lastSlideIndices: Record<string, number>;
  lessons: Record<string, CurriculumProgressMetrics>;
}

export interface CurriculumOverviewData {
  project: CurriculumProgressMetrics;
  lesson1: CurriculumProgressMetrics;
  lesson2: CurriculumProgressMetrics;
  lesson3: CurriculumProgressMetrics;
  lesson4: CurriculumProgressMetrics;
  lesson5: CurriculumProgressMetrics;
  unit1_exam: CurriculumProgressMetrics;
  unit1: CurriculumProgressMetrics;
  u2_project: CurriculumProgressMetrics;
  u2_lesson1: CurriculumProgressMetrics;
  unit2: CurriculumProgressMetrics;
  grade5: CurriculumProgressMetrics;
  g1: Grade1OverviewData;
}

export function getGrade1Overview(book: BookState): Grade1OverviewData {
  const lessons: Record<string, CurriculumProgressMetrics> = {};
  const lastSlideIndices: Record<string, number> = {};
  let done = 0;
  let total = 0;
  let started = false;
  const startedKeys: string[] = [];

  for (const entry of GRADE1_LESSONS) {
    const store = book.grade1[entry.storeKey];
    const itemTotal = entry.defaultTotalSlides;
    const itemDone = Math.min(itemTotal, store?.completedSlides?.length ?? 0);
    const lastIdx = Math.max(0, Math.min(itemTotal - 1, Number(store?.lastSlideIndex) || 0));
    const itemStarted = Boolean(store?.started || itemDone > 0 || lastIdx > 0);
    lessons[entry.storeKey] = computeCurriculumProgress({
      doneCount: itemDone,
      totalCount: itemTotal,
      unlocked: true,
      hasPartialInteraction: itemStarted,
    });
    lastSlideIndices[entry.storeKey] = lastIdx;
    done += itemDone;
    total += itemTotal;
    if (itemStarted) {
      started = true;
      startedKeys.push(entry.storeKey);
    }
  }

  const storedLast = book.grade1.lastActiveLesson;
  const lastActive =
    typeof storedLast === 'string' && startedKeys.includes(storedLast)
      ? storedLast
      : startedKeys[0] ?? 'u0Lesson1';

  const summary = computeCurriculumProgress({
    doneCount: done,
    totalCount: total,
    unlocked: true,
    hasPartialInteraction: started,
  });

  return {
    done,
    total,
    pct: summary.pct,
    started,
    lastActiveLesson: lastActive,
    lastSlideIndices,
    lessons,
  };
}

export function getUnit1ExamMasteredCount(book: BookState): number {
  const ex = book.unit1Exam;
  if (!ex) return 0;
  const masteredIds = new Set<number>();
  for (const sid of [0, 1, 2] as const) {
    for (const qid of ex.sections[sid]?.passed ?? []) {
      masteredIds.add(qid);
    }
  }
  if (ex.formal?.lastResult?.itemResults) {
    for (const item of ex.formal.lastResult.itemResults) {
      if (item?.isCorrect) masteredIds.add(Number(item.id));
    }
  }
  return Math.min(21, masteredIds.size);
}

export function hasUnit1ExamPartialProgress(book: BookState): boolean {
  const ex = book.unit1Exam;
  if (!ex) return false;
  const secPartial = ([0, 1, 2] as const).some((sid) => {
    const s = ex.sections[sid];
    return s.passed.length > 0 || Object.keys(s.answers || {}).length > 0 || s.completed;
  });
  const formalPartial =
    ex.formal.status !== 'not_started' ||
    Object.keys(ex.formal.answers || {}).length > 0 ||
    ex.formal.attempts > 0;
  return secPartial || formalPartial;
}

export function computeCurriculumOverview(
  book: BookState,
  testModeEnabled: boolean,
): CurriculumOverviewData {
  const l1Ctx = getLessonMapContext('lesson1', book, testModeEnabled);
  const l1Partial = Boolean(
    book.onboarding?.q1?.answered ||
      book.onboarding?.station1Phase !== 'warmup_q1' ||
      book.completed.length > 0 ||
      book.questsDone.length > 0,
  );
  const lesson1 = computeCurriculumProgress({
    doneCount: l1Ctx.doneCount,
    totalCount: l1Ctx.totalCount,
    unlocked: true,
    hasPartialInteraction: l1Partial,
  });

  const l2Done = book.lesson2?.completedNodes?.length ?? 0;
  const l2Unlocked = isLesson2UnlockedState(book, testModeEnabled);
  const l2Partial = Boolean(book.lesson2 && Object.keys(book.lesson2.records || {}).length > 0);
  const lesson2 = computeCurriculumProgress({
    doneCount: l2Done,
    totalCount: L2_NODES_DATA.length,
    unlocked: l2Unlocked,
    hasPartialInteraction: l2Partial,
  });

  const l3Done = book.lesson3?.completedNodes?.length ?? 0;
  const l3Unlocked = isLesson3UnlockedState(book, testModeEnabled);
  const l3Partial = Boolean(book.lesson3 && Object.keys(book.lesson3.records || {}).length > 0);
  const lesson3 = computeCurriculumProgress({
    doneCount: l3Done,
    totalCount: L3_NODES_DATA.length,
    unlocked: l3Unlocked,
    hasPartialInteraction: l3Partial,
  });

  const l4Done = book.lesson4?.completedNodes?.length ?? 0;
  const l4Unlocked = isLesson4UnlockedState(book, testModeEnabled);
  const l4Partial = Boolean(book.lesson4 && Object.keys(book.lesson4.records || {}).length > 0);
  const lesson4 = computeCurriculumProgress({
    doneCount: l4Done,
    totalCount: L4_NODES_DATA.length,
    unlocked: l4Unlocked,
    hasPartialInteraction: l4Partial,
  });

  const l5Done = book.lesson5?.completedNodes?.length ?? 0;
  const l5Unlocked = isLesson5UnlockedState(book, testModeEnabled);
  const l5Partial = Boolean(book.lesson5 && Object.keys(book.lesson5.records || {}).length > 0);
  const lesson5 = computeCurriculumProgress({
    doneCount: l5Done,
    totalCount: L5_NODES_DATA.length,
    unlocked: l5Unlocked,
    hasPartialInteraction: l5Partial,
  });

  const project = computeCurriculumProgress({
    doneCount: book.unitProjectDone ? 1 : 0,
    totalCount: 1,
    unlocked: true,
    hasPartialInteraction: false,
  });

  const examDone = getUnit1ExamMasteredCount(book);
  const examUnlocked = isUnit1ExamUnlockedState(book, testModeEnabled);
  const examPartial = hasUnit1ExamPartialProgress(book);
  const unit1_exam = computeCurriculumProgress({
    doneCount: examDone,
    totalCount: 21,
    unlocked: examUnlocked,
    hasPartialInteraction: examPartial,
  });

  const u1Done =
    project.done + lesson1.done + lesson2.done + lesson3.done + lesson4.done + lesson5.done;
  const u1Total =
    project.total + lesson1.total + lesson2.total + lesson3.total + lesson4.total + lesson5.total;
  const u1Partial = [lesson1, lesson2, lesson3, lesson4, lesson5].some(
    (m) => m.statusKey === 'in_progress',
  );
  const unit1 = computeCurriculumProgress({
    doneCount: u1Done,
    totalCount: u1Total,
    unlocked: true,
    hasPartialInteraction: u1Partial,
  });

  const u2Unlocked = isUnit2UnlockedState(book, testModeEnabled);
  const u2_project = computeCurriculumProgress({
    doneCount: book.unit2ProjectDone ? 1 : 0,
    totalCount: 1,
    unlocked: u2Unlocked,
    hasPartialInteraction: false,
  });
  const u2l1Done = book.u2Lesson1?.completedNodes?.length ?? 0;
  const u2l1Partial = Boolean(
    book.u2Lesson1 && Object.keys(book.u2Lesson1.records || {}).length > 0,
  );
  const u2_lesson1 = computeCurriculumProgress({
    doneCount: u2l1Done,
    totalCount: U2L1_NODES_DATA.length,
    unlocked: u2Unlocked,
    hasPartialInteraction: u2l1Partial,
  });

  const unit2 = computeCurriculumProgress({
    doneCount: u2_project.done + u2_lesson1.done,
    totalCount: u2_project.total + u2_lesson1.total,
    unlocked: u2Unlocked,
    hasPartialInteraction: u2_lesson1.statusKey === 'in_progress',
  });

  const grade5 = computeCurriculumProgress({
    doneCount: unit1.done + unit2.done,
    totalCount: unit1.total + unit2.total,
    unlocked: true,
    hasPartialInteraction:
      unit1.statusKey === 'in_progress' ||
      unit2.statusKey === 'in_progress' ||
      unit1.statusKey === 'completed',
  });

  return {
    project,
    lesson1,
    lesson2,
    lesson3,
    lesson4,
    lesson5,
    unit1_exam,
    unit1,
    u2_project,
    u2_lesson1,
    unit2,
    grade5,
    g1: getGrade1Overview(book),
  };
}

export interface CatalogLessonEntry {
  id: string;
  title: string;
  kicker: string;
  badgeType: 'project' | 'lesson' | 'locked' | 'exam';
  badgeNum: number;
  available: boolean;
  upcoming: boolean;
  locked: boolean;
  done: number;
  total: number;
  pct: number;
  progressText: string;
  statusKey: 'completed' | 'in_progress' | 'not_started' | 'locked';
  metaItem: CurriculumMetadataItem;
}

export interface CatalogUnitEntry {
  id: string;
  gradeId: 'grade1' | 'grade5';
  title: string;
  shortTitle: string;
  kicker: string;
  available: boolean;
  upcoming: boolean;
  locked: boolean;
  featured: boolean;
  pct: number;
  done: number;
  total: number;
  routePath: string | null;
  metaItem?: CurriculumMetadataItem;
  upcomingMeta?: UpcomingSectionDef;
  lessons: CatalogLessonEntry[];
}

export interface CatalogGradeEntry {
  id: 'grade1' | 'grade5';
  num: 1 | 5;
  title: string;
  accentCls: 'is-g1' | 'is-g5';
  done: number;
  total: number;
  pct: number;
  counterLabel: string;
  routePath: string;
  units: CatalogUnitEntry[];
}

export interface CatalogTopicEntry {
  gradeId: 'grade1' | 'grade5';
  gradeNum: 1 | 5;
  gradeTitle: string;
  accentCls: 'is-g1' | 'is-g5';
  unitTitle: string;
  lesson: CatalogLessonEntry;
}

export function buildUnifiedCatalogModel(
  book: BookState,
  testModeEnabled: boolean,
  ov: CurriculumOverviewData = computeCurriculumOverview(book, testModeEnabled),
): { grades: CatalogGradeEntry[]; topics: CatalogTopicEntry[] } {
  const g1Units: CatalogUnitEntry[] = GRADE1_UNITS_META.map((unit) => {
    const isU0 = unit.id === 'g1_u0';
    const lessons: CatalogLessonEntry[] = isU0
      ? GRADE1_U0_CURRICULUM_ITEMS.map((item) => {
          const g1Entry = GRADE1_LESSONS.find((e) => e.curriculumId === item.id) ?? null;
          const isAvail = Boolean(item.isAvailable || g1Entry);
          const m = g1Entry
            ? ov.g1.lessons[g1Entry.storeKey]
            : computeCurriculumProgress({
                doneCount: 0,
                totalCount: 10,
                unlocked: false,
                hasPartialInteraction: false,
              });
          const unitWord = g1Entry?.unitWord ?? 'شريحة';
          const badgeType =
            isAvail && item.badgeType === 'locked' ? 'lesson' : item.badgeType ?? 'lesson';

          return {
            id: item.id,
            title: item.title,
            kicker: item.kicker,
            badgeType,
            badgeNum: item.badgeNum ?? 1,
            available: isAvail,
            upcoming: !isAvail,
            locked: !isAvail,
            done: isAvail ? m.done : 0,
            total: isAvail ? m.total : 0,
            pct: isAvail ? m.pct : 0,
            progressText: isAvail ? `${m.done} / ${m.total} ${unitWord}` : 'قريباً',
            statusKey: isAvail ? m.statusKey : 'locked',
            metaItem: item,
          };
        })
      : [];

    return {
      id: unit.id,
      gradeId: 'grade1',
      title: unit.title,
      shortTitle: unit.title,
      kicker: unit.kicker,
      available: Boolean(unit.isAvailable),
      upcoming: Boolean(unit.isUpcoming),
      locked: false,
      featured: isU0,
      pct: isU0 ? ov.g1.pct : 0,
      done: isU0 ? ov.g1.done : 0,
      total: isU0 ? ov.g1.total : 0,
      routePath: isU0 ? '/grade/1/u0' : null,
      metaItem: unit,
      lessons,
    };
  });

  const lessonNumMap: Record<string, number> = {
    lesson1: 1,
    lesson2: 2,
    lesson3: 3,
    lesson4: 4,
    lesson5: 5,
  };

  const g5U1Lessons: CatalogLessonEntry[] = UNIT1_CURRICULUM_ITEMS.map((item) => {
    const m =
      (ov as unknown as Record<string, CurriculumProgressMetrics>)[item.id] ??
      computeCurriculumProgress({ doneCount: 0, totalCount: 1, unlocked: false });
    const isProj = item.id === 'project';
    const isExam = item.id === 'unit1_exam';
    const isLocked = m.statusKey === 'locked';
    return {
      id: item.id,
      title: item.title,
      kicker: item.kicker,
      badgeType: isProj ? 'project' : isExam ? 'exam' : isLocked ? 'locked' : 'lesson',
      badgeNum: lessonNumMap[item.id] ?? 1,
      available: !isLocked,
      upcoming: false,
      locked: isLocked,
      done: m.done,
      total: m.total,
      pct: m.pct,
      progressText: isLocked ? 'مقفل' : `${m.pct}%`,
      statusKey: m.statusKey,
      metaItem: item,
    };
  });

  const u2Unlocked = isUnit2UnlockedState(book, testModeEnabled);
  const g5U2Lessons: CatalogLessonEntry[] = UNIT2_CURRICULUM_ITEMS.map((item, idx) => {
    const isProj = item.id === 'u2_project';
    const isL1 = item.id === 'u2_lesson1';
    const isUp = Boolean(item.isUpcoming);
    const m = isProj
      ? ov.u2_project
      : isL1
        ? ov.u2_lesson1
        : computeCurriculumProgress({ doneCount: 0, totalCount: 10, unlocked: false });
    const isLocked = !isUp && !u2Unlocked;
    return {
      id: item.id,
      title: item.title,
      kicker: item.kicker,
      badgeType: isProj ? 'project' : isUp || isLocked ? 'locked' : 'lesson',
      badgeNum: isL1 ? 1 : idx,
      available: !isUp && u2Unlocked,
      upcoming: isUp,
      locked: isLocked,
      done: m.done,
      total: m.total,
      pct: m.pct,
      progressText: isUp ? 'قريباً' : isLocked ? 'مقفل' : `${m.pct}%`,
      statusKey: isUp || isLocked ? 'locked' : m.statusKey,
      metaItem: item,
    };
  });

  const g5Units: CatalogUnitEntry[] = [
    {
      id: 'g5_u1',
      gradeId: 'grade5',
      title: 'الوحدة 1: الأعداد: جمعها وطرحها',
      shortTitle: 'الأعداد: جمعها وطرحها',
      kicker: 'الوحدة 1 · 5 دروس واختبار',
      available: true,
      upcoming: false,
      locked: false,
      featured: true,
      pct: ov.unit1.pct,
      done: ov.unit1.done,
      total: ov.unit1.total,
      routePath: '/grade/5/u1',
      lessons: g5U1Lessons,
    },
    {
      id: 'g5_u2',
      gradeId: 'grade5',
      title: 'الوحدة 2: الضرب والقسمة',
      shortTitle: 'الضرب والقسمة',
      kicker: 'الوحدة 2 · مشروع + الدرس 1',
      available: u2Unlocked,
      upcoming: false,
      locked: !u2Unlocked,
      featured: false,
      pct: ov.unit2.pct,
      done: ov.unit2.done,
      total: ov.unit2.total,
      routePath: '/grade/5/u2',
      upcomingMeta: {
        id: 'g5_u2',
        secNum: 2,
        title: 'الوحدة 2: الضرب والقسمة',
        sub: 'مشروع الوحدة 2 والدرس 1: الضرب الذهني',
        desc: 'يُفتح هذا القسم بعد اجتياز اختبار نهاية الوحدة الأولى (أو تفعيل وضع الاختبار للمعلّم).',
        unlockReq: 'اجتز اختبار نهاية الوحدة الأولى لفتح الوحدة الثانية.',
      },
      lessons: g5U2Lessons,
    },
    ...UPCOMING_SECTIONS.map((sec) => ({
      id: sec.id,
      gradeId: 'grade5' as const,
      title: `الوحدة ${sec.secNum}: ${sec.title.split(':').slice(1).join(':').trim() || sec.title}`,
      shortTitle: sec.title,
      kicker: `الوحدة ${sec.secNum}`,
      available: false,
      upcoming: true,
      locked: true,
      featured: false,
      pct: 0,
      done: 0,
      total: 0,
      routePath: null,
      upcomingMeta: sec,
      lessons: [],
    })),
  ];

  const grades: CatalogGradeEntry[] = [
    {
      id: 'grade1',
      num: 1,
      title: 'الصف الأول الأساسي',
      accentCls: 'is-g1',
      done: ov.g1.done,
      total: ov.g1.total,
      pct: ov.g1.pct,
      counterLabel: `${ov.g1.done} / ${ov.g1.total}`,
      routePath: '/grade/1',
      units: g1Units,
    },
    {
      id: 'grade5',
      num: 5,
      title: 'الصف الخامس الأساسي',
      accentCls: 'is-g5',
      done: ov.grade5.done,
      total: ov.grade5.total,
      pct: ov.grade5.pct,
      counterLabel: `${ov.grade5.done} / ${ov.grade5.total}`,
      routePath: '/grade/5',
      units: g5Units,
    },
  ];

  const topics: CatalogTopicEntry[] = [];
  for (const g of grades) {
    for (const u of g.units) {
      for (const l of u.lessons) {
        if (l.available) {
          topics.push({
            gradeId: g.id,
            gradeNum: g.num,
            gradeTitle: g.title,
            accentCls: g.accentCls,
            unitTitle: u.title,
            lesson: l,
          });
        }
      }
    }
  }

  return { grades, topics };
}

export function normalizeArabicCatalogText(str: string): string {
  return String(str || '')
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export interface ResumeLessonInfo {
  key: Grade5LessonKey;
  title: string;
  stationNum: number;
  totalStations: number;
  stationTitle: string;
  allDone: boolean;
}

export function getResumeLessonInfo(
  book: BookState,
  testModeEnabled: boolean,
  ov: CurriculumOverviewData = computeCurriculumOverview(book, testModeEnabled),
): ResumeLessonInfo {
  const keys: Grade5LessonKey[] = ['lesson1', 'lesson2', 'lesson3', 'lesson4', 'lesson5'];
  let key: Grade5LessonKey = keys.includes(book.lastActiveLesson)
    ? book.lastActiveLesson
    : 'lesson1';

  const metricsFor = (k: Grade5LessonKey) =>
    ov[k as keyof CurriculumOverviewData] as CurriculumProgressMetrics | undefined;

  if (metricsFor(key)?.statusKey === 'locked') key = 'lesson1';
  if (metricsFor(key)?.statusKey === 'not_started') {
    const inProg = keys.find((k) => metricsFor(k)?.statusKey === 'in_progress');
    if (inProg) key = inProg;
  }

  const item =
    UNIT1_CURRICULUM_ITEMS.find((x) => x.id === key) ?? UNIT1_CURRICULUM_ITEMS[1];
  const ctx = getLessonMapContext(key, book, testModeEnabled);
  const frontNode = ctx.nodes[ctx.frontier] ?? ctx.nodes[0];
  const cleanStation = frontNode
    ? frontNode.title.replace(/^\d+\.\s*/, '')
    : 'المحطة الأولى';

  return {
    key,
    title: item.title,
    stationNum: ctx.frontier + 1,
    totalStations: ctx.nodes.length,
    stationTitle: cleanStation,
    allDone: ctx.allDone,
  };
}
