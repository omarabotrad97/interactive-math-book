export const U0_LESSON1_SLIDE_IDS = [
  'slide-01-above',
  'slide-02-under',
  'slide-03-infront',
  'slide-04-behind',
  'slide-05-right',
  'slide-06-left',
  'slide-07-cat-front',
  'slide-08-rooster-behind',
  'slide-09-rabbit-above',
  'slide-10-chick-under',
  'slide-11-path-part1',
  'slide-12-path-part2',
  'slide-13-path-part3',
  'slide-14-path-full',
  'slide-15-talk-summary',
  'slide-16-home-activity',
] as const;

export type U0Lesson1SlideId = (typeof U0_LESSON1_SLIDE_IDS)[number];

export interface Lesson1SlideMeta {
  id: U0Lesson1SlideId;
  index: number;
  concept: string;
  title: string;
  promptPlain: string;
  tutorShort: string;
}

export const U0_LESSON1_SLIDE_META: Record<U0Lesson1SlideId, Lesson1SlideMeta> = {
  'slide-01-above': {
    id: 'slide-01-above',
    index: 0,
    concept: 'المفهوم · فَوْقَ',
    title: 'الشريحة 1: مفهوم فَوْقَ',
    promptPlain: 'اِلْمَسِ القِرْدَ الَّذي فَوْقَ الغُصْنِ.',
    tutorShort: 'كلمة «فَوْقَ» تعني في الأعلى على الشيء.',
  },
  'slide-02-under': {
    id: 'slide-02-under',
    index: 1,
    concept: 'المفهوم · تَحْتَ',
    title: 'الشريحة 2: مفهوم تَحْتَ',
    promptPlain: 'اِلْمَسِ القِرْدَ الَّذي تَحْتَ الغُصْنِ.',
    tutorShort: 'كلمة «تَحْتَ» تعني أسفل الشيء.',
  },
  'slide-03-infront': {
    id: 'slide-03-infront',
    index: 2,
    concept: 'المفهوم · أَمامَ',
    title: 'الشريحة 3: مفهوم أَمامَ',
    promptPlain: 'اِلْمَسِ الطَّيْرَ الَّذي أَمامَ الصُّنْدوقِ.',
    tutorShort: 'كلمة «أَمامَ» تعني في الجهة المقابلة لنا، فنرى الطائر كاملًا.',
  },
  'slide-04-behind': {
    id: 'slide-04-behind',
    index: 3,
    concept: 'المفهوم · خَلْفَ',
    title: 'الشريحة 4: مفهوم خَلْفَ',
    promptPlain: 'اِلْمَسِ الطَّيْرَ الَّذي خَلْفَ الصُّنْدوقِ.',
    tutorShort: 'كلمة «خَلْفَ» تعني وراء الشيء، فيحجب الصندوقُ جزءًا منه.',
  },
  'slide-05-right': {
    id: 'slide-05-right',
    index: 4,
    concept: 'الاتجاه · إِلى الْيَمينِ',
    title: 'الشريحة 5: الاتجاه إلى اليمين',
    promptPlain: 'اِسْحَبِ القِرْدَ إِلى الْيَمينِ.',
    tutorShort: 'اسحب القرد بيدك نحو السهم الأيمن أو اختر بطاقة «إلى اليمين».',
  },
  'slide-06-left': {
    id: 'slide-06-left',
    index: 5,
    concept: 'الاتجاه · إِلى الْيَسارِ',
    title: 'الشريحة 6: الاتجاه إلى اليسار',
    promptPlain: 'اِسْحَبِ القِرْدَ إِلى الْيَسارِ.',
    tutorShort: 'اسحب القرد بيدك نحو السهم الأيسر أو اختر بطاقة «إلى اليسار».',
  },
  'slide-07-cat-front': {
    id: 'slide-07-cat-front',
    index: 6,
    concept: 'أتحقق من فهمي · أَمامَ',
    title: 'الشريحة 7: القطة أمام الطاولة',
    promptPlain: 'أَيْنَ الْقِطَّةُ بِالنِّسْبَةِ إِلى الطّاوِلَةِ؟',
    tutorShort: 'انظر إلى الطاولة والقطة؛ هل تظهر القطة أمام الطاولة أم خلفها؟',
  },
  'slide-08-rooster-behind': {
    id: 'slide-08-rooster-behind',
    index: 7,
    concept: 'أتحقق من فهمي · خَلْفَ',
    title: 'الشريحة 8: الديك خلف الطاولة',
    promptPlain: 'أَيْنَ الدّيكُ بِالنِّسْبَةِ إِلى الطّاوِلَةِ؟',
    tutorShort: 'الطاولة تحجب منتصف الديك؛ هذا يعني أنه خلف الطاولة.',
  },
  'slide-09-rabbit-above': {
    id: 'slide-09-rabbit-above',
    index: 8,
    concept: 'أتحقق من فهمي · فَوْقَ',
    title: 'الشريحة 9: الأرنب فوق الطاولة',
    promptPlain: 'أَيْنَ الأَرْنَبُ بِالنِّسْبَةِ إِلى الطّاوِلَةِ؟',
    tutorShort: 'يجلس الأرنب أعلى سطح الطاولة، إذن هو فوق الطاولة.',
  },
  'slide-10-chick-under': {
    id: 'slide-10-chick-under',
    index: 9,
    concept: 'أتحقق من فهمي · تَحْتَ',
    title: 'الشريحة 10: الكتكوت تحت الطاولة',
    promptPlain: 'أَيْنَ الْكَتْكوتُ بِالنِّسْبَةِ إِلى الطّاوِلَةِ؟',
    tutorShort: 'يقف الكتكوت أسفل سطح الطاولة بين أرجلها، إذن هو تحت الطاولة.',
  },
  'slide-11-path-part1': {
    id: 'slide-11-path-part1',
    index: 10,
    concept: 'أحلّ المسألة · المقطع 1',
    title: 'الشريحة 11: مسار الزهرة (المقطع 1)',
    promptPlain: 'حَرِّكِ القِرْدَ إِلى النَّجْمَةِ حَوْلَ الشُّجَيْرَةِ.',
    tutorShort: 'اتبع البلاطات المفتوحة وتجنّب الشجيرة بتحريك القرد للأمام ثم لليسار.',
  },
  'slide-12-path-part2': {
    id: 'slide-12-path-part2',
    index: 11,
    concept: 'أحلّ المسألة · المقطع 2',
    title: 'الشريحة 12: مسار الزهرة (المقطع 2)',
    promptPlain: 'أَكْمِلِ الْمَسارَ إِلى النَّجْمَةِ حَوْلَ الشُّجَيْرَةِ الثّانِيَةِ.',
    tutorShort: 'تقدّم للأمام ثم التف يمينًا لتتجاوز الشجيرة الثانية وتصل للنجمة.',
  },
  'slide-13-path-part3': {
    id: 'slide-13-path-part3',
    index: 12,
    concept: 'أحلّ المسألة · المقطع 3',
    title: 'الشريحة 13: مسار الزهرة (المقطع 3)',
    promptPlain: 'وَصِّلِ القِرْدَ إِلى الزَّهْرَةِ في نِهايَةِ الْمَسارِ.',
    tutorShort: 'حرّك القرد إلى اليمين ثلاث خطوات متتالية للوصول إلى الزهرة.',
  },
  'slide-14-path-full': {
    id: 'slide-14-path-full',
    index: 13,
    concept: 'أحلّ المسألة · المسار الكامل',
    title: 'الشريحة 14: المسار الكامل للزهرة',
    promptPlain: 'حَرِّكِ القِرْدَ مِنَ الْبِدايَةِ حَتّى الزَّهْرَةِ.',
    tutorShort: 'اتبع كل بلاطة مضيئة خطوة بخطوة حتى تبلغ الزهرة الوردية.',
  },
  'slide-15-talk-summary': {
    id: 'slide-15-talk-summary',
    index: 14,
    concept: 'أَتَحَدَّثُ · خلاصة الدرس',
    title: 'الشريحة 15: أتحدث — مواقع الأشياء',
    promptPlain: 'أَتَحَدَّثُ: كَيْفَ أَسْتَطيعُ تَحْديدَ مَواقِعِ الأَشْياءِ؟ اِلْمَسْ أَيَّ كَلِمَةٍ لِتَراها!',
    tutorShort: 'اضغط على أي كلمة من الكلمات الست لتشاهد موضع الطائر وتسمع جملتها.',
  },
  'slide-16-home-activity': {
    id: 'slide-16-home-activity',
    index: 15,
    concept: 'نَشاطٌ مَنْزِلِيٌّ · لعبة الخطوات',
    title: 'الشريحة 16: النشاط المنزلي',
    promptPlain: 'نَشاطٌ مَنْزِلِيٌّ: حَرِّكِ القِرْدَ خُطْوَتَيْنِ إِلى الأَمامِ!',
    tutorShort: 'اسحب القرد إلى الدائرة المطلوبة أو اضغط بطاقة الاتجاه خطوة بخطوة.',
  },
};
