import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2, Volume2 } from 'lucide-react';
import { useErrorScaffolding } from '../../../hooks';
import { grade1Audio } from '../../../services/grade1Audio';
import { useBookStore } from '../../../stores/useBookStore';
import { DigitTracer, type DigitTracerHandle } from '../../lesson/DigitTracer';
import { DraggableItem, DropZone } from '../../lesson/DraggableItem';
import type { FeedbackTone } from '../../lesson/FeedbackPanel';
import { GuidedChoiceChips } from '../../lesson/GuidedChoiceChips';
import { LessonPlayer, type LessonPlayerSlideMeta } from '../../lesson/LessonPlayer';
import { StagedProblem } from '../../lesson/StagedProblem';
import { TapTarget } from '../../lesson/TapTarget';
import { BidiNumber } from '../../ui/BidiNumber';
import { CarIllustrationSvg } from '../cars/CarIllustrationSvg';
import {
  AntTeacherSvg,
  FlowerSvg,
  FruitItemSvg,
  TeddyBearSvg,
  VaseSvg,
} from './Numbers45ArtSvg';

export const U0_LESSON3_SLIDES: readonly LessonPlayerSlideMeta[] = [
  {
    id: 'g1_n45_s01_explore_yellow',
    title: 'أستكشف: الأزهار الصفراء',
    prompt: 'كم زهرةً صفراء في الحديقة؟ انقل الأزهار الصفراء إلى المزهرية:',
    kind: 'explore',
  },
  {
    id: 'g1_n45_s02_explore_red',
    title: 'أستكشف: الأزهار الحمراء',
    prompt: 'كم زهرةً حمراء في الحديقة؟ انقل الأزهار الحمراء إلى المزهرية:',
    kind: 'explore',
  },
  {
    id: 'g1_n45_s03_learn_4_cars',
    title: 'أتعلم: العدد 4',
    prompt: 'أَتَعَلَّمُ: أَعُدُّ السَّيّاراتِ وَأَكْتُبُ الْعَدَدَ 4:',
    kind: 'learn',
  },
  {
    id: 'g1_n45_s04_learn_5_bears',
    title: 'أتعلم: العدد 5',
    prompt: 'أَتَعَلَّمُ: أَعُدُّ الدُّبَبَةَ وَأَكْتُبُ الْعَدَدَ 5:',
    kind: 'learn',
  },
  {
    id: 'g1_n45_s05_ant_talk',
    title: 'أتحدث: أقرأ العددين 4، 5',
    prompt: 'أَتَحَدَّثُ: أَسْتَمِعُ إِلَى النَّمْلَةِ الْمُعَلِّمَةِ وَأَخْتارُ الْعَدَدَ الصَّحيحَ:',
    kind: 'talk',
  },
  {
    id: 'g1_n45_s06_check_strawberries',
    title: 'أتحقق: الفراولة',
    prompt: 'أَتَحَقَّقُ مِنْ فَهْمي 1: أَعُدُّ حَبّاتِ الْفَراوِلَةِ، ثُمَّ أَكْتُبُ الْعَدَدَ:',
    kind: 'check',
  },
  {
    id: 'g1_n45_s07_check_pineapples',
    title: 'أتحقق: الأناناس',
    prompt: 'أَتَحَقَّقُ مِنْ فَهْمي 2: أَعُدُّ حَبّاتِ الأَناناسِ، ثُمَّ أَكْتُبُ الْعَدَدَ:',
    kind: 'check',
  },
  {
    id: 'g1_n45_s08_check_grapes',
    title: 'أتحقق: العنب',
    prompt: 'أَتَحَقَّقُ مِنْ فَهْمي 3: أَعُدُّ عَناقيدَ الْعِنَبِ، ثُمَّ أَكْتُبُ الْعَدَدَ:',
    kind: 'check',
  },
  {
    id: 'g1_n45_s09_sense_apples',
    title: 'الحس العددي: التفاحات على الأوراق',
    prompt: 'أَحُلُّ الْمَسْأَلَةَ: ضَعْ تُفّاحَةً خَضْراءَ عَلى كُلِّ وَرَقَةٍ، ثُمَّ عُدَّها وَاكْتُبِ الْعَدَدَ:',
    kind: 'problem',
  },
  {
    id: 'g1_n45_s10_home_set4',
    title: 'نشاط منزلي: المجموعة الأولى (4)',
    prompt: 'نَشاطٌ مَنْزِلِيٌّ 1: ضَعْ 4 مُكَعَّباتٍ في الصّينِيَّةِ وَعُدَّها:',
    kind: 'home',
  },
  {
    id: 'g1_n45_s11_home_set5',
    title: 'نشاط منزلي: المجموعة الثانية (5)',
    prompt: 'نَشاطٌ مَنْزِلِيٌّ 2: ضَعْ 5 مُكَعَّباتٍ في الصّينِيَّةِ ثُمَّ قارِنْ بَيْنَ 4 وَ 5:',
    kind: 'home',
  },
];

const GARDEN_FLOWERS: ReadonlyArray<{ id: string; color: 'yellow' | 'red' }> = [
  { id: 'fl_1', color: 'yellow' },
  { id: 'fl_2', color: 'red' },
  { id: 'fl_3', color: 'yellow' },
  { id: 'fl_4', color: 'red' },
  { id: 'fl_5', color: 'red' },
  { id: 'fl_6', color: 'yellow' },
  { id: 'fl_7', color: 'red' },
  { id: 'fl_8', color: 'yellow' },
  { id: 'fl_9', color: 'red' },
];

export interface Numbers45LessonProps {
  initialSlideIndex?: number;
  onExit: () => void;
  onSlideChange?: (index: number) => void;
}

/**
 * 100% Native React Grade 1 Unit 0 Lesson 3 (العددان 4، 5 — 11 slides, pp. 12-13):
 * - Preserves `.g1n3-flower-item` + `#g1n3-vase-drop` contract with both drag-and-drop
 *   AND tap-to-select/tap-to-place accessibility fallback.
 * - Uses `LessonPlayer`, `StagedProblem`, `GuidedChoiceChips`, `DigitTracer`,
 *   `DraggableItem`/`DropZone`, `useErrorScaffolding`, and `grade1Audio`.
 */
export function Numbers45Lesson({
  initialSlideIndex = 0,
  onExit,
  onSlideChange,
}: Numbers45LessonProps) {
  const book = useBookStore((s) => s.book);
  const setBookState = useBookStore((s) => s.setBookState);
  const muted = book.muted;

  const [slideIdx, setSlideIdx] = useState(() =>
    Math.max(0, Math.min(U0_LESSON3_SLIDES.length - 1, initialSlideIndex)),
  );
  useEffect(() => {
    const clamped = Math.max(0, Math.min(U0_LESSON3_SLIDES.length - 1, initialSlideIndex));
    setSlideIdx(clamped);
  }, [initialSlideIndex]);

  const [isComplete, setIsComplete] = useState(false);
  const [feedbackTone, setFeedbackTone] = useState<FeedbackTone>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [solved, setSolved] = useState(false);

  // Per-slide staging & interaction state
  const [stageIdx, setStageIdx] = useState(0);
  const [selectedFlowerId, setSelectedFlowerId] = useState<string | null>(null);
  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const [tappedIndices, setTappedIndices] = useState<number[]>([]);
  const [pickedChoice, setPickedChoice] = useState<number | null>(null);
  const [hasInk, setHasInk] = useState(false);
  const [antRound, setAntRound] = useState(0); // 0 -> target 4, 1 -> target 5
  const [trayCount, setTrayCount] = useState(0);

  const tracerRef = useRef<DigitTracerHandle | null>(null);
  const scaffolding = useErrorScaffolding({ noHints: false });
  const activeSlide = U0_LESSON3_SLIDES[slideIdx];

  const completedSlides = useMemo(
    () => book.grade1?.u0Lesson3?.completedSlides ?? [],
    [book.grade1?.u0Lesson3?.completedSlides],
  );

  // Persist current slide into useBookStore
  useEffect(() => {
    setBookState((prev) => {
      const existing = prev.grade1?.u0Lesson3 ?? {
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
          lastActiveLesson: 'u0Lesson3',
          u0Lesson3: {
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
        const existing = prev.grade1?.u0Lesson3 ?? {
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
            lastActiveLesson: 'u0Lesson3',
            u0Lesson3: {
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
    setSelectedFlowerId(null);
    setPlacedIds([]);
    setTappedIndices([]);
    setPickedChoice(null);
    setHasInk(false);
    setAntRound(0);
    setTrayCount(0);
    scaffolding.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slideIdx]);

  const goToSlide = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(U0_LESSON3_SLIDES.length - 1, next));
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

  const tryPlaceFlower = useCallback(
    (flowerId: string, targetColor: 'yellow' | 'red', targetCount: number) => {
      const fl = GARDEN_FLOWERS.find((f) => f.id === flowerId);
      if (!fl || placedIds.includes(flowerId)) return;
      if (fl.color !== targetColor) {
        if (!muted) {
          grade1Audio.setMuted(false);
          grade1Audio.playGentleHintCue();
        }
        setFeedbackTone('hint');
        setFeedbackMessage(
          targetColor === 'yellow'
            ? 'هذه زهرة حمراء! نجمع الآن الأزهار الصفراء فقط.'
            : 'هذه زهرة صفراء! نجمع الآن الأزهار الحمراء فقط.',
        );
        setSelectedFlowerId(null);
        return;
      }
      const next = [...placedIds, flowerId];
      setPlacedIds(next);
      setSelectedFlowerId(null);
      if (!muted) {
        grade1Audio.setMuted(false);
        grade1Audio.playStepHop(next.length);
      }
      if (next.length >= targetCount) {
        setStageIdx(1);
        setFeedbackTone('correct');
        setFeedbackMessage(
          `رائع! جمعت كل الأزهار (${targetCount}). اختر الآن العدد المناسب من البطاقات.`,
        );
      } else {
        setFeedbackTone('info');
        setFeedbackMessage(`ممتاز! وضعت ${next.length} من ${targetCount}. أكمل نقل الباقي.`);
      }
    },
    [muted, placedIds],
  );

  const handlePrimaryAction = useCallback(() => {
    if (solved) {
      if (slideIdx < U0_LESSON3_SLIDES.length - 1) {
        goToSlide(slideIdx + 1);
      } else {
        setIsComplete(true);
      }
      return;
    }

    switch (activeSlide.id) {
      case 'g1_n45_s01_explore_yellow':
      case 'g1_n45_s02_explore_red': {
        const target = activeSlide.id === 'g1_n45_s01_explore_yellow' ? 4 : 5;
        if (stageIdx === 1 && pickedChoice !== null) {
          if (pickedChoice === target) {
            celebrateSlide(`أحسنت! عدد الأزهار في المزهرية هو ${target}.`);
          } else {
            scaffolding.recordError({ invalidValue: pickedChoice });
            if (!muted) {
              grade1Audio.setMuted(false);
              grade1Audio.playGentleHintCue();
            }
            setFeedbackTone('hint');
            setFeedbackMessage(`عدّ الأزهار داخل المزهرية مرة أخرى: عددها ${target}.`);
          }
        }
        return;
      }

      case 'g1_n45_s03_learn_4_cars':
      case 'g1_n45_s04_learn_5_bears':
      case 'g1_n45_s06_check_strawberries':
      case 'g1_n45_s07_check_pineapples':
      case 'g1_n45_s08_check_grapes': {
        const target =
          activeSlide.id === 'g1_n45_s04_learn_5_bears' ||
          activeSlide.id === 'g1_n45_s07_check_pineapples'
            ? 5
            : 4;
        if (stageIdx === 0) {
          if (pickedChoice === target) {
            if (!muted) {
              grade1Audio.setMuted(false);
              grade1Audio.playSuccessChime();
            }
            setStageIdx(1);
            setHasInk(false);
            setFeedbackTone('correct');
            setFeedbackMessage(`ممتاز! العدد هو ${target}. والآن اكتب العدد ${target} على اللوحة.`);
          } else if (pickedChoice !== null) {
            scaffolding.recordError({ invalidValue: pickedChoice });
            if (!muted) {
              grade1Audio.setMuted(false);
              grade1Audio.playGentleHintCue();
            }
            setFeedbackTone('hint');
            setFeedbackMessage('اضغط على العناصر لعدّها واحدًا واحدًا ثم اختر البطاقة الصحيحة.');
          }
        } else {
          const res = tracerRef.current?.evaluate();
          if (!res) return;
          if (res.ok) {
            celebrateSlide(`أحسنت! عدَدْتَ وكتبت العدد ${target} بإتقان.`);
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

      case 'g1_n45_s05_ant_talk': {
        const target = antRound === 0 ? 4 : 5;
        if (pickedChoice === target) {
          if (antRound === 0) {
            if (!muted) {
              grade1Audio.setMuted(false);
              grade1Audio.playSuccessChime();
            }
            setAntRound(1);
            setPickedChoice(null);
            setFeedbackTone('correct');
            setFeedbackMessage('ممتاز! اخترت العدد 4 (أربعة). والآن اختر العدد 5 (خمسة)!');
          } else {
            celebrateSlide('رائع! قرأت وميّزت العددين 4 (أربعة) و5 (خمسة) بنجاح.');
          }
        } else if (pickedChoice !== null) {
          scaffolding.recordError({ invalidValue: pickedChoice });
          if (!muted) {
            grade1Audio.setMuted(false);
            grade1Audio.playGentleHintCue();
          }
          setFeedbackTone('hint');
          setFeedbackMessage(
            antRound === 0
              ? 'تريد النملة العدد 4 (أربعة). استمع وجرّب مرة أخرى.'
              : 'تريد النملة العدد 5 (خمسة). استمع وجرّب مرة أخرى.',
          );
        }
        return;
      }

      case 'g1_n45_s09_sense_apples': {
        if (stageIdx === 0) {
          if (tappedIndices.length >= 5) {
            setStageIdx(1);
            setHasInk(false);
            if (!muted) {
              grade1Audio.setMuted(false);
              grade1Audio.playSuccessChime();
            }
            setFeedbackTone('correct');
            setFeedbackMessage('أحسنت! على الأوراق 5 تفاحات خضراء. اكتب العدد 5 الآن.');
          }
        } else {
          const res = tracerRef.current?.evaluate();
          if (!res) return;
          if (res.ok) {
            celebrateSlide('ممتاز! لكل ورقة تفاحة خضراء، المجموع 5 وكتابتك رائعة.');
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

      case 'g1_n45_s10_home_set4':
      case 'g1_n45_s11_home_set5': {
        const target = activeSlide.id === 'g1_n45_s10_home_set4' ? 4 : 5;
        if (trayCount === target) {
          celebrateSlide(
            target === 4
              ? 'رائع! كوّنت مجموعة من 4 مكعبات بنجاح.'
              : 'أحسنت! كوّنت مجموعة من 5 مكعبات، وتلاحظ أن 5 يزيد عن 4 بمكعب واحد.',
          );
        } else {
          if (!muted) {
            grade1Audio.setMuted(false);
            grade1Audio.playGentleHintCue();
          }
          setFeedbackTone('hint');
          setFeedbackMessage(
            trayCount < target
              ? `أضف المزيد من المكعبات حتى يصبح العدد ${target}.`
              : `انقص عدد المكعبات حتى يصبح العدد ${target}.`,
          );
        }
        return;
      }
    }
  }, [
    activeSlide.id,
    antRound,
    celebrateSlide,
    goToSlide,
    muted,
    pickedChoice,
    scaffolding,
    slideIdx,
    solved,
    stageIdx,
    tappedIndices.length,
    trayCount,
  ]);

  const { primaryLabel, primaryMode, primaryDisabled } = useMemo(() => {
    if (solved) {
      return {
        primaryLabel: slideIdx < U0_LESSON3_SLIDES.length - 1 ? 'متابعة' : 'إنهاء الدرس',
        primaryMode: 'continue' as const,
        primaryDisabled: false,
      };
    }
    if (
      (activeSlide.id === 'g1_n45_s01_explore_yellow' ||
        activeSlide.id === 'g1_n45_s02_explore_red') &&
      stageIdx === 0
    ) {
      return { primaryLabel: 'تحقّق', primaryMode: 'check' as const, primaryDisabled: true };
    }
    if (
      stageIdx === 1 &&
      [
        'g1_n45_s03_learn_4_cars',
        'g1_n45_s04_learn_5_bears',
        'g1_n45_s06_check_strawberries',
        'g1_n45_s07_check_pineapples',
        'g1_n45_s08_check_grapes',
        'g1_n45_s09_sense_apples',
      ].includes(activeSlide.id)
    ) {
      return {
        primaryLabel: 'تحقّق من الكتابة',
        primaryMode: 'check' as const,
        primaryDisabled: !hasInk,
      };
    }
    if (activeSlide.id === 'g1_n45_s09_sense_apples' && stageIdx === 0) {
      return {
        primaryLabel: 'انتقل لكتابة 5',
        primaryMode: 'continue' as const,
        primaryDisabled: tappedIndices.length < 5,
      };
    }
    if (activeSlide.id === 'g1_n45_s10_home_set4' || activeSlide.id === 'g1_n45_s11_home_set5') {
      return { primaryLabel: 'تحقّق', primaryMode: 'check' as const, primaryDisabled: false };
    }
    return {
      primaryLabel: 'تحقّق',
      primaryMode: 'check' as const,
      primaryDisabled: pickedChoice === null,
    };
  }, [activeSlide.id, hasInk, pickedChoice, slideIdx, solved, stageIdx, tappedIndices.length]);

  const renderSlideBody = () => {
    switch (activeSlide.id) {
      case 'g1_n45_s01_explore_yellow':
      case 'g1_n45_s02_explore_red': {
        const targetColor = activeSlide.id === 'g1_n45_s01_explore_yellow' ? 'yellow' : 'red';
        const targetCount = targetColor === 'yellow' ? 4 : 5;
        return (
          <StagedProblem
            activeStageIndex={stageIdx}
            stages={[
              {
                id: 'gather',
                label: 'نقل الأزهار',
                completedSummary: (
                  <span>
                    وضعت <BidiNumber value={targetCount} /> أزهار في المزهرية.
                  </span>
                ),
                content: (
                  <div className="flex w-full max-w-2xl flex-col items-center gap-3">
                    <div className="grid w-full grid-cols-3 gap-2 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-3 sm:grid-cols-5">
                      {GARDEN_FLOWERS.map((fl) => {
                        const isPlaced = placedIds.includes(fl.id);
                        return (
                          <DraggableItem
                            key={fl.id}
                            id={fl.id}
                            placed={isPlaced}
                            selected={selectedFlowerId === fl.id}
                            ariaLabel={
                              fl.color === 'yellow'
                                ? 'زهرة صفراء — اسحب أو اضغط لنقلها'
                                : 'زهرة حمراء — اسحب أو اضغط لنقلها'
                            }
                            onSelect={(id) => {
                              setSelectedFlowerId((prev) => (prev === id ? null : id));
                            }}
                            onDropOnZone={(id, zone) => {
                              if (zone === 'vase') {
                                tryPlaceFlower(id, targetColor, targetCount);
                              }
                            }}
                            className="g1n3-flower-item flex-col"
                          >
                            <FlowerSvg color={fl.color} />
                          </DraggableItem>
                        );
                      })}
                    </div>

                    <DropZone
                      id="g1n3-vase-drop"
                      zoneId="vase"
                      active={Boolean(selectedFlowerId)}
                      filled={placedIds.length >= targetCount}
                      ariaLabel={`في المزهرية: ${placedIds.length} / ${targetCount} — اضغط لوضع الزهرة المختارة`}
                      onPlaceHere={() => {
                        if (selectedFlowerId) {
                          tryPlaceFlower(selectedFlowerId, targetColor, targetCount);
                        }
                      }}
                      className="w-full max-w-xs flex-col gap-1 py-2"
                    >
                      <VaseSvg count={placedIds.length} color={targetColor} />
                      <span className="text-[length:var(--text-xs)] font-extrabold text-[var(--ink-dark)]">
                        في المزهرية: <BidiNumber value={`${placedIds.length} / ${targetCount}`} />
                      </span>
                    </DropZone>
                  </div>
                ),
              },
              {
                id: 'choose-count',
                label: 'اختر العدد',
                content: (
                  <div className="flex flex-col items-center gap-3">
                    <VaseSvg count={targetCount} color={targetColor} />
                    <GuidedChoiceChips
                      options={[
                        { value: 3, word: 'ثلاثة' },
                        { value: 4, word: 'أربعة' },
                        { value: 5, word: 'خمسة' },
                      ]}
                      selectedValue={pickedChoice}
                      invalidValues={scaffolding.invalidValues}
                      correctValue={solved ? targetCount : null}
                      disabled={solved}
                      onSelect={(v) => setPickedChoice(Number(v))}
                    />
                  </div>
                ),
              },
            ]}
          />
        );
      }

      case 'g1_n45_s03_learn_4_cars':
      case 'g1_n45_s04_learn_5_bears':
      case 'g1_n45_s06_check_strawberries':
      case 'g1_n45_s07_check_pineapples':
      case 'g1_n45_s08_check_grapes': {
        const metaMap = {
          g1_n45_s03_learn_4_cars: { count: 4, tier: 'guided' as const, item: 'cars' as const },
          g1_n45_s04_learn_5_bears: { count: 5, tier: 'guided' as const, item: 'bears' as const },
          g1_n45_s06_check_strawberries: { count: 4, tier: 'faded' as const, item: 'strawberry' as const },
          g1_n45_s07_check_pineapples: { count: 5, tier: 'faded' as const, item: 'pineapple' as const },
          g1_n45_s08_check_grapes: { count: 4, tier: 'faded' as const, item: 'grape' as const },
        }[activeSlide.id];

        return (
          <StagedProblem
            activeStageIndex={stageIdx}
            stages={[
              {
                id: 'count',
                label: 'العدّ والاختيار',
                completedSummary: (
                  <span>
                    العدد الصحيح: <BidiNumber value={metaMap.count} />
                  </span>
                ),
                content: (
                  <div className="flex w-full max-w-xl flex-col items-center gap-3">
                    <div className="flex w-full flex-wrap items-center justify-center gap-2.5 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4 shadow-[var(--shadow-sm)]">
                      {Array.from({ length: metaMap.count }).map((_, idx) => {
                        const order = tappedIndices.indexOf(idx);
                        return (
                          <TapTarget
                            key={idx}
                            selected={order >= 0}
                            tone={order >= 0 ? 'correct' : 'neutral'}
                            aria-label={order >= 0 ? `عنصر مرقّم ${order + 1}` : 'اضغط لعد العنصر'}
                            onTap={() => {
                              setTappedIndices((prev) => {
                                const next = prev.includes(idx)
                                  ? prev.filter((x) => x !== idx)
                                  : [...prev, idx];
                                if (!muted) {
                                  grade1Audio.setMuted(false);
                                  grade1Audio.playStepHop(Math.max(1, next.length));
                                }
                                return next;
                              });
                            }}
                            className="relative flex-col p-2"
                          >
                            {metaMap.item === 'cars' ? (
                              <CarIllustrationSvg
                                color={idx % 2 === 0 ? 'red' : 'blue'}
                                countNum={order >= 0 ? order + 1 : 0}
                                className="h-12 w-16"
                              />
                            ) : metaMap.item === 'bears' ? (
                              <TeddyBearSvg />
                            ) : (
                              <FruitItemSvg kind={metaMap.item} />
                            )}
                            {order >= 0 && metaMap.item !== 'cars' ? (
                              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--action-primary)] text-[11px] font-black text-white">
                                <BidiNumber value={order + 1} />
                              </span>
                            ) : null}
                          </TapTarget>
                        );
                      })}
                    </div>

                    <GuidedChoiceChips
                      options={[
                        { value: 3, word: 'ثلاثة' },
                        { value: 4, word: 'أربعة' },
                        { value: 5, word: 'خمسة' },
                      ]}
                      selectedValue={pickedChoice}
                      invalidValues={scaffolding.invalidValues}
                      disabled={stageIdx > 0}
                      onSelect={(v) => setPickedChoice(Number(v))}
                    />
                  </div>
                ),
              },
              {
                id: 'write',
                label: `كتابة ${metaMap.count}`,
                content: (
                  <div className="flex flex-col items-center gap-2">
                    <DigitTracer
                      ref={tracerRef}
                      digit={metaMap.count}
                      tier={metaMap.tier}
                      onStrokeChange={(info) => setHasInk(info.hasInk)}
                    />
                  </div>
                ),
              },
            ]}
          />
        );
      }

      case 'g1_n45_s05_ant_talk': {
        const target = antRound === 0 ? 4 : 5;
        const word = target === 4 ? 'أَرْبَعَة' : 'خَمْسَة';
        return (
          <div className="flex w-full max-w-xl flex-col items-center gap-3">
            <div className="flex w-full flex-col items-center gap-2 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4 text-center shadow-[var(--shadow-sm)]">
              <AntTeacherSvg />
              <p className="text-[length:var(--text-lg)] font-extrabold text-[var(--ink-dark)]">
                تقول النملة: اختر العدد «{word}»
              </p>
              <TapTarget
                tone="neutral"
                aria-label="الاستماع لصوت النملة"
                onTap={() => {
                  if (!muted) {
                    grade1Audio.setMuted(false);
                    grade1Audio.speakArabic(`اختر العدد ${word}`);
                  }
                }}
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>اسمع النملة</span>
              </TapTarget>
            </div>
            <GuidedChoiceChips
              options={[
                { value: 3, word: 'ثلاثة' },
                { value: 4, word: 'أربعة' },
                { value: 5, word: 'خمسة' },
              ]}
              selectedValue={pickedChoice}
              invalidValues={scaffolding.invalidValues}
              correctValue={solved ? target : null}
              disabled={solved}
              onSelect={(v) => setPickedChoice(Number(v))}
            />
          </div>
        );
      }

      case 'g1_n45_s09_sense_apples':
        return (
          <StagedProblem
            activeStageIndex={stageIdx}
            stages={[
              {
                id: 'place-apples',
                label: 'ضع 5 تفاحات',
                completedSummary: 'وضعت 5 تفاحات خضراء (تفاحة على كل ورقة).',
                content: (
                  <div className="grid w-full max-w-xl grid-cols-3 gap-2.5 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4 sm:grid-cols-5">
                    {Array.from({ length: 5 }).map((_, idx) => {
                      const hasApple = tappedIndices.includes(idx);
                      return (
                        <TapTarget
                          key={idx}
                          selected={hasApple}
                          tone={hasApple ? 'correct' : 'neutral'}
                          aria-label={hasApple ? `ورقة ${idx + 1} عليها تفاحة` : `اضغط لوضع تفاحة على الورقة ${idx + 1}`}
                          onTap={() => {
                            if (hasApple) return;
                            const next = [...tappedIndices, idx];
                            setTappedIndices(next);
                            if (!muted) {
                              grade1Audio.setMuted(false);
                              grade1Audio.playStepHop(next.length);
                            }
                          }}
                          className="min-h-[82px] flex-col gap-1"
                        >
                          {hasApple ? (
                            <FruitItemSvg kind="greenApple" className="h-11 w-11" />
                          ) : (
                            <span className="text-[length:var(--text-xs)] font-extrabold text-[var(--ink-muted)]">
                              ورقة <BidiNumber value={idx + 1} />
                            </span>
                          )}
                        </TapTarget>
                      );
                    })}
                  </div>
                ),
              },
              {
                id: 'write-5',
                label: 'كتابة 5',
                content: (
                  <div className="flex flex-col items-center gap-2">
                    <DigitTracer
                      ref={tracerRef}
                      digit={5}
                      tier="faded"
                      onStrokeChange={(info) => setHasInk(info.hasInk)}
                    />
                  </div>
                ),
              },
            ]}
          />
        );

      case 'g1_n45_s10_home_set4':
      case 'g1_n45_s11_home_set5': {
        const target = activeSlide.id === 'g1_n45_s10_home_set4' ? 4 : 5;
        return (
          <div className="flex w-full max-w-xl flex-col items-center gap-3">
            <div className="flex min-h-[112px] w-full flex-wrap items-center justify-center gap-2 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4 shadow-[var(--shadow-sm)]">
              {trayCount === 0 ? (
                <span className="text-[length:var(--text-sm)] font-bold text-[var(--ink-muted)]">
                  الصينية فارغة — اضغط «أضف مكعبًا» لتكوين <BidiNumber value={target} />
                </span>
              ) : (
                Array.from({ length: trayCount }).map((_, idx) => (
                  <div key={idx} className="flex flex-col items-center">
                    <FruitItemSvg kind="cube" className="h-12 w-12" />
                    <span className="text-[length:var(--text-xs)] font-black text-[var(--action-primary)]">
                      <BidiNumber value={idx + 1} />
                    </span>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center gap-3">
              <TapTarget
                disabled={solved || trayCount <= 0}
                aria-label="إزالة مكعب"
                onTap={() => setTrayCount((c) => Math.max(0, c - 1))}
              >
                إزالة مكعب
              </TapTarget>
              <span className="rounded-[var(--radius-pill)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-3.5 py-1.5 text-[length:var(--text-lg)] font-black">
                <BidiNumber value={trayCount} />
              </span>
              <TapTarget
                tone="primary"
                disabled={solved || trayCount >= 6}
                aria-label="إضافة مكعب"
                onTap={() => {
                  const next = Math.min(6, trayCount + 1);
                  setTrayCount(next);
                  if (!muted) {
                    grade1Audio.setMuted(false);
                    grade1Audio.playStepHop(next);
                  }
                }}
              >
                أضف مكعبًا
              </TapTarget>
            </div>

            {solved && target === 5 ? (
              <div className="flex items-center gap-2 rounded-[var(--radius-md)] border-2 border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)] px-3.5 py-2 text-[length:var(--text-sm)] font-bold text-[var(--answer-correct-ink)]">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>المقارنة: المجموعة الثانية (5) تزيد عن الأولى (4) بمكعب واحد!</span>
              </div>
            ) : null}
          </div>
        );
      }
    }
  };

  return (
    <LessonPlayer
      hostId="g1-numbers45-view"
      domPrefix="g1n3"
      ariaLabel="الدرس الثالث للصف الأول الأساسي: العددان 4، 5"
      lessonTitle="الدرس الثالث: العددان 4، 5"
      g1LessonKey="u0Lesson3"
      progressLabel="تقدّم درس العددان 4، 5"
      slides={U0_LESSON3_SLIDES}
      currentIndex={slideIdx}
      completedIds={completedSlides}
      isComplete={isComplete}
      completionSubtitle="أحسنت! أتقنت عدّ وقراءة وكتابة العددين 4 و5."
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
