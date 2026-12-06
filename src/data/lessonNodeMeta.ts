/**
 * Canonical stage and station point metadata for Grade 5 lessons (Unit 1 L1-L5 & Unit 2 L1).
 * Extracted as typed constants for pure points computation, unlocking rules, and map rendering.
 */

export interface L1StageMeta {
  id: number;
  num: number;
  title: string;
  rangeLabel: string;
  sub: string;
  nodeIds: readonly number[];
  cls: 'u1' | 'u2';
}

export interface L1PathNodeMeta {
  id: number;
  unit: number;
  type: 'story' | 'playground' | 'mission' | 'exit_ticket';
  icon: string;
  tag: string;
  title: string;
  sub: string;
  slides?: readonly number[];
  questsRequired?: number;
  missionId?: number;
  showMagic?: boolean;
  showExperiments?: boolean;
  requiredNodes?: readonly number[];
}

export const L1_STAGES: readonly L1StageMeta[] = [
  {
    id: 0,
    num: 1,
    title: 'أتذكّر وأكتشف',
    rangeLabel: 'المحطات 1-3',
    sub: 'التهيئة القصيرة، وجسر البطاقات إلى الملايين، وملعب الأعداد، وسكان المملكة',
    nodeIds: [0, 1, 2],
    cls: 'u1',
  },
  {
    id: 1,
    num: 2,
    title: 'أفهم المنزلة والقيمة',
    rangeLabel: 'المحطات 4-6',
    sub: 'تحديد منزلة الرقم الملوّن وسر الأصفار لإيجاد القيمة المنزلية',
    nodeIds: [3, 4, 5],
    cls: 'u1',
  },
  {
    id: 2,
    num: 3,
    title: 'أقرأ العدد وأكتبه',
    rangeLabel: 'المحطات 7-10',
    sub: 'الصيغ القياسية واللفظية والتحليلية، وبوابة التحقق السريع',
    nodeIds: [6, 7, 8, 9],
    cls: 'u1',
  },
  {
    id: 3,
    num: 4,
    title: 'أتدرّب خطوة خطوة',
    rangeLabel: 'المحطات 11-16',
    sub: 'تطبيقات متدرجة على القيمة المنزلية والصيغ الثلاث من تدريبات الكتاب',
    nodeIds: [10, 11, 12, 13, 14, 15],
    cls: 'u2',
  },
  {
    id: 4,
    num: 5,
    title: 'أطبّق وأفسّر',
    rangeLabel: 'المحطات 17-21',
    sub: 'المسائل الحياتية، والتبرير، واكتشاف الخطأ، وبطاقة خروج الدرس',
    nodeIds: [16, 17, 18, 19, 20],
    cls: 'u2',
  },
];

export const L1_PATH_NODES: readonly L1PathNodeMeta[] = [
  {
    id: 0,
    unit: 0,
    type: 'story',
    icon: 'book',
    tag: 'تهيئة وجسر الملايين',
    title: '1. فكرة الدرس وأستكشف',
    sub: 'التهيئة القصيرة وجسر البطاقات لاكتشاف الملايين خطوة خطوة',
    slides: [0, 1, 2, 3, 4, 5],
  },
  {
    id: 1,
    unit: 0,
    type: 'playground',
    icon: 'hand',
    tag: 'ملعب الأعداد',
    title: '2. ملعب الأعداد التفاعلي',
    sub: 'أنجز 3 تحديات في الملعب لفتح التمارين ومسودة الملعب',
    questsRequired: 3,
  },
  {
    id: 2,
    unit: 0,
    type: 'mission',
    icon: 'city',
    tag: 'مهمة',
    title: '3. ورشة سكان المملكة',
    sub: 'أصلح لوحة عدد سكان المملكة في فقرة أستكشف',
    missionId: 2,
  },
  {
    id: 3,
    unit: 0,
    type: 'story',
    icon: 'sparkle',
    tag: 'شرح · 4 شرائح',
    title: '4. مثال 1 وسر الأصفار',
    sub: 'تعلّم كيف نحدد منزلة الرقم وقيمته المنزلية',
    slides: [6, 7, 8, 9],
    showMagic: true,
  },
  {
    id: 4,
    unit: 0,
    type: 'mission',
    icon: 'target',
    tag: 'مهمة',
    title: '5. أين يسكن الرقم؟',
    sub: 'حدّد منزلة الرقم الملوّن في لوحة المنازل',
    missionId: 0,
  },
  {
    id: 5,
    unit: 0,
    type: 'mission',
    icon: 'numbers',
    tag: 'مهمة',
    title: '6. سر الأصفار الأربعة',
    sub: 'حوّل الرقم إلى قيمته المنزلية بإلحاق الأصفار',
    missionId: 1,
  },
  {
    id: 6,
    unit: 0,
    type: 'story',
    icon: 'rocket',
    tag: 'شرح · 6 شرائح',
    title: '7. مثال 2 والصيغ الثلاث',
    sub: 'المسافة إلى الشمس وعطارد بالصيغ القياسية واللفظية والتحليلية',
    slides: [10, 11, 12, 13, 14, 15],
    showExperiments: true,
  },
  {
    id: 7,
    unit: 0,
    type: 'mission',
    icon: 'sun',
    tag: 'مهمة',
    title: '8. رحلة من الأرض إلى الشمس',
    sub: 'اقرأ العدد 149,598,428 واكتشف صيغتيه',
    missionId: 3,
  },
  {
    id: 8,
    unit: 0,
    type: 'mission',
    icon: 'link',
    tag: 'مهمة',
    title: '9. أتحقّق: صِل واكتشف',
    sub: 'طابق القيم المنزلية واكتب عدد كوكب عطارد بصيغتين',
    missionId: 4,
  },
  {
    id: 9,
    unit: 0,
    type: 'mission',
    icon: 'trophy',
    tag: 'بوابة الفصل',
    title: '10. صاروخ التحقق السريع',
    sub: 'أجب عن 4 من 5 جولات لتختم الدرس وتفتح فصل التدريب!',
    missionId: 5,
  },
  {
    id: 10,
    unit: 1,
    type: 'story',
    icon: 'book',
    tag: 'مراجعة',
    title: '11. مراجعة المنازل والأصفار',
    sub: 'راجع خطوات تحديد المنزلة وعدد الأصفار قبل التدريبات',
    slides: [0, 1],
  },
  {
    id: 11,
    unit: 1,
    type: 'mission',
    icon: 'target',
    tag: 'تدريب 1-3',
    title: '12. عين على المنزلة',
    sub: 'أجب عن الأسئلة 1 و2 و3 لتحديد القيمة المنزلية',
    missionId: 6,
  },
  {
    id: 12,
    unit: 1,
    type: 'mission',
    icon: 'bridge',
    tag: 'تدريب 4',
    title: '13. جسور الرقم سبعة',
    sub: 'صِل كل عدد بقيمة الرقم 7 الملوّن فيه',
    missionId: 7,
  },
  {
    id: 13,
    unit: 1,
    type: 'story',
    icon: 'eye',
    tag: 'معلومة',
    title: '14. معلومة رمشة العين والصيغ',
    sub: 'تعرّف على عدد رمشات العين في السنة وكيف نقرأ الدورات',
    slides: [2, 3],
  },
  {
    id: 14,
    unit: 1,
    type: 'mission',
    icon: 'speech',
    tag: 'تدريب 5-7، 11',
    title: '15. أعداد تقول حكايات',
    sub: 'اكتب الصيغتين اللفظية والتحليلية للأعداد',
    missionId: 8,
  },
  {
    id: 15,
    unit: 1,
    type: 'mission',
    icon: 'lock',
    tag: 'تدريب 8-10',
    title: '16. خزائن الكلمات',
    sub: 'حوّل الكلمات إلى أرقام قياسية وصيغ تحليلية',
    missionId: 9,
  },
  {
    id: 16,
    unit: 1,
    type: 'story',
    icon: 'plane',
    tag: 'معلومة',
    title: '17. مطار الملكة علياء الدولي',
    sub: 'اقرأ معلومة المطار وعدد المسافرين قبل حل مسائل الصفحة 11',
    slides: [4, 5],
  },
  {
    id: 17,
    unit: 1,
    type: 'mission',
    icon: 'puzzle',
    tag: 'تدريب 12-15',
    title: '18. أكمل لوحة الأعداد',
    sub: 'الحد المفقود، ولوحة المنازل، ومسألة المطار والسكان',
    missionId: 10,
  },
  {
    id: 18,
    unit: 1,
    type: 'story',
    icon: 'brain',
    tag: 'تفكير عليا',
    title: '19. التبرير ودورة الملايين',
    sub: 'قارن القيمة المنزلية في عددين مختلفين في الطول',
    slides: [6, 7],
  },
  {
    id: 19,
    unit: 1,
    type: 'mission',
    icon: 'search',
    tag: 'الختام والشهادة',
    title: '20. محقّق الأعداد والتحدي المفتوح',
    sub: 'اكتشف خطأ سميرة وبرّر إجابتك لتستلم الشهادة وتفتح التحدي المتجدد!',
    missionId: 11,
  },
  {
    id: 20,
    unit: 1,
    type: 'exit_ticket',
    icon: 'target',
    tag: 'التقييم المستقل المعتمد',
    title: '21. بطاقة خروج الدرس',
    sub: 'خمسة أسئلة مستقلة تقيس إتقانك لأهداف الدرس الخمسة بالتساوي (100%)',
    requiredNodes: [19],
  },
];

export const L1_MISSION_STEP_COUNTS: readonly number[] = [
  1, 1, 1, 3, 3, 1, 3, 1, 8, 6, 4, 3,
];

export const L2_NODE_POINTS: readonly number[] = [
  15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 40,
];

export const L3_NODE_POINTS: readonly number[] = [
  15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 35,
];

export const L4_NODE_POINTS: readonly number[] = [
  15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 15, 25,
];

export const L5_NODE_POINTS: readonly number[] = [
  15, 20, 15, 20, 20, 20, 20, 15, 15, 20,
];

export const U2L1_NODE_POINTS: readonly number[] = [
  15, 20, 20, 20, 20, 20, 20, 20, 20, 25, 20,
];

export function getL1StageForNode(nodeId: number): L1StageMeta {
  return L1_STAGES.find((st) => st.nodeIds.includes(nodeId)) ?? L1_STAGES[0];
}
