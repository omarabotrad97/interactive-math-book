import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useErrorScaffolding } from '../../../hooks';
import { grade1Audio } from '../../../services/grade1Audio';
import { useBookStore } from '../../../stores/useBookStore';
import { CountScaffoldStage } from '../../lesson/CountScaffoldStage';
import { DigitTracer, type DigitTracerHandle } from '../../lesson/DigitTracer';
import type { FeedbackTone } from '../../lesson/FeedbackPanel';
import { LessonPlayer, type LessonPlayerSlideMeta } from '../../lesson/LessonPlayer';
import { StagedProblem } from '../../lesson/StagedProblem';
import { TapTarget } from '../../lesson/TapTarget';
import { BidiNumber } from '../../ui/BidiNumber';
import { CAR_PALETTES, CarIllustrationSvg, type CarColorKey } from '../cars/CarIllustrationSvg';
import { FruitItemSvg } from '../lesson3/Numbers45ArtSvg';
import { Lesson5ObjectSvg, StarItemSvg } from './Numbers678ArtSvg';

const CAR_ROWS: readonly (readonly CarColorKey[])[] = [
  ['red', 'red', 'blue', 'red', 'green', 'blue', 'blue'],
  ['blue', 'red', 'green', 'green', 'green', 'blue', 'red'],
  ['red', 'blue', 'blue', 'green', 'blue', 'green', 'green'],
];

const ALL_CARS = CAR_ROWS.flatMap((row, r) =>
  row.map((color, c) => ({
    id: `car_r${r + 1}_c${c + 1}`,
    color,
  })),
);

export const U0_LESSON5_SLIDES: readonly LessonPlayerSlideMeta[] = [
  {
    id: 'l5_warmup_six',
    title: 'تهيئة: من 5 إلى 6',
    prompt: 'تَهْيِئَةٌ: أَمامَنا 5 مُكَعَّباتٍ، أَضِفِ الْمُكَعَّبَ السّادِسَ لِتَرى كَيْفَ يَتَكَوَّنُ الْعَدَدُ 6:',
    kind: 'warmup',
  },
  {
    id: 'l5_explore_red_cars',
    title: 'أستكشف: السيارات الحمراء (6)',
    prompt: 'أَسْتَكْشِفُ: كَمْ سَيّارَةً حَمْراءَ في الشَّكْلِ؟',
    kind: 'explore',
  },
  {
    id: 'l5_explore_green_cars',
    title: 'أستكشف: السيارات الخضراء (7)',
    prompt: 'أَسْتَكْشِفُ: كَمْ سَيّارَةً خَضْراءَ في الشَّكْلِ؟',
    kind: 'explore',
  },
  {
    id: 'l5_explore_blue_cars',
    title: 'أستكشف: السيارات الزرقاء (8)',
    prompt: 'أَسْتَكْشِفُ: كَمْ سَيّارَةً زَرْقاءَ في الشَّكْلِ؟',
    kind: 'explore',
  },
  {
    id: 'l5_learn_six',
    title: 'أتعلم: العدد 6 (ستّة)',
    prompt: 'أَتَعَلَّمُ: أَعُدُّ النُّجومَ الزَّرْقاءَ ثُمَّ أَخْتارُ الْعَدَدَ وَأَكْتُبُ 6:',
    kind: 'learn',
  },
  {
    id: 'l5_learn_seven',
    title: 'أتعلم: العدد 7 (سبعة)',
    prompt: 'أَتَعَلَّمُ: أَعُدُّ النُّجومَ الْخَضْراءَ ثُمَّ أَخْتارُ الْعَدَدَ وَأَكْتُبُ 7:',
    kind: 'learn',
  },
  {
    id: 'l5_learn_eight',
    title: 'أتعلم: العدد 8 (ثمانية)',
    prompt: 'أَتَعَلَّمُ: أَعُدُّ النُّجومَ الْحَمْراءَ ثُمَّ أَخْتارُ الْعَدَدَ وَأَكْتُبُ 8:',
    kind: 'learn',
  },
  {
    id: 'l5_talk_read_aloud',
    title: 'أتحدث: قراءة الأعداد 6، 7، 8',
    prompt: 'أَتَحَدَّثُ: أَقْرَأُ الأَعْدادَ 6، 7، 8 بِالتَّتابُعِ بِصَوْتٍ مُرْتَفِعٍ:',
    kind: 'talk',
  },
  {
    id: 'l5_check_apples_seven',
    title: 'أتحقق من فهمي: 7 تفاحات خضراء',
    prompt: 'أَتَحَقَّقُ مِنْ فَهْمي 1: أَعُدُّ التُّفّاحاتِ الْخَضْراءَ وَأَكْتُبُ الْعَدَدَ:',
    kind: 'check',
  },
  {
    id: 'l5_check_bananas_eight',
    title: 'أتحقق من فهمي: 8 موزات',
    prompt: 'أَتَحَقَّقُ مِنْ فَهْمي 2: أَعُدُّ الْمَوْزاتِ وَأَكْتُبُ الْعَدَدَ:',
    kind: 'check',
  },
  {
    id: 'l5_check_cherries_six',
    title: 'أتحقق من فهمي: 6 حبات كرز',
    prompt: 'أَتَحَقَّقُ مِنْ فَهْمي 3: أَعُدُّ حَبّاتِ الْكَرَزِ وَأَكْتُبُ الْعَدَدَ:',
    kind: 'check',
  },
  {
    id: 'l5_solve_faces_six',
    title: 'أحل المسألة: أُكمل الوجوه حتى 6',
    prompt: 'أَحُلُّ الْمَسْأَلَةَ: في الصّورَةِ وَجْهانِ، أَضِفْ وُجوهًا حَتّى يُصْبِحَ الْعَدَدُ 6:',
    kind: 'problem',
  },
  {
    id: 'l5_mastery_six_nohints',
    title: 'الإتقان المستقل: 6',
    prompt: 'تَحَقَّقْ بِمُفْرَدِكَ: كَمْ كوبًا في الصّورَةِ؟',
    kind: 'exit',
    noHints: true,
  },
  {
    id: 'l5_mastery_seven_nohints',
    title: 'الإتقان المستقل: 7',
    prompt: 'تَحَقَّقْ بِمُفْرَدِكَ: كَمْ كِتابًا في الصّورَةِ؟',
    kind: 'exit',
    noHints: true,
  },
  {
    id: 'l5_mastery_eight_nohints',
    title: 'الإتقان المستقل: 8',
    prompt: 'تَحَقَّقْ بِمُفْرَدِكَ: كَمْ مُكَعَّبًا في الصّورَةِ؟',
    kind: 'exit',
    noHints: true,
  },
  {
    id: 'l5_home_six',
    title: 'النشاط المنزلي (1/3): 6 أشياء',
    prompt: 'نَشاطٌ مَنْزِلِيٌّ (1/3): أَعُدُّ 6 أَشْياءَ في الْمَنْزِلِ وَأَكْتُبُ الْعَدَدَ 6:',
    kind: 'home',
  },
  {
    id: 'l5_home_seven',
    title: 'النشاط المنزلي (2/3): 7 أشياء',
    prompt: 'نَشاطٌ مَنْزِلِيٌّ (2/3): أَعُدُّ 7 أَشْياءَ في الْمَنْزِلِ وَأَكْتُبُ الْعَدَدَ 7:',
    kind: 'home',
  },
  {
    id: 'l5_home_eight',
    title: 'النشاط المنزلي (3/3): 8 أشياء والختام',
    prompt: 'نَشاطٌ مَنْزِلِيٌّ (3/3): أَعُدُّ 8 أَشْياءَ في الْمَنْزِلِ وَأَكْتُبُ الْعَدَدَ 8:',
    kind: 'home',
  },
];

export interface Numbers678LessonProps {
  initialSlideIndex?: number;
  onExit: () => void;
  onSlideChange?: (index: number) => void;
}

/**
 * 100% Native React Grade 1 Unit 0 Lesson 5 (الأعداد 6، 7، 8 — 18 slides, pp. 16-17):
 * - Single-grid 21-car Explore slides (zero row tabs) with tap-to-count auto-syncing
 *   both `#g1n5-cars-tapped-num` and horizontal dial `#g1z-dial-readout-...`,
 *   Level 1 `.is-helper-target` halo on remaining cars, and Level 2 4-card single-row chips.
 * - Independent `noHints: true` mastery slides (13–15) for 6, 7, and 8.
 * - Zero legacy JS loaded.
 */
export function Numbers678Lesson({
  initialSlideIndex = 0,
  onExit,
  onSlideChange,
}: Numbers678LessonProps) {
  const book = useBookStore((s) => s.book);
  const setBookState = useBookStore((s) => s.setBookState);
  const muted = book.muted;

  const [slideIdx, setSlideIdx] = useState(() =>
    Math.max(0, Math.min(U0_LESSON5_SLIDES.length - 1, initialSlideIndex)),
  );
  useEffect(() => {
    const clamped = Math.max(0, Math.min(U0_LESSON5_SLIDES.length - 1, initialSlideIndex));
    setSlideIdx(clamped);
  }, [initialSlideIndex]);

  const [isComplete, setIsComplete] = useState(false);
  const [feedbackTone, setFeedbackTone] = useState<FeedbackTone>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [solved, setSolved] = useState(false);

  const [stageIdx, setStageIdx] = useState(0);
  const [warmupAdded, setWarmupAdded] = useState(false);
  const [tappedIds, setTappedIds] = useState<string[]>([]);
  const [countVal, setCountVal] = useState(0);
  const [talkDone, setTalkDone] = useState<number[]>([]);
  const [facesCount, setFacesCount] = useState(2);
  const [hasInk, setHasInk] = useState(false);

  const tracerRef = useRef<DigitTracerHandle | null>(null);
  const activeSlide = U0_LESSON5_SLIDES[slideIdx];
  const isNoHints = Boolean(activeSlide?.noHints);
  const scaffolding = useErrorScaffolding({ noHints: isNoHints });

  const completedSlides = useMemo(
    () => book.grade1?.u0Lesson5?.completedSlides ?? [],
    [book.grade1?.u0Lesson5?.completedSlides],
  );

  useEffect(() => {
    setBookState((prev) => {
      const existing = prev.grade1?.u0Lesson5 ?? {
        completedSlides: [],
        lastSlideIndex: slideIdx,
        started: true,
      };
      if (existing.lastSlideIndex === slideIdx && existing.started) return prev;
      return {
        ...prev,
        activeGrade: 'grade1',
        mapSubView: 'g1_u0_sections',
        grade1: {
          ...prev.grade1,
          lastActiveLesson: 'u0Lesson5',
          u0Lesson5: {
            ...existing,
            started: true,
            lastSlideIndex: slideIdx,
          },
        },
      };
    });
  }, [setBookState, slideIdx]);

  const markCompleted = useCallback(
    (id: string) => {
      setBookState((prev) => {
        const existing = prev.grade1?.u0Lesson5 ?? {
          completedSlides: [],
          lastSlideIndex: slideIdx,
          started: true,
        };
        const nextSet = new Set(existing.completedSlides || []);
        nextSet.add(id);
        return {
          ...prev,
          activeGrade: 'grade1',
          mapSubView: 'g1_u0_sections',
          grade1: {
            ...prev.grade1,
            lastActiveLesson: 'u0Lesson5',
            u0Lesson5: {
              ...existing,
              started: true,
              lastSlideIndex: slideIdx,
              completedSlides: Array.from(nextSet),
            },
          },
        };
      });
    },
    [setBookState, slideIdx],
  );

  useEffect(() => {
    setFeedbackTone('idle');
    setFeedbackMessage('');
    setSolved(false);
    setStageIdx(0);
    setWarmupAdded(false);
    setTappedIds([]);
    setCountVal(0);
    setTalkDone([]);
    setFacesCount(2);
    setHasInk(false);
    scaffolding.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slideIdx]);

  const goToSlide = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(U0_LESSON5_SLIDES.length - 1, next));
      setSlideIdx(clamped);
      onSlideChange?.(clamped);
    },
    [onSlideChange],
  );

  const celebrateSlide = useCallback(
    (msg: string) => {
      setSolved(true);
      setFeedbackTone('correct');
      setFeedbackMessage(msg);
      markCompleted(activeSlide.id);
      if (!muted) {
        grade1Audio.setMuted(false);
        grade1Audio.playSuccessChime();
      }
    },
    [activeSlide.id, markCompleted, muted],
  );

  const handleWrongCount = useCallback(
    (hint1: string, hint2: string) => {
      if (!muted) {
        grade1Audio.setMuted(false);
        grade1Audio.playGentleHintCue();
      }
      if (isNoHints) {
        scaffolding.recordError({ invalidValue: countVal });
        setFeedbackTone('error');
        setFeedbackMessage('تحقّق من العدّ وحاول مرة أخرى بمفردك.');
        return;
      }
      const { level } = scaffolding.recordError({ invalidValue: countVal });
      setFeedbackTone('hint');
      setFeedbackMessage(level === 1 ? hint1 : hint2);
    },
    [countVal, isNoHints, muted, scaffolding],
  );

  const handlePrimaryAction = useCallback(() => {
    if (solved) {
      if (slideIdx < U0_LESSON5_SLIDES.length - 1) {
        goToSlide(slideIdx + 1);
      } else {
        setIsComplete(true);
      }
      return;
    }

    const id = activeSlide.id;
    if (id === 'l5_warmup_six') {
      if (!warmupAdded) {
        setWarmupAdded(true);
        celebrateSlide('رائع! 5 مكعبات ومعها مكعب واحد يصبح العدد 6 (ستّة).');
      }
      return;
    }

    if (
      id === 'l5_explore_red_cars' ||
      id === 'l5_explore_green_cars' ||
      id === 'l5_explore_blue_cars'
    ) {
      const colorKey: CarColorKey =
        id === 'l5_explore_red_cars' ? 'red' : id === 'l5_explore_green_cars' ? 'green' : 'blue';
      const meta = CAR_PALETTES[colorKey];
      if (countVal === meta.total) {
        celebrateSlide(`أحسنت! عدد السيارات ال${meta.ar} في الشكل هو ${meta.total}.`);
      } else {
        handleWrongCount(
          `انظر إلى السيارات ال${meta.ar} المحاطة بالإطار الذهبي واضغط عليها لعدّها.`,
          `اختر العدد الصحيح للسيارات ال${meta.ar} من البطاقات الإرشادية أدناه.`,
        );
      }
      return;
    }

    if (
      id === 'l5_learn_six' ||
      id === 'l5_learn_seven' ||
      id === 'l5_learn_eight' ||
      id === 'l5_check_apples_seven' ||
      id === 'l5_check_bananas_eight' ||
      id === 'l5_check_cherries_six'
    ) {
      const targetMap: Record<string, number> = {
        l5_learn_six: 6,
        l5_learn_seven: 7,
        l5_learn_eight: 8,
        l5_check_apples_seven: 7,
        l5_check_bananas_eight: 8,
        l5_check_cherries_six: 6,
      };
      const target = targetMap[id];
      if (stageIdx === 0) {
        if (countVal === target) {
          if (!muted) {
            grade1Audio.setMuted(false);
            grade1Audio.playSuccessChime();
          }
          setStageIdx(1);
          setHasInk(false);
          setFeedbackTone('correct');
          setFeedbackMessage(`ممتاز! العدد هو ${target}. والآن اكتب العدد ${target} على اللوحة.`);
        } else {
          handleWrongCount(
            `اضغط على العناصر واحدًا واحدًا لتعدّها حتى ${target}.`,
            'اختر العدد الصحيح من البطاقات أدناه.',
          );
        }
      } else {
        const res = tracerRef.current?.evaluate();
        if (!res) return;
        if (res.ok) {
          celebrateSlide(`أحسنت! عدَدْتَ وكتبت العدد ${target} بنجاح.`);
        } else {
          if (!muted) {
            grade1Audio.setMuted(false);
            grade1Audio.playGentleHintCue();
          }
          setFeedbackTone('hint');
          setFeedbackMessage(res.message);
        }
      }
      return;
    }

    if (id === 'l5_talk_read_aloud') {
      if (talkDone.length >= 3) {
        celebrateSlide('رائع! قرأت الأعداد 6 (ستّة)، 7 (سبعة)، 8 (ثمانية) بوضوح.');
      }
      return;
    }

    if (id === 'l5_solve_faces_six') {
      if (facesCount === 6) {
        celebrateSlide('أحسنت! أضفت 4 وجوه إلى الوجهين فأصبح العدد الكلي 6 وجوه.');
      } else {
        if (!muted) {
          grade1Audio.setMuted(false);
          grade1Audio.playGentleHintCue();
        }
        setFeedbackTone('hint');
        setFeedbackMessage(`لديك الآن ${facesCount} وجوه. أضف المزيد حتى تصل إلى 6.`);
      }
      return;
    }

    if (
      id === 'l5_mastery_six_nohints' ||
      id === 'l5_mastery_seven_nohints' ||
      id === 'l5_mastery_eight_nohints'
    ) {
      const target =
        id === 'l5_mastery_six_nohints' ? 6 : id === 'l5_mastery_seven_nohints' ? 7 : 8;
      if (countVal === target) {
        celebrateSlide(`ممتاز! أجبت بمفردك بدقة: العدد هو ${target}.`);
      } else {
        handleWrongCount('', '');
      }
      return;
    }

    if (id === 'l5_home_six' || id === 'l5_home_seven' || id === 'l5_home_eight') {
      const numVal = id === 'l5_home_six' ? 6 : id === 'l5_home_seven' ? 7 : 8;
      const res = tracerRef.current?.evaluate();
      if (!res) return;
      if (res.ok) {
        celebrateSlide(`أحسنت! كتبت العدد ${numVal} وأتممت مهمة النشاط المنزلي.`);
      } else {
        if (!muted) {
          grade1Audio.setMuted(false);
          grade1Audio.playGentleHintCue();
        }
        setFeedbackTone('hint');
        setFeedbackMessage(res.message);
      }
    }
  }, [
    activeSlide.id,
    celebrateSlide,
    countVal,
    facesCount,
    goToSlide,
    handleWrongCount,
    muted,
    slideIdx,
    solved,
    stageIdx,
    talkDone.length,
    warmupAdded,
  ]);

  const { primaryLabel, primaryMode, primaryDisabled } = useMemo(() => {
    if (solved) {
      return {
        primaryLabel: slideIdx < U0_LESSON5_SLIDES.length - 1 ? 'متابعة' : 'إنهاء الدرس',
        primaryMode: 'continue' as const,
        primaryDisabled: false,
      };
    }
    const id = activeSlide.id;
    if (id === 'l5_warmup_six') {
      return { primaryLabel: 'أضف المكعب السادس', primaryMode: 'continue' as const, primaryDisabled: false };
    }
    if (id === 'l5_talk_read_aloud') {
      return {
        primaryLabel: 'أكملت القراءة',
        primaryMode: 'continue' as const,
        primaryDisabled: talkDone.length < 3,
      };
    }
    const isWriteNow =
      id === 'l5_home_six' ||
      id === 'l5_home_seven' ||
      id === 'l5_home_eight' ||
      (stageIdx === 1 &&
        [
          'l5_learn_six',
          'l5_learn_seven',
          'l5_learn_eight',
          'l5_check_apples_seven',
          'l5_check_bananas_eight',
          'l5_check_cherries_six',
        ].includes(id));

    if (isWriteNow) {
      return {
        primaryLabel: 'تحقّق من الكتابة',
        primaryMode: 'check' as const,
        primaryDisabled: !hasInk,
      };
    }
    return { primaryLabel: 'تحقّق', primaryMode: 'check' as const, primaryDisabled: false };
  }, [activeSlide.id, hasInk, slideIdx, solved, stageIdx, talkDone.length]);

  const renderSlideBody = () => {
    const id = activeSlide.id;

    if (id === 'l5_warmup_six') {
      const totalCubes = warmupAdded ? 6 : 5;
      return (
        <div className="flex w-full max-w-xl flex-col items-center gap-3 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4 shadow-[var(--shadow-sm)]">
          <div className="flex flex-wrap items-center justify-center gap-2">
            {Array.from({ length: totalCubes }).map((_, idx) => (
              <div key={idx} className="flex flex-col items-center">
                <FruitItemSvg kind="cube" className="h-12 w-12" />
                <span className="text-[length:var(--text-xs)] font-black text-[var(--action-primary)]">
                  <BidiNumber value={idx + 1} />
                </span>
              </div>
            ))}
          </div>
          <p className="text-[length:var(--text-base)] font-extrabold text-[var(--ink-dark)]">
            عدد المكعبات الآن: <BidiNumber value={totalCubes} />
          </p>
        </div>
      );
    }

    if (
      id === 'l5_explore_red_cars' ||
      id === 'l5_explore_green_cars' ||
      id === 'l5_explore_blue_cars'
    ) {
      const colorKey: CarColorKey =
        id === 'l5_explore_red_cars' ? 'red' : id === 'l5_explore_green_cars' ? 'green' : 'blue';
      const meta = CAR_PALETTES[colorKey];
      const guided4 =
        colorKey === 'red' ? [5, 6, 7, 8] : colorKey === 'green' ? [5, 6, 7, 8] : [5, 6, 7, 8];

      return (
        <div className="flex w-full flex-col items-center gap-2">
          {/* Compact color target & live tapped badge */}
          <div className="flex w-full items-center justify-between gap-2 px-1">
            <span className="inline-flex items-center gap-1.5 text-[length:var(--text-xs)] font-extrabold text-[var(--ink-muted)]">
              <span
                aria-hidden="true"
                className="inline-block h-3.5 w-3.5 rounded-full border border-black/20"
                style={{ backgroundColor: meta.swatchHex }}
              />
              <span>المطلوب: السيارات ال{meta.ar}</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-[var(--radius-pill)] border border-[var(--border-neutral)] bg-[var(--surface-card)] px-2.5 py-0.5 text-[length:var(--text-xs)] font-extrabold text-[var(--ink-dark)]">
              <span>عدَدْتَ:</span>
              <span id="g1n5-cars-tapped-num">
                <BidiNumber value={tappedIds.length} />
              </span>
            </span>
          </div>

          {/* Single 21-Car Scroll-Safe Grid (zero row tabs; 3 cols @320px, 5 cols @380px, 7 cols @768px) */}
          <div
            id="g1n5-cars-grid"
            dir="ltr"
            className="grid w-full grid-cols-3 gap-1.5 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk-deep)] p-2 touch-pan-y min-[380px]:grid-cols-5 md:grid-cols-7"
          >
            {ALL_CARS.map((car) => {
              const pos = tappedIds.indexOf(car.id);
              const isCounted = pos >= 0;
              const isTarget = car.color === colorKey;
              const isHelperTarget = scaffolding.helperOpen && isTarget && !isCounted && !solved;

              return (
                <TapTarget
                  key={car.id}
                  scrollSafe
                  disabled={solved}
                  selected={isCounted}
                  tone={isCounted ? 'correct' : 'neutral'}
                  data-car-color={car.color}
                  aria-label={
                    isCounted
                      ? `سيارة ${CAR_PALETTES[car.color].ar} — مرقّمة ${pos + 1}`
                      : `سيارة ${CAR_PALETTES[car.color].ar} — اضغط للعد`
                  }
                  onTap={() => {
                    if (solved) return;
                    if (car.color !== colorKey) {
                      if (!muted) {
                        grade1Audio.setMuted(false);
                        grade1Audio.playGentleHintCue();
                      }
                      setFeedbackTone('hint');
                      setFeedbackMessage(
                        `هذه سيارة ${CAR_PALETTES[car.color].ar}. نبحث الآن عن السيارات ال${meta.ar} فقط.`,
                      );
                      return;
                    }
                    setTappedIds((prev) => {
                      const next = prev.includes(car.id)
                        ? prev.filter((x) => x !== car.id)
                        : [...prev, car.id];
                      setCountVal(next.length);
                      if (!muted) {
                        grade1Audio.setMuted(false);
                        grade1Audio.playStepHop(Math.max(1, next.length));
                      }
                      return next;
                    });
                  }}
                  className={cn(
                    'g1n5-car-tile min-h-[44px] w-full flex-col p-1',
                    isHelperTarget &&
                      'is-helper-target border-[var(--action-gold)] bg-[var(--brand-gold-wash)]',
                  )}
                >
                  <CarIllustrationSvg
                    color={car.color}
                    countNum={isCounted ? pos + 1 : 0}
                    showHelperHalo={isHelperTarget}
                    className="h-auto w-full max-w-[66px] overflow-visible"
                  />
                </TapTarget>
              );
            })}
          </div>

          <CountScaffoldStage
            id={id}
            value={countVal}
            min={0}
            max={10}
            locked={solved}
            onChange={setCountVal}
            scaffolding={scaffolding}
            helperTitle={`مساعد العدّ: أَحَطْنا كل سيارة ${meta.ar} متبقية بإطار ذهبي.`}
            guidedChoices={guided4}
            correctValue={solved ? meta.total : null}
          />
        </div>
      );
    }

    if (
      id === 'l5_learn_six' ||
      id === 'l5_learn_seven' ||
      id === 'l5_learn_eight' ||
      id === 'l5_check_apples_seven' ||
      id === 'l5_check_bananas_eight' ||
      id === 'l5_check_cherries_six'
    ) {
      const cfg = {
        l5_learn_six: { count: 6, tier: 'guided' as const, kind: 'star-blue' as const },
        l5_learn_seven: { count: 7, tier: 'guided' as const, kind: 'star-green' as const },
        l5_learn_eight: { count: 8, tier: 'guided' as const, kind: 'star-red' as const },
        l5_check_apples_seven: { count: 7, tier: 'faded' as const, kind: 'apple' as const },
        l5_check_bananas_eight: { count: 8, tier: 'independent' as const, kind: 'banana' as const },
        l5_check_cherries_six: { count: 6, tier: 'independent' as const, kind: 'cherry' as const },
      }[id];

      return (
        <StagedProblem
          activeStageIndex={stageIdx}
          stages={[
            {
              id: 'count',
              label: 'العدّ',
              completedSummary: (
                <span>
                  العدد الصحيح: <BidiNumber value={cfg.count} />
                </span>
              ),
              content: (
                <div className="flex w-full max-w-xl flex-col items-center gap-3">
                  <div className="grid w-full grid-cols-4 gap-2 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-3 shadow-[var(--shadow-sm)]">
                    {Array.from({ length: cfg.count }).map((_, idx) => {
                      const key = `it_${idx}`;
                      const order = tappedIds.indexOf(key);
                      const counted = order >= 0;
                      const badge = counted ? order + 1 : scaffolding.helperOpen ? idx + 1 : 0;
                      return (
                        <TapTarget
                          key={key}
                          selected={counted}
                          tone={counted ? 'correct' : 'neutral'}
                          aria-label={counted ? `عنصر مرقّم ${order + 1}` : 'اضغط للعد'}
                          onTap={() => {
                            setTappedIds((prev) => {
                              const next = prev.includes(key)
                                ? prev.filter((x) => x !== key)
                                : [...prev, key];
                              setCountVal(next.length);
                              if (!muted) {
                                grade1Audio.setMuted(false);
                                grade1Audio.playStepHop(Math.max(1, next.length));
                              }
                              return next;
                            });
                          }}
                          className="flex-col gap-0.5 p-1.5"
                        >
                          {cfg.kind === 'star-blue' ? (
                            <StarItemSvg color="blue" />
                          ) : cfg.kind === 'star-green' ? (
                            <StarItemSvg color="green" />
                          ) : cfg.kind === 'star-red' ? (
                            <StarItemSvg color="red" />
                          ) : cfg.kind === 'apple' ? (
                            <FruitItemSvg kind="greenApple" />
                          ) : (
                            <Lesson5ObjectSvg kind={cfg.kind} />
                          )}
                          {badge > 0 ? (
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--action-primary)] text-[11px] font-black text-white">
                              <BidiNumber value={badge} />
                            </span>
                          ) : null}
                        </TapTarget>
                      );
                    })}
                  </div>
                  <CountScaffoldStage
                    id={id}
                    value={countVal}
                    min={0}
                    max={10}
                    locked={stageIdx > 0}
                    onChange={setCountVal}
                    scaffolding={scaffolding}
                    helperTitle={`عدّ العناصر المرقّمة حتى ${cfg.count}.`}
                    guidedChoices={[5, 6, 7, 8]}
                  />
                </div>
              ),
            },
            {
              id: 'write',
              label: `كتابة ${cfg.count}`,
              content: (
                <div className="flex flex-col items-center gap-2">
                  <DigitTracer
                    ref={tracerRef}
                    digit={cfg.count}
                    tier={cfg.tier}
                    onStrokeChange={(info) => setHasInk(info.hasInk)}
                  />
                </div>
              ),
            },
          ]}
        />
      );
    }

    if (id === 'l5_talk_read_aloud') {
      const nums = [
        { val: 6, word: 'سِتَّةٌ', speech: 'ستة' },
        { val: 7, word: 'سَبْعَةٌ', speech: 'سبعة' },
        { val: 8, word: 'ثَمانِيَةٌ', speech: 'ثمانية' },
      ];
      return (
        <div className="flex w-full max-w-xl flex-col items-center gap-3 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4 shadow-[var(--shadow-sm)]">
          <p className="text-center text-[length:var(--text-sm)] font-bold text-[var(--ink-muted)]">
            اقرأ كل عدد بصوت مرتفع ثم اضغط عليه للاستماع إلى النطق الصحيح:
          </p>
          <div className="grid w-full grid-cols-3 gap-2.5">
            {nums.map((n) => {
              const heard = talkDone.includes(n.val);
              return (
                <TapTarget
                  key={n.val}
                  size="lg"
                  selected={heard}
                  tone={heard ? 'correct' : 'neutral'}
                  aria-label={`اقرأ واستمع للعدد ${n.val} (${n.speech})`}
                  onTap={() => {
                    if (!muted) {
                      grade1Audio.setMuted(false);
                      grade1Audio.speakArabic(n.speech);
                    }
                    setTalkDone((prev) => (prev.includes(n.val) ? prev : [...prev, n.val]));
                  }}
                  className="flex-col gap-1 py-4"
                >
                  <span className="text-[length:var(--text-3xl)] font-black">
                    <BidiNumber value={n.val} />
                  </span>
                  <span className="text-[length:var(--text-sm)] font-extrabold">{n.word}</span>
                  <Volume2 className="h-4 w-4 opacity-70" aria-hidden="true" />
                </TapTarget>
              );
            })}
          </div>
        </div>
      );
    }

    if (id === 'l5_solve_faces_six') {
      return (
        <div className="flex w-full max-w-xl flex-col items-center gap-3 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4 shadow-[var(--shadow-sm)]">
          <div className="grid w-full grid-cols-3 gap-2.5">
            {Array.from({ length: 6 }).map((_, idx) => {
              const filled = idx < facesCount;
              return (
                <TapTarget
                  key={idx}
                  disabled={solved || filled}
                  tone={filled ? 'correct' : 'neutral'}
                  aria-label={filled ? `خانة ${idx + 1} بها وجه مبتسم` : `اضغط لإضافة وجه مبتسم في الخانة ${idx + 1}`}
                  onTap={() => {
                    const next = Math.min(6, facesCount + 1);
                    setFacesCount(next);
                    if (!muted) {
                      grade1Audio.setMuted(false);
                      grade1Audio.playStepHop(next);
                    }
                  }}
                  className="min-h-[76px] flex-col"
                >
                  {filled ? (
                    <Lesson5ObjectSvg kind="smiley" className="h-12 w-12" />
                  ) : (
                    <span className="text-[length:var(--text-xs)] font-extrabold text-[var(--ink-muted)]">
                      + أضف وجهًا
                    </span>
                  )}
                </TapTarget>
              );
            })}
          </div>
          <p className="text-[length:var(--text-base)] font-extrabold text-[var(--ink-dark)]">
            عدد الوجوه الآن: <BidiNumber value={`${facesCount} / 6`} />
          </p>
        </div>
      );
    }

    if (
      id === 'l5_mastery_six_nohints' ||
      id === 'l5_mastery_seven_nohints' ||
      id === 'l5_mastery_eight_nohints'
    ) {
      const cfg =
        id === 'l5_mastery_six_nohints'
          ? { count: 6, kind: 'mug' as const }
          : id === 'l5_mastery_seven_nohints'
            ? { count: 7, kind: 'book' as const }
            : { count: 8, kind: 'cube' as const };
      return (
        <div className="flex w-full max-w-xl flex-col items-center gap-3">
          <div className="grid w-full grid-cols-4 gap-2 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4 shadow-[var(--shadow-sm)]">
            {Array.from({ length: cfg.count }).map((_, idx) => (
              <div key={idx} className="flex items-center justify-center p-1">
                {cfg.kind === 'cube' ? (
                  <FruitItemSvg kind="cube" className="h-11 w-11" />
                ) : (
                  <Lesson5ObjectSvg kind={cfg.kind} className="h-11 w-11" />
                )}
              </div>
            ))}
          </div>
          <CountScaffoldStage
            id={id}
            value={countVal}
            min={0}
            max={10}
            locked={solved}
            onChange={setCountVal}
            scaffolding={scaffolding}
          />
        </div>
      );
    }

    // Slides 16-18: Home tasks (6, 7, 8)
    const homeCfg =
      id === 'l5_home_six'
        ? { num: 6, examples: 'ملاعق أو أكواب أو أقلام' }
        : id === 'l5_home_seven'
          ? { num: 7, examples: 'كتب أو وسائد أو مكعبات' }
          : { num: 8, examples: 'ألعاب أو ثمار أو ألوان' };

    return (
      <div className="flex w-full max-w-xl flex-col items-center gap-3">
        <p className="rounded-[var(--radius-md)] border border-[var(--border-muted)] bg-[var(--surface-card)] px-4 py-2 text-center text-[length:var(--text-sm)] font-bold text-[var(--ink-dark)]">
          عدّ مع أسرتك <BidiNumber value={homeCfg.num} /> أشياء مثل ({homeCfg.examples})، ثم اكتب العدد <BidiNumber value={homeCfg.num} />:
        </p>
        <DigitTracer
          ref={tracerRef}
          digit={homeCfg.num}
          tier="independent"
          onStrokeChange={(info) => setHasInk(info.hasInk)}
        />
      </div>
    );
  };

  return (
    <LessonPlayer
      hostId="g1-numbers678-view"
      domPrefix="g1n5"
      ariaLabel="الدرس الخامس للصف الأول الأساسي: الأعداد 6، 7، 8"
      lessonTitle="الدرس الخامس: الأعداد 6، 7، 8"
      g1LessonKey="u0Lesson5"
      progressLabel="تقدّم درس الأعداد 6، 7، 8"
      slides={U0_LESSON5_SLIDES}
      currentIndex={slideIdx}
      completedIds={completedSlides}
      isComplete={isComplete}
      completionSubtitle="أحسنت! أتقنت عدّ وقراءة وكتابة الأعداد 6 و7 و8."
      onSelectSlide={goToSlide}
      onExit={onExit}
      onRestart={() => {
        setIsComplete(false);
        goToSlide(0);
      }}
      footer={{
        feedbackTone,
        feedbackMessage,
        primaryLabel,
        primaryMode,
        primaryDisabled,
        onPrimaryClick: handlePrimaryAction,
        showHint: false,
      }}
    >
      {renderSlideBody()}
    </LessonPlayer>
  );
}
