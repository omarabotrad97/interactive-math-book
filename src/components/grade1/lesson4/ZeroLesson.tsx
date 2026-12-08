import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useErrorScaffolding } from '../../../hooks';
import { grade1Audio } from '../../../services/grade1Audio';
import { useBookStore } from '../../../stores/useBookStore';
import { CountScaffoldStage } from '../../lesson/CountScaffoldStage';
import { DigitTracer, type DigitTracerHandle } from '../../lesson/DigitTracer';
import type { FeedbackTone } from '../../lesson/FeedbackPanel';
import { GuidedChoiceChips } from '../../lesson/GuidedChoiceChips';
import { LessonPlayer, type LessonPlayerSlideMeta } from '../../lesson/LessonPlayer';
import { StagedProblem } from '../../lesson/StagedProblem';
import { TapTarget } from '../../lesson/TapTarget';
import { BidiNumber } from '../../ui/BidiNumber';
import {
  AppleSvg,
  BirdcageSvg,
  CozyRoomSvg,
  EmptyBackpackSvg,
  FishbowlSvg,
  OrangeBowlSvg,
  PeachBranchSvg,
  WovenBasketSvg,
} from './ZeroArtSvg';

export const U0_LESSON4_SLIDES: readonly LessonPlayerSlideMeta[] = [
  {
    id: 'l4_warmup_remove',
    title: 'تهيئة: إفراغ الطبق حتى الصفر',
    prompt: 'اضغط على كل تفاحة لنقلها إلى السلة حتى يصبح الطبق فارغًا:',
    kind: 'warmup',
  },
  {
    id: 'l4_explore_basket',
    title: 'أستكشف: كم تفاحة في السلة؟',
    prompt: 'أَسْتَكْشِفُ: كَمْ تُفّاحَةً في السَّلَّةِ؟',
    kind: 'explore',
  },
  {
    id: 'l4_learn_cages_3to0',
    title: 'أتعلم: قفص العصافير',
    prompt: 'أَتَعَلَّمُ: نَعُدُّ الْعَصافيرَ في الْقَفَصِ كُلَّما طارَ عُصْفورٌ:',
    kind: 'learn',
  },
  {
    id: 'l4_learn_write_zero_guided',
    title: 'أتعلم: كتابة العدد 0',
    prompt: 'أَتَعَلَّمُ: أُمَرِّرُ قَلَمي لِكِتابَةِ الْعَدَدِ صِفْرٍ (0):',
    kind: 'learn',
  },
  {
    id: 'l4_talk_two_balls',
    title: 'أتحدث: في وعاء كرتان',
    prompt: 'أَتَحَدَّثُ: في وِعاءٍ كُرَتانِ، كَيْفَ أَجْعَلُ عَدَدَهُما صِفْرًا؟',
    kind: 'talk',
  },
  {
    id: 'l4_contrast_zero_vs_group',
    title: 'تمييز: الصفر مقابل المجموعات الأخرى',
    prompt: 'أَيُّ سَلَّةٍ عَدَدُ ما فيها صِفْرٌ (0)؟ اضْغَطْ عَلَيْها:',
    kind: 'explore',
  },
  {
    id: 'l4_check_ex1_oranges_zero',
    title: 'أتحقق من فهمي 1: وعاء البرتقال الفارغ',
    prompt: 'تمرين 1: أَعُدُّ حَبّاتِ الْبُرْتُقالِ، وَأَكْتُبُ الْعَدَدَ، ثُمَّ أَقْرَأُهُ:',
    kind: 'check',
  },
  {
    id: 'l4_check_ex2_oranges_four',
    title: 'أتحقق من فهمي 2: وعاء البرتقال الممتلئ',
    prompt: 'تمرين 2: أَعُدُّ حَبّاتِ الْبُرْتُقالِ، وَأَكْتُبُ الْعَدَدَ، ثُمَّ أَقْرَأُهُ:',
    kind: 'check',
  },
  {
    id: 'l4_check_ex3_fish_one',
    title: 'أتحقق من فهمي 3: حوض السمكة الواحدة',
    prompt: 'تمرين 3: أَعُدُّ السَّمَكاتِ، وَأَكْتُبُ الْعَدَدَ، ثُمَّ أَقْرَأُهُ:',
    kind: 'check',
  },
  {
    id: 'l4_check_ex4_fish_zero',
    title: 'أتحقق من فهمي 4: حوض السمك الفارغ',
    prompt: 'تمرين 4: أَعُدُّ السَّمَكاتِ، وَأَكْتُبُ الْعَدَدَ، ثُمَّ أَقْرَأُهُ:',
    kind: 'check',
  },
  {
    id: 'l4_solve_peaches_branches',
    title: 'أحل المسألة: حبات الخوخ على الأغصان',
    prompt: 'أَحُلُّ الْمَسْأَلَةَ (س 5): كَمْ حَبَّةَ خَوْخٍ عَلى كُلِّ غُصْنٍ؟',
    kind: 'problem',
  },
  {
    id: 'l4_exit_mastery',
    title: 'تذكرة الإتقان المستقل',
    prompt: 'تحقّق بمفردك: كم قلماً في الحقيبة الفارغة على الطاولة؟',
    kind: 'exit',
    noHints: true,
  },
  {
    id: 'l4_home_activity',
    title: 'النشاط المنزلي والختام',
    prompt: 'نَشاطٌ مَنْزِلِيٌّ: أَسْأَلُ أُسْرَتي أَسْئِلَةً إِجابَتُها صِفْرٌ (0):',
    kind: 'home',
  },
];

const PEACH_BRANCHES = [
  { id: 'b1', label: 'الغصن 1', count: 1, choices: [0, 1, 2, 3] },
  { id: 'b2', label: 'الغصن 2', count: 0, choices: [0, 1, 2, 3] },
  { id: 'b3', label: 'الغصن 3', count: 2, choices: [0, 1, 2, 4] },
  { id: 'b4', label: 'الغصن 4', count: 5, choices: [0, 2, 4, 5] },
] as const;

const HOME_QUESTIONS = [
  { id: 'lions', prompt: 'ما عَدَدُ الأُسودِ في بَيْتِنا؟', target: 0 },
  { id: 'elephants', prompt: 'ما عَدَدُ الْفِيَلَةِ في غُرْفَتِنا؟', target: 0 },
] as const;

const TALK_RULES = [
  { id: 'add', label: 'أضيف كرة ثالثة إلى الوعاء', correct: false },
  { id: 'remove_all', label: 'أُخرج الكرتين كلتيهما فيصبح العدد 0', correct: true },
  { id: 'leave_one', label: 'أترك كرة واحدة داخل الوعاء', correct: false },
] as const;

export interface ZeroLessonProps {
  initialSlideIndex?: number;
  onExit: () => void;
  onSlideChange?: (index: number) => void;
}

/**
 * 100% Native React Grade 1 Unit 0 Lesson 4 (العدد صفر — 13 slides, pp. 14-15):
 * - Built on `LessonPlayer`, `StagedProblem`, `CountScaffoldStage`, `DigitTracer`,
 *   `useErrorScaffolding` (with strict `noHints: true` on Slide 12 Exit Ticket),
 *   and `ZeroArtSvg` (zero emoji, zero legacy JS).
 */
export function ZeroLesson({ initialSlideIndex = 0, onExit, onSlideChange }: ZeroLessonProps) {
  const book = useBookStore((s) => s.book);
  const setBookState = useBookStore((s) => s.setBookState);
  const muted = book.muted;

  const [slideIdx, setSlideIdx] = useState(() =>
    Math.max(0, Math.min(U0_LESSON4_SLIDES.length - 1, initialSlideIndex)),
  );
  useEffect(() => {
    const clamped = Math.max(0, Math.min(U0_LESSON4_SLIDES.length - 1, initialSlideIndex));
    setSlideIdx(clamped);
  }, [initialSlideIndex]);
  const [isComplete, setIsComplete] = useState(false);

  // Per-slide interactive states
  const [feedbackTone, setFeedbackTone] = useState<FeedbackTone>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [solved, setSolved] = useState(false);

  // S1 warmup: remaining apples on plate (2 -> 1 -> 0)
  const [plateApples, setPlateApples] = useState(2);
  // S3 cages countdown (3 -> 2 -> 1 -> 0)
  const [cageBirds, setCageBirds] = useState(3);
  // S5 talk: stage 0 = remove 2 balls, stage 1 = choose rule
  const [talkStage, setTalkStage] = useState(0);
  const [bowlBalls, setBowlBalls] = useState(2);
  const [selectedRule, setSelectedRule] = useState<string | null>(null);
  // S6 contrast: selected basket
  const [contrastPick, setContrastPick] = useState<string | null>(null);
  // S2, S7..S10, S11, S12 count value + optional write stage
  const [countVal, setCountVal] = useState(0);
  const [checkStage, setCheckStage] = useState(0); // 0 = count, 1 = write
  const [tappedOranges, setTappedOranges] = useState<number[]>([]);
  // S11 branches (0..3)
  const [branchIdx, setBranchIdx] = useState(0);
  // S13 home activity (stage 0: 2 questions, stage 1: independent write 0)
  const [homeStage, setHomeStage] = useState(0);
  const [homeQIdx, setHomeQIdx] = useState(0);
  const [hasInk, setHasInk] = useState(false);

  const tracerRef = useRef<DigitTracerHandle | null>(null);
  const activeSlide = U0_LESSON4_SLIDES[slideIdx];
  const isExitTicket = Boolean(activeSlide?.noHints);

  const scaffolding = useErrorScaffolding({ noHints: isExitTicket });

  const completedSlides = useMemo(
    () => book.grade1?.u0Lesson4?.completedSlides ?? [],
    [book.grade1?.u0Lesson4?.completedSlides],
  );

  // Persist current slide index into useBookStore
  useEffect(() => {
    setBookState((prev) => {
      const existing = prev.grade1?.u0Lesson4 ?? {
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
          lastActiveLesson: 'u0Lesson4',
          u0Lesson4: {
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
        const existing = prev.grade1?.u0Lesson4 ?? {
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
            lastActiveLesson: 'u0Lesson4',
            u0Lesson4: {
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

  // Reset per-slide interactive state when switching slides
  useEffect(() => {
    setFeedbackTone('idle');
    setFeedbackMessage('');
    setSolved(false);
    setPlateApples(2);
    setCageBirds(3);
    setTalkStage(0);
    setBowlBalls(2);
    setSelectedRule(null);
    setContrastPick(null);
    setCountVal(0);
    setCheckStage(0);
    setTappedOranges([]);
    setBranchIdx(0);
    setHomeStage(0);
    setHomeQIdx(0);
    setHasInk(false);
    scaffolding.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slideIdx]);

  const goToSlide = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(U0_LESSON4_SLIDES.length - 1, next));
      setSlideIdx(clamped);
      onSlideChange?.(clamped);
    },
    [onSlideChange],
  );

  const advanceOrFinish = useCallback(() => {
    if (slideIdx < U0_LESSON4_SLIDES.length - 1) {
      goToSlide(slideIdx + 1);
    } else {
      setIsComplete(true);
    }
  }, [goToSlide, slideIdx]);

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
    (expected: number, hint1: string, hint2: string) => {
      if (!muted) {
        grade1Audio.setMuted(false);
        grade1Audio.playGentleHintCue();
      }
      if (isExitTicket) {
        // Strict noHints: true exit ticket — no helper, no guided choices, data-tone="error"
        scaffolding.recordError({ invalidValue: countVal });
        setFeedbackTone('error');
        setFeedbackMessage('تحقّق من الإجابة وحاول مرة أخرى بمفردك.');
        return;
      }
      const { level } = scaffolding.recordError({ invalidValue: countVal });
      setFeedbackTone('hint');
      setFeedbackMessage(level === 1 ? hint1 : hint2);
      void expected;
    },
    [countVal, isExitTicket, muted, scaffolding],
  );

  const evaluateTracerAndHandle = useCallback(
    (onPass: () => void) => {
      const res = tracerRef.current?.evaluate();
      if (!res) return;
      if (res.ok) {
        onPass();
      } else {
        if (!muted) {
          grade1Audio.setMuted(false);
          grade1Audio.playGentleHintCue();
        }
        setFeedbackTone('hint');
        setFeedbackMessage(res.message);
      }
    },
    [muted],
  );

  // Unified single primary button handler for EVERY slide
  const handlePrimaryAction = useCallback(() => {
    if (solved) {
      advanceOrFinish();
      return;
    }

    switch (activeSlide.id) {
      case 'l4_warmup_remove': {
        if (plateApples > 0) {
          const next = plateApples - 1;
          setPlateApples(next);
          if (!muted) {
            grade1Audio.setMuted(false);
            grade1Audio.playStepHop(3 - next);
          }
          if (next === 0) {
            celebrateSlide('رائع! أفرغنا الطبق تمامًا؛ عدد التفاحات عليه الآن صِفْرٌ (0).');
          } else {
            setFeedbackTone('info');
            setFeedbackMessage('بقيت تفاحة واحدة على الطبق. انقلها إلى السلة أيضًا!');
          }
        }
        return;
      }

      case 'l4_explore_basket': {
        if (countVal === 0) {
          celebrateSlide('أحسنت! السلة فارغة، إذن عدد التفاحات فيها صِفْرٌ (0).');
        } else {
          handleWrongCount(
            0,
            'انظر داخل السلة جيدًا: لا توجد أي تفاحة فيها، إذن العدد صِفْرٌ (0).',
            'استعن بالمقارنة أعلاه واختر العدد 0 من البطاقات.',
          );
        }
        return;
      }

      case 'l4_learn_cages_3to0': {
        if (cageBirds > 0) {
          const next = cageBirds - 1;
          setCageBirds(next);
          if (!muted) {
            grade1Audio.setMuted(false);
            grade1Audio.playStepHop(4 - next);
          }
          if (next === 0) {
            celebrateSlide('طار آخر عصفور! القفص فارغ الآن، وعدد العصافير فيه صِفْرٌ (0).');
          } else {
            setFeedbackTone('info');
            setFeedbackMessage(`بقي في القفص ${next} ${next === 1 ? 'عصفور واحد' : 'عصفوران'}.`);
          }
        }
        return;
      }

      case 'l4_learn_write_zero_guided': {
        evaluateTracerAndHandle(() =>
          celebrateSlide('أحسنت! كتبت العدد صِفْرًا (0) بشكل بيضوي صحيح وواضح.'),
        );
        return;
      }

      case 'l4_talk_two_balls': {
        if (talkStage === 0) {
          if (bowlBalls > 0) {
            const next = bowlBalls - 1;
            setBowlBalls(next);
            if (!muted) {
              grade1Audio.setMuted(false);
              grade1Audio.playStepHop(3 - next);
            }
            if (next === 0) {
              setTalkStage(1);
              setFeedbackTone('info');
              setFeedbackMessage('أصبح الوعاء فارغًا (0)! اختر الآن الجملة التي تشرح كيف فعلنا ذلك.');
            }
          }
          return;
        }
        const chosen = TALK_RULES.find((r) => r.id === selectedRule);
        if (!chosen) return;
        if (chosen.correct) {
          celebrateSlide('ممتاز! عندما نُخرج الكرتين كلتيهما يصبح عدد الكرات في الوعاء صِفْرًا (0).');
        } else {
          if (!muted) {
            grade1Audio.setMuted(false);
            grade1Audio.playGentleHintCue();
          }
          setFeedbackTone('hint');
          setFeedbackMessage('تذكّر: الصفر يعني عدم وجود أي كرة داخل الوعاء. جرّب خيارًا آخر.');
        }
        return;
      }

      case 'l4_contrast_zero_vs_group': {
        if (!contrastPick) return;
        if (contrastPick === 'c0') {
          celebrateSlide('صحيح! السلة الفارغة هي التي تمثل العدد صِفْرًا (0).');
        } else {
          if (!muted) {
            grade1Audio.setMuted(false);
            grade1Audio.playGentleHintCue();
          }
          setFeedbackTone('hint');
          setFeedbackMessage('هذه السلة تحتوي على ثمار. ابحث عن السلة الفارغة تمامًا!');
        }
        return;
      }

      case 'l4_check_ex1_oranges_zero':
      case 'l4_check_ex2_oranges_four':
      case 'l4_check_ex3_fish_one':
      case 'l4_check_ex4_fish_zero': {
        const expectedMap: Record<string, number> = {
          l4_check_ex1_oranges_zero: 0,
          l4_check_ex2_oranges_four: 4,
          l4_check_ex3_fish_one: 1,
          l4_check_ex4_fish_zero: 0,
        };
        const target = expectedMap[activeSlide.id];
        if (checkStage === 0) {
          if (countVal === target) {
            if (!muted) {
              grade1Audio.setMuted(false);
              grade1Audio.playSuccessChime();
            }
            setCheckStage(1);
            setHasInk(false);
            setFeedbackTone('correct');
            setFeedbackMessage(`ممتاز! العدد هو ${target}. والآن اكتب العدد ${target} على اللوحة.`);
          } else {
            handleWrongCount(
              target,
              target === 0
                ? 'انظر جيدًا: لا توجد عناصر هنا، إذن العدد صِفْرٌ (0).'
                : `انظر إلى الأرقام الظاهرة على العناصر وعدّها حتى ${target}.`,
              'اختر العدد الصحيح من البطاقات الإرشادية أدناه.',
            );
          }
        } else {
          evaluateTracerAndHandle(() =>
            celebrateSlide(`رائع! عدَدْتَ وكتبت العدد ${target} بنجاح.`),
          );
        }
        return;
      }

      case 'l4_solve_peaches_branches': {
        const br = PEACH_BRANCHES[branchIdx];
        if (countVal === br.count) {
          if (branchIdx < PEACH_BRANCHES.length - 1) {
            if (!muted) {
              grade1Audio.setMuted(false);
              grade1Audio.playSuccessChime();
            }
            setBranchIdx((b) => b + 1);
            setCountVal(0);
            scaffolding.reset();
            setFeedbackTone('correct');
            setFeedbackMessage(`أحسنت! على ${br.label} يوجد ${br.count}. لننتقل إلى الغصن التالي.`);
          } else {
            celebrateSlide('رائع! أكملت عدّ حبات الخوخ على جميع الأغصان الأربعة (1، 0، 2، 5).');
          }
        } else {
          handleWrongCount(
            br.count,
            br.count === 0
              ? 'هذا الغصن خالٍ من حبات الخوخ، إذن العدد صِفْرٌ (0).'
              : `عدّ حبات الخوخ المرقّمة على ${br.label}.`,
            'اختر العدد الصحيح من البطاقات الإرشادية.',
          );
        }
        return;
      }

      case 'l4_exit_mastery': {
        if (countVal === 0) {
          celebrateSlide('أحسنت! أجبت بمفردك بدقة: عدد الأقلام في الحقيبة الفارغة هو صِفْرٌ (0).');
        } else {
          handleWrongCount(0, '', '');
        }
        return;
      }

      case 'l4_home_activity': {
        if (homeStage === 0) {
          if (countVal === 0) {
            if (homeQIdx < HOME_QUESTIONS.length - 1) {
              if (!muted) {
                grade1Audio.setMuted(false);
                grade1Audio.playSuccessChime();
              }
              setHomeQIdx((q) => q + 1);
              setCountVal(0);
              scaffolding.reset();
              setFeedbackTone('correct');
              setFeedbackMessage('صحيح! لا توجد أسود في بيتنا، فالعدد صِفْرٌ (0). جرب السؤال التالي!');
            } else {
              if (!muted) {
                grade1Audio.setMuted(false);
                grade1Audio.playSuccessChime();
              }
              setHomeStage(1);
              setHasInk(false);
              setFeedbackTone('correct');
              setFeedbackMessage('ممتاز! والآن اكتب العدد صِفْرًا (0) بمفردك في ختام الدرس.');
            }
          } else {
            handleWrongCount(
              0,
              'هل يوجد هذا الحيوان داخل البيت؟ لا، إذن العدد صِفْرٌ (0).',
              'اختر العدد 0 من البطاقات.',
            );
          }
        } else {
          evaluateTracerAndHandle(() =>
            celebrateSlide('أحسنت! أتممت درس العدد صفر بالكامل بنجاح.'),
          );
        }
        return;
      }
    }
  }, [
    activeSlide.id,
    advanceOrFinish,
    bowlBalls,
    branchIdx,
    cageBirds,
    celebrateSlide,
    checkStage,
    contrastPick,
    countVal,
    evaluateTracerAndHandle,
    handleWrongCount,
    homeQIdx,
    homeStage,
    muted,
    plateApples,
    scaffolding,
    selectedRule,
    solved,
    talkStage,
  ]);

  // Compute primary button label, mode, and disabled state
  const { primaryLabel, primaryMode, primaryDisabled } = useMemo(() => {
    if (solved) {
      return {
        primaryLabel: slideIdx < U0_LESSON4_SLIDES.length - 1 ? 'متابعة' : 'إنهاء الدرس',
        primaryMode: 'continue' as const,
        primaryDisabled: false,
      };
    }
    if (activeSlide.id === 'l4_warmup_remove') {
      return {
        primaryLabel: plateApples === 2 ? 'انقل التفاحة الأولى' : 'انقل التفاحة الثانية',
        primaryMode: 'continue' as const,
        primaryDisabled: false,
      };
    }
    if (activeSlide.id === 'l4_learn_cages_3to0') {
      return {
        primaryLabel: 'أطلق عصفورًا',
        primaryMode: 'continue' as const,
        primaryDisabled: false,
      };
    }
    if (activeSlide.id === 'l4_talk_two_balls' && talkStage === 0) {
      return {
        primaryLabel: 'أخرج كرة من الوعاء',
        primaryMode: 'continue' as const,
        primaryDisabled: false,
      };
    }
    const isWriteStep =
      activeSlide.id === 'l4_learn_write_zero_guided' ||
      (checkStage === 1 &&
        [
          'l4_check_ex1_oranges_zero',
          'l4_check_ex2_oranges_four',
          'l4_check_ex3_fish_one',
          'l4_check_ex4_fish_zero',
        ].includes(activeSlide.id)) ||
      (activeSlide.id === 'l4_home_activity' && homeStage === 1);

    if (isWriteStep) {
      return {
        primaryLabel: 'تحقّق من الكتابة',
        primaryMode: 'check' as const,
        primaryDisabled: !hasInk,
      };
    }
    if (activeSlide.id === 'l4_talk_two_balls' && talkStage === 1) {
      return {
        primaryLabel: 'تحقّق',
        primaryMode: 'check' as const,
        primaryDisabled: !selectedRule,
      };
    }
    if (activeSlide.id === 'l4_contrast_zero_vs_group') {
      return {
        primaryLabel: 'تحقّق',
        primaryMode: 'check' as const,
        primaryDisabled: !contrastPick,
      };
    }
    return {
      primaryLabel: 'تحقّق',
      primaryMode: 'check' as const,
      primaryDisabled: false,
    };
  }, [
    activeSlide.id,
    checkStage,
    contrastPick,
    hasInk,
    homeStage,
    plateApples,
    selectedRule,
    slideIdx,
    solved,
    talkStage,
  ]);

  const renderSlideBody = () => {
    switch (activeSlide.id) {
      case 'l4_warmup_remove':
        return (
          <div className="flex w-full max-w-xl flex-col items-center gap-3 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4 shadow-[var(--shadow-sm)]">
            <div className="flex w-full items-center justify-around gap-3">
              <div className="flex flex-col items-center gap-1.5">
                <span className="text-[length:var(--text-xs)] font-extrabold text-[var(--ink-muted)]">
                  الطبق (<BidiNumber value={plateApples} />)
                </span>
                <div className="flex min-h-[86px] min-w-[132px] items-center justify-center gap-2 rounded-full border-2 border-[var(--border-neutral)] bg-[var(--canvas-desk)] px-4 py-2">
                  {plateApples === 0 ? (
                    <span className="text-[length:var(--text-base)] font-black text-[var(--action-primary)]">
                      فارغ (<BidiNumber value={0} />)
                    </span>
                  ) : (
                    Array.from({ length: plateApples }).map((_, idx) => (
                      <TapTarget
                        key={idx}
                        aria-label="نقل التفاحة إلى السلة"
                        onTap={handlePrimaryAction}
                        className="border-0 bg-transparent p-1 shadow-none"
                      >
                        <AppleSvg className="h-12 w-12" />
                      </TapTarget>
                    ))
                  )}
                </div>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-[length:var(--text-xs)] font-extrabold text-[var(--ink-muted)]">
                  السلة (<BidiNumber value={2 - plateApples} />)
                </span>
                <WovenBasketSvg itemKind="apples" count={2 - plateApples} className="h-24 w-32" />
              </div>
            </div>
          </div>
        );

      case 'l4_explore_basket':
        return (
          <div className="flex w-full max-w-xl flex-col items-center gap-3">
            <div className="flex w-full items-center justify-center rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4 shadow-[var(--shadow-sm)]">
              <WovenBasketSvg itemKind="empty" count={0} />
            </div>
            <CountScaffoldStage
              id="l4_explore_basket"
              value={countVal}
              min={0}
              max={5}
              locked={solved}
              onChange={setCountVal}
              scaffolding={scaffolding}
              helperTitle="قارن: السلة الفارغة عدد ما فيها صِفْرٌ (0)."
              guidedChoices={[0, 1, 2, 3]}
              correctValue={solved ? 0 : null}
            />
          </div>
        );

      case 'l4_learn_cages_3to0':
        return (
          <div className="flex w-full max-w-xl flex-col items-center gap-3 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4 shadow-[var(--shadow-sm)]">
            <BirdcageSvg birdCount={cageBirds} />
            <div className="flex items-center gap-2 rounded-[var(--radius-pill)] border-2 border-[var(--answer-selected-border)] bg-[var(--answer-selected-bg)] px-4 py-1.5 text-[length:var(--text-lg)] font-black text-[var(--answer-selected-ink)]">
              <span>العصافير داخل القفص:</span>
              <BidiNumber value={cageBirds} />
            </div>
          </div>
        );

      case 'l4_learn_write_zero_guided':
        return (
          <div className="flex w-full flex-col items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--border-neutral)] bg-[var(--surface-card)] px-4 py-1.5 text-[length:var(--text-base)] font-black text-[var(--ink-dark)]">
              <BidiNumber value={0} />
              <span>صِفْرٌ — ابدأ من النقطة الزرقاء عكس عقارب الساعة</span>
            </div>
            <DigitTracer
              ref={tracerRef}
              digit="0"
              tier="guided"
              onStrokeChange={(info) => setHasInk(info.hasInk)}
            />
          </div>
        );

      case 'l4_talk_two_balls':
        return (
          <StagedProblem
            activeStageIndex={talkStage}
            stages={[
              {
                id: 'empty-bowl',
                label: 'أُفرغ الوعاء',
                completedSummary: 'أفرغنا الوعاء من الكرتين فأصبح العدد 0.',
                content: (
                  <div className="flex flex-col items-center gap-3 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4">
                    <div className="flex min-h-[84px] min-w-[160px] items-center justify-center gap-3 rounded-b-3xl border-2 border-[var(--action-info-border)] bg-[var(--action-info-wash)] px-6 py-3">
                      {Array.from({ length: bowlBalls }).map((_, idx) => (
                        <TapTarget
                          key={idx}
                          aria-label={`إخراج الكرة ${idx + 1}`}
                          onTap={handlePrimaryAction}
                          className="h-12 w-12 rounded-full border-2 border-[#1b4d66] bg-[#ef8c24] p-0"
                        >
                          <span className="sr-only">كرة</span>
                        </TapTarget>
                      ))}
                    </div>
                    <p className="text-[length:var(--text-sm)] font-bold text-[var(--ink-muted)]">
                      عدد الكرات في الوعاء الآن: <BidiNumber value={bowlBalls} />
                    </p>
                  </div>
                ),
              },
              {
                id: 'choose-rule',
                label: 'أشرح القاعدة',
                content: (
                  <div className="flex w-full max-w-xl flex-col gap-2">
                    {TALK_RULES.map((rule) => (
                      <TapTarget
                        key={rule.id}
                        size="lg"
                        selected={selectedRule === rule.id}
                        tone={
                          solved && rule.correct
                            ? 'correct'
                            : selectedRule === rule.id
                              ? 'neutral'
                              : 'neutral'
                        }
                        disabled={solved}
                        onTap={() => setSelectedRule(rule.id)}
                        className="w-full justify-start text-start"
                      >
                        {solved && rule.correct ? (
                          <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                        ) : null}
                        <span>{rule.label}</span>
                      </TapTarget>
                    ))}
                  </div>
                ),
              },
            ]}
          />
        );

      case 'l4_contrast_zero_vs_group':
        return (
          <div className="grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-3">
            {[
              { id: 'c2', kind: 'apples' as const, count: 2, label: 'سلّة فيها تفاحتان' },
              { id: 'c0', kind: 'empty' as const, count: 0, label: 'سلّة فارغة' },
              { id: 'c3', kind: 'oranges' as const, count: 3, label: 'سلّة فيها ثلاث برتقالات' },
            ].map((item) => (
              <TapTarget
                key={item.id}
                size="lg"
                selected={contrastPick === item.id}
                tone={solved && item.id === 'c0' ? 'correct' : 'neutral'}
                disabled={solved}
                aria-label={item.label}
                onTap={() => setContrastPick(item.id)}
                className="flex-col gap-2 p-3"
              >
                <WovenBasketSvg itemKind={item.kind} count={item.count} className="h-24 w-32" />
                <span className="text-[length:var(--text-xs)] font-extrabold">{item.label}</span>
              </TapTarget>
            ))}
          </div>
        );

      case 'l4_check_ex1_oranges_zero':
      case 'l4_check_ex2_oranges_four':
      case 'l4_check_ex3_fish_one':
      case 'l4_check_ex4_fish_zero': {
        const cfg = {
          l4_check_ex1_oranges_zero: { kind: 'oranges' as const, count: 0, choices: [0, 1, 2, 4] },
          l4_check_ex2_oranges_four: { kind: 'oranges' as const, count: 4, choices: [0, 2, 3, 4] },
          l4_check_ex3_fish_one: { kind: 'fish' as const, count: 1, choices: [0, 1, 2, 3] },
          l4_check_ex4_fish_zero: { kind: 'fish' as const, count: 0, choices: [0, 1, 2, 3] },
        }[activeSlide.id];

        return (
          <StagedProblem
            activeStageIndex={checkStage}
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
                  <div className="flex flex-col items-center gap-3">
                    <div className="flex w-full max-w-md items-center justify-center rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-3 shadow-[var(--shadow-sm)]">
                      {cfg.kind === 'oranges' ? (
                        <OrangeBowlSvg
                          count={cfg.count}
                          tappedIndices={tappedOranges}
                          showNumbers={scaffolding.helperOpen}
                          onTapItem={(idx) => {
                            setTappedOranges((prev) => {
                              const next = prev.includes(idx)
                                ? prev.filter((x) => x !== idx)
                                : [...prev, idx];
                              setCountVal(next.length);
                              if (!muted) {
                                grade1Audio.setMuted(false);
                                grade1Audio.playStepHop(Math.max(1, next.length));
                              }
                              return next;
                            });
                          }}
                        />
                      ) : (
                        <FishbowlSvg count={cfg.count} showNumbers={scaffolding.helperOpen} />
                      )}
                    </div>
                    <CountScaffoldStage
                      id={activeSlide.id}
                      value={countVal}
                      min={0}
                      max={5}
                      locked={checkStage > 0}
                      onChange={setCountVal}
                      scaffolding={scaffolding}
                      helperTitle={
                        cfg.count === 0
                          ? 'التحقق البصري: الوعاء فارغ = 0.'
                          : `شاهد الترقيم على العناصر وعدّها حتى ${cfg.count}.`
                      }
                      guidedChoices={cfg.choices}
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
                      tier="faded"
                      onStrokeChange={(info) => setHasInk(info.hasInk)}
                    />
                  </div>
                ),
              },
            ]}
          />
        );
      }

      case 'l4_solve_peaches_branches': {
        const br = PEACH_BRANCHES[branchIdx];
        return (
          <StagedProblem
            activeStageIndex={branchIdx}
            stages={PEACH_BRANCHES.map((b) => ({
              id: b.id,
              label: b.label,
              completedSummary: (
                <span>
                  {b.label}: <BidiNumber value={b.count} />
                </span>
              ),
              content: (
                <div className="flex flex-col items-center gap-3">
                  <div className="flex w-full max-w-md flex-col items-center rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-3 shadow-[var(--shadow-sm)]">
                    <PeachBranchSvg count={br.count} showNumbers={scaffolding.helperOpen} />
                  </div>
                  <CountScaffoldStage
                    id={`l4_branch_${b.id}`}
                    value={countVal}
                    min={0}
                    max={6}
                    locked={solved}
                    onChange={setCountVal}
                    scaffolding={scaffolding}
                    helperTitle={
                      br.count === 0
                        ? `${br.label} فارغ لا يحمل خوخًا = 0.`
                        : `عدّ حبات الخوخ المرقّمة على ${br.label}.`
                    }
                    guidedChoices={br.choices}
                    correctValue={solved ? br.count : null}
                  />
                </div>
              ),
            }))}
          />
        );
      }

      case 'l4_exit_mastery':
        return (
          <div className="flex w-full max-w-xl flex-col items-center gap-3">
            <div className="flex w-full items-center justify-center rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4 shadow-[var(--shadow-sm)]">
              <EmptyBackpackSvg />
            </div>
            {/* Strict noHints: true mastery exit ticket */}
            <CountScaffoldStage
              id="l4_exit_mastery"
              value={countVal}
              min={0}
              max={5}
              locked={solved}
              onChange={setCountVal}
              scaffolding={scaffolding}
            />
          </div>
        );

      case 'l4_home_activity': {
        const hq = HOME_QUESTIONS[homeQIdx];
        return (
          <StagedProblem
            activeStageIndex={homeStage}
            stages={[
              {
                id: 'home-questions',
                label: 'أسئلة منزلية',
                completedSummary: 'أجبت بدقة: عدد الأسود والفيلة في بيتنا هو صِفْرٌ (0).',
                content: (
                  <div className="flex flex-col items-center gap-3">
                    <div className="flex w-full max-w-md flex-col items-center gap-2 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4 text-center shadow-[var(--shadow-sm)]">
                      <CozyRoomSvg />
                      <p className="text-[length:var(--text-lg)] font-extrabold text-[var(--ink-dark)]">
                        {hq.prompt}
                      </p>
                    </div>
                    <GuidedChoiceChips
                      options={[
                        { value: 0, word: 'صفر' },
                        { value: 1, word: 'واحد' },
                        { value: 2, word: 'اثنان' },
                      ]}
                      selectedValue={countVal}
                      invalidValues={scaffolding.invalidValues}
                      onSelect={(v) => setCountVal(Number(v))}
                    />
                  </div>
                ),
              },
              {
                id: 'home-write-0',
                label: 'كتابة 0 بمفردك',
                content: (
                  <div className="flex flex-col items-center gap-2">
                    <DigitTracer
                      ref={tracerRef}
                      digit="0"
                      tier="independent"
                      onStrokeChange={(info) => setHasInk(info.hasInk)}
                    />
                  </div>
                ),
              },
            ]}
          />
        );
      }
    }
  };

  return (
    <LessonPlayer
      hostId="g1-zero-view"
      domPrefix="g1n4"
      ariaLabel="الدرس الرابع للصف الأول الأساسي: العدد صفر"
      lessonTitle="الدرس الرابع: العدد صفر"
      g1LessonKey="u0Lesson4"
      progressLabel="تقدّم درس العدد صفر"
      slides={U0_LESSON4_SLIDES}
      currentIndex={slideIdx}
      completedIds={completedSlides}
      isComplete={isComplete}
      completionSubtitle="أحسنت! أتقنت قراءة وكتابة وتمييز العدد صِفْر (0)."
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
