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
import { AntTeacherSvg, FlowerSvg, FruitItemSvg } from '../lesson3/Numbers45ArtSvg';
import { BirdSpeciesSvg, ButterflySvg, ShellSvg, SpoonSvg } from './Numbers123ArtSvg';

export const U0_LESSON2_SLIDES: readonly LessonPlayerSlideMeta[] = [
  {
    id: 'g1_n123_s01_bf_yellow',
    title: 'أستكشف: الفراشة الصفراء',
    prompt: 'أوصل الفراشة الصفراء إلى زهرة:',
    kind: 'explore',
  },
  {
    id: 'g1_n123_s02_bf_blue',
    title: 'أستكشف: الفراشتان الزرقاوان',
    prompt: 'أوصل كل فراشة زرقاء إلى زهرة مختلفة:',
    kind: 'explore',
  },
  {
    id: 'g1_n123_s03_bf_red',
    title: 'أستكشف: الفراشات الحمراء الثلاث',
    prompt: 'اجمع الفراشات الحمراء على الزهور:',
    kind: 'explore',
  },
  {
    id: 'g1_n123_s04_shell_1',
    title: 'أتعلم: العدد 1 (صدفة حمراء)',
    prompt: 'انقل الصدفة الحمراء إلى الخيط لتصنع عقدًا:',
    kind: 'learn',
  },
  {
    id: 'g1_n123_s05_shell_2',
    title: 'أتعلم: العدد 2 (صدفتان برتقاليتان)',
    prompt: 'انقل الصدفتين البرتقاليتين إلى الخيط لتصنع عقدًا:',
    kind: 'learn',
  },
  {
    id: 'g1_n123_s06_shell_3',
    title: 'أتعلم: العدد 3 (ثلاث أصداف زرقاء)',
    prompt: 'انقل الأصداف الزرقاء الثلاث إلى الخيط لتصنع عقدًا:',
    kind: 'learn',
  },
  {
    id: 'g1_n123_s07_ant_teacher',
    title: 'أتحدث: أنت معلّم النملة',
    prompt: 'أَتَحَدَّثُ: أَسْتَمِعُ وَأَخْتارُ الأَعْدادَ 1، 2، 3 مَعَ النَّمْلَةِ:',
    kind: 'talk',
  },
  {
    id: 'g1_n123_s08_sparrow',
    title: 'أتحقق: عصفور واحد',
    prompt: 'احمل العصفور إلى بيته لتعدّه ثم اكتب العدد:',
    kind: 'check',
  },
  {
    id: 'g1_n123_s09_chicks',
    title: 'أتحقق: كتكوتان أصفران',
    prompt: 'احمل كل كتكوت إلى بيته لتعدّه ثم اكتب العدد:',
    kind: 'check',
  },
  {
    id: 'g1_n123_s10_pigeons',
    title: 'أتحقق: ثلاث حمامات',
    prompt: 'احمل كل حمامة إلى بيتها لتعدّها ثم اكتب العدد:',
    kind: 'check',
  },
  {
    id: 'g1_n123_s11_ducks',
    title: 'أتحقق: ثلاث بطات',
    prompt: 'احمل كل بطة إلى بيتها لتعدّها ثم اكتب العدد:',
    kind: 'check',
  },
  {
    id: 'g1_n123_s12_ns_3',
    title: 'الحس العددي: تمثيل العدد 3',
    prompt: 'أَحُلُّ الْمَسْأَلَةَ: ضَعْ ثَلاثَةَ أَشْياءَ في الْعَمودِ الأَيْمَنِ (العدد 3):',
    kind: 'problem',
  },
  {
    id: 'g1_n123_s13_ns_1',
    title: 'الحس العددي: تمثيل العدد 1',
    prompt: 'أَحُلُّ الْمَسْأَلَةَ: ضَعْ شَيْئًا واحِدًا في الْعَمودِ الأَوْسَطِ (العدد 1):',
    kind: 'problem',
  },
  {
    id: 'g1_n123_s14_ns_2',
    title: 'الحس العددي: تمثيل العدد 2',
    prompt: 'أَحُلُّ الْمَسْأَلَةَ: ضَعْ شَيْئَيْنِ في الْعَمودِ الأَيْسَرِ (العدد 2):',
    kind: 'problem',
  },
  {
    id: 'g1_n123_s15_home_spoons',
    title: 'النشاط المنزلي: صينية الضيافة والملاعق',
    prompt: 'نَشاطٌ مَنْزِلِيٌّ: ضَعْ 3 مَلاعِقَ في صينِيَّةِ الضِّيافَةِ وَعُدَّها:',
    kind: 'home',
  },
];

const MEADOW_BUTTERFLIES: ReadonlyArray<{ id: string; color: 'yellow' | 'blue' | 'red' }> = [
  { id: 'bf_y1', color: 'yellow' },
  { id: 'bf_b1', color: 'blue' },
  { id: 'bf_r1', color: 'red' },
  { id: 'bf_b2', color: 'blue' },
  { id: 'bf_r2', color: 'red' },
  { id: 'bf_r3', color: 'red' },
];

const WORD_FOR: Record<number, string> = {
  1: 'واحد',
  2: 'اثنان',
  3: 'ثلاثة',
};

export interface Numbers123LessonProps {
  initialSlideIndex?: number;
  onExit: () => void;
  onSlideChange?: (index: number) => void;
}

/**
 * 100% Native React Grade 1 Unit 0 Lesson 2 (الأعداد 1، 2، 3 — 15 slides, pp. 10-11):
 * - Preserves `.g1n-butterfly-group[data-color]`, `.g1n-flower-drop`, `#g1n-bf-cards-slot`,
 *   `.g1n-shell-item`, `.g1n-tracer-svg`, `.g1n-ant-svg`, `data-mode="retry"|"check"|"continue"`,
 *   and SmartTeacher inline bubble + drawer contracts tested by `tests/g1-lesson2-all.mjs`.
 * - Zero legacy JS loaded.
 */
export function Numbers123Lesson({
  initialSlideIndex = 0,
  onExit,
  onSlideChange,
}: Numbers123LessonProps) {
  const book = useBookStore((s) => s.book);
  const setBookState = useBookStore((s) => s.setBookState);
  const muted = book.muted;

  const [slideIdx, setSlideIdx] = useState(() =>
    Math.max(0, Math.min(U0_LESSON2_SLIDES.length - 1, initialSlideIndex)),
  );
  useEffect(() => {
    const clamped = Math.max(0, Math.min(U0_LESSON2_SLIDES.length - 1, initialSlideIndex));
    setSlideIdx(clamped);
  }, [initialSlideIndex]);

  const [isComplete, setIsComplete] = useState(false);
  const [feedbackTone, setFeedbackTone] = useState<FeedbackTone>('idle');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [solved, setSolved] = useState(false);
  const [needsRetry, setNeedsRetry] = useState(false);

  const [stageIdx, setStageIdx] = useState(0);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const [pickedChoice, setPickedChoice] = useState<number | null>(null);
  const [choiceConfirmed, setChoiceConfirmed] = useState(false);
  const [hasInk, setHasInk] = useState(false);
  const [antRound, setAntRound] = useState(0); // 0 -> 1, 1 -> 2, 2 -> 3
  const [trayCount, setTrayCount] = useState(0);

  const tracerRef = useRef<DigitTracerHandle | null>(null);
  const scaffolding = useErrorScaffolding({ noHints: false });
  const activeSlide = U0_LESSON2_SLIDES[slideIdx];

  const completedSlides = useMemo(
    () => book.grade1?.u0Lesson2?.completedSlides ?? [],
    [book.grade1?.u0Lesson2?.completedSlides],
  );

  useEffect(() => {
    setBookState((prev) => {
      const existing = prev.grade1?.u0Lesson2 ?? {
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
          lastActiveLesson: 'u0Lesson2',
          u0Lesson2: {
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
        const existing = prev.grade1?.u0Lesson2 ?? {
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
            lastActiveLesson: 'u0Lesson2',
            u0Lesson2: {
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
    setNeedsRetry(false);
    setStageIdx(0);
    setSelectedItemId(null);
    setPlacedIds([]);
    setPickedChoice(null);
    setChoiceConfirmed(false);
    setHasInk(false);
    setAntRound(0);
    setTrayCount(0);
    scaffolding.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slideIdx]);

  const goToSlide = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(U0_LESSON2_SLIDES.length - 1, next));
      setSlideIdx(clamped);
      onSlideChange?.(clamped);
    },
    [onSlideChange],
  );

  const celebrateSlide = useCallback(
    (msg: string) => {
      setSolved(true);
      setNeedsRetry(false);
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

  const placeButterfly = useCallback(
    (bfId: string, targetColor: 'yellow' | 'blue' | 'red', targetCount: number) => {
      const bf = MEADOW_BUTTERFLIES.find((b) => b.id === bfId);
      if (!bf || placedIds.includes(bfId)) return;
      if (bf.color !== targetColor) {
        if (!muted) {
          grade1Audio.setMuted(false);
          grade1Audio.playGentleHintCue();
        }
        setFeedbackTone('hint');
        setFeedbackMessage('انتبه للون المطلوب! اختر الفراشة باللون الصحيح.');
        setSelectedItemId(null);
        return;
      }
      const next = [...placedIds, bfId];
      setPlacedIds(next);
      setSelectedItemId(null);
      if (!muted) {
        grade1Audio.setMuted(false);
        grade1Audio.playStepHop(next.length);
      }
      if (next.length >= targetCount) {
        setStageIdx(1);
        setFeedbackTone('info');
        setFeedbackMessage('ممتاز! اختر الآن عدد الفراشات التي وصلت إلى الزهور.');
      }
    },
    [muted, placedIds],
  );

  const handlePrimaryAction = useCallback(() => {
    if (solved) {
      if (slideIdx < U0_LESSON2_SLIDES.length - 1) {
        goToSlide(slideIdx + 1);
      } else {
        setIsComplete(true);
      }
      return;
    }

    if (needsRetry) {
      setNeedsRetry(false);
      setPickedChoice(null);
      setFeedbackTone('idle');
      setFeedbackMessage('');
      return;
    }

    const id = activeSlide.id;

    // 1-3: Butterflies
    if (
      id === 'g1_n123_s01_bf_yellow' ||
      id === 'g1_n123_s02_bf_blue' ||
      id === 'g1_n123_s03_bf_red'
    ) {
      const target =
        id === 'g1_n123_s01_bf_yellow' ? 1 : id === 'g1_n123_s02_bf_blue' ? 2 : 3;
      if (stageIdx === 1 && pickedChoice !== null) {
        if (pickedChoice === target) {
          celebrateSlide(`أحسنت! عدد الفراشات هو ${target} (${WORD_FOR[target]}).`);
        } else {
          const { level } = scaffolding.recordError({ invalidValue: pickedChoice });
          if (!muted) {
            grade1Audio.setMuted(false);
            grade1Audio.playGentleHintCue();
          }
          setNeedsRetry(true);
          setFeedbackTone('hint');
          setFeedbackMessage(
            level === 1
              ? 'قريب جدًا! عدّ الفراشات على الزهور مرة أخرى.'
              : `انظر إلى عدد الفراشات على الزهور: عددها ${target} (${WORD_FOR[target]}).`,
          );
        }
      }
      return;
    }

    // 4-6: Shells -> Confirm count -> Write digit (3 stages)
    if (
      id === 'g1_n123_s04_shell_1' ||
      id === 'g1_n123_s05_shell_2' ||
      id === 'g1_n123_s06_shell_3'
    ) {
      const target =
        id === 'g1_n123_s04_shell_1' ? 1 : id === 'g1_n123_s05_shell_2' ? 2 : 3;
      if (stageIdx === 0) {
        if (placedIds.length >= target) {
          setStageIdx(1);
          setFeedbackTone('info');
          setFeedbackMessage(`جمعت ${target} على الخيط! اختر الآن بطاقة العدد ${target}.`);
        }
        return;
      }
      if (stageIdx === 1) {
        if (choiceConfirmed) {
          setStageIdx(2);
          setHasInk(false);
          setFeedbackTone('info');
          setFeedbackMessage(`الآن مرّر قلمك لكتابة العدد ${target}.`);
          return;
        }
        if (pickedChoice === target) {
          setChoiceConfirmed(true);
          if (!muted) {
            grade1Audio.setMuted(false);
            grade1Audio.playSuccessChime();
          }
          setFeedbackTone('correct');
          setFeedbackMessage(`أحسنت! العدد هو ${target}. اضغط «متابعة» لكتابة العدد.`);
        } else if (pickedChoice !== null) {
          scaffolding.recordError({ invalidValue: pickedChoice });
          setNeedsRetry(true);
          if (!muted) {
            grade1Audio.setMuted(false);
            grade1Audio.playGentleHintCue();
          }
          setFeedbackTone('hint');
          setFeedbackMessage(`عدّ الأصداف على الخيط: عددها ${target}.`);
        }
        return;
      }
      if (stageIdx === 2) {
        const res = tracerRef.current?.evaluate();
        if (!res) return;
        if (res.ok) {
          celebrateSlide(`أحسنت! صنعت العقد وكتبت العدد ${target} بنجاح.`);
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

    // 7: Ant teacher (1 -> 2 -> 3)
    if (id === 'g1_n123_s07_ant_teacher') {
      const target = antRound + 1;
      if (pickedChoice === target) {
        if (antRound < 2) {
          if (!muted) {
            grade1Audio.setMuted(false);
            grade1Audio.playSuccessChime();
          }
          setAntRound((r) => r + 1);
          setPickedChoice(null);
          setFeedbackTone('correct');
          setFeedbackMessage(`ممتاز! اخترت العدد ${target}. الآن اختر العدد ${target + 1}.`);
        } else {
          celebrateSlide('رائع! قرأت وميّزت الأعداد 1 و2 و3 مع النملة المعلمة.');
        }
      } else if (pickedChoice !== null) {
        scaffolding.recordError({ invalidValue: pickedChoice });
        setNeedsRetry(true);
        if (!muted) {
          grade1Audio.setMuted(false);
          grade1Audio.playGentleHintCue();
        }
        setFeedbackTone('hint');
        setFeedbackMessage(`تطلب النملة العدد ${target} (${WORD_FOR[target]}). جرّب مرة أخرى.`);
      }
      return;
    }

    // 8-11: Bird house (move birds -> choose count -> write digit)
    if (
      id === 'g1_n123_s08_sparrow' ||
      id === 'g1_n123_s09_chicks' ||
      id === 'g1_n123_s10_pigeons' ||
      id === 'g1_n123_s11_ducks'
    ) {
      const target =
        id === 'g1_n123_s08_sparrow' ? 1 : id === 'g1_n123_s09_chicks' ? 2 : 3;
      if (stageIdx === 0) {
        if (pickedChoice === target) {
          if (!muted) {
            grade1Audio.setMuted(false);
            grade1Audio.playSuccessChime();
          }
          setStageIdx(1);
          setHasInk(false);
          setFeedbackTone('correct');
          setFeedbackMessage(`ممتاز! العدد هو ${target}. والآن اكتب العدد ${target}.`);
        } else if (pickedChoice !== null) {
          scaffolding.recordError({ invalidValue: pickedChoice });
          setNeedsRetry(true);
          if (!muted) {
            grade1Audio.setMuted(false);
            grade1Audio.playGentleHintCue();
          }
          setFeedbackTone('hint');
          setFeedbackMessage(`عدّ الطيور داخل البيت: عددها ${target}.`);
        }
      } else {
        const res = tracerRef.current?.evaluate();
        if (!res) return;
        if (res.ok) {
          celebrateSlide(`أحسنت! عدَدْتَ الطيور وكتبت العدد ${target} بإتقان.`);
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

    // 12-14: Number sense table (3 | 1 | 2) & 15: Home spoons (3)
    const targetMap: Record<string, number> = {
      g1_n123_s12_ns_3: 3,
      g1_n123_s13_ns_1: 1,
      g1_n123_s14_ns_2: 2,
      g1_n123_s15_home_spoons: 3,
    };
    const target = targetMap[id] ?? 3;
    if (trayCount === target) {
      celebrateSlide(`رائع! مثّلت العدد ${target} (${WORD_FOR[target]}) بنجاح.`);
    } else {
      setNeedsRetry(true);
      if (!muted) {
        grade1Audio.setMuted(false);
        grade1Audio.playGentleHintCue();
      }
      setFeedbackTone('hint');
      setFeedbackMessage(
        trayCount < target
          ? `أضف المزيد حتى يصبح العدد ${target}.`
          : `انقص العدد حتى يصبح ${target}.`,
      );
    }
  }, [
    activeSlide.id,
    antRound,
    celebrateSlide,
    choiceConfirmed,
    goToSlide,
    muted,
    needsRetry,
    pickedChoice,
    placedIds.length,
    scaffolding,
    slideIdx,
    solved,
    stageIdx,
    trayCount,
  ]);

  const { primaryLabel, primaryMode, primaryDisabled } = useMemo(() => {
    if (solved) {
      return {
        primaryLabel: slideIdx < U0_LESSON2_SLIDES.length - 1 ? 'متابعة' : 'إنهاء الدرس',
        primaryMode: 'continue' as const,
        primaryDisabled: false,
      };
    }
    if (needsRetry) {
      return {
        primaryLabel: 'حاول مجددًا',
        primaryMode: 'retry' as const,
        primaryDisabled: false,
      };
    }

    const id = activeSlide.id;
    if (
      id === 'g1_n123_s01_bf_yellow' ||
      id === 'g1_n123_s02_bf_blue' ||
      id === 'g1_n123_s03_bf_red'
    ) {
      if (stageIdx === 0) {
        return { primaryLabel: 'تحقّق', primaryMode: 'check' as const, primaryDisabled: true };
      }
      return {
        primaryLabel: 'تحقّق',
        primaryMode: 'check' as const,
        primaryDisabled: pickedChoice === null,
      };
    }

    if (
      id === 'g1_n123_s04_shell_1' ||
      id === 'g1_n123_s05_shell_2' ||
      id === 'g1_n123_s06_shell_3'
    ) {
      const target =
        id === 'g1_n123_s04_shell_1' ? 1 : id === 'g1_n123_s05_shell_2' ? 2 : 3;
      if (stageIdx === 0) {
        return {
          primaryLabel: 'متابعة',
          primaryMode: 'continue' as const,
          primaryDisabled: placedIds.length < target,
        };
      }
      if (stageIdx === 1) {
        if (choiceConfirmed) {
          return { primaryLabel: 'متابعة للكتابة', primaryMode: 'continue' as const, primaryDisabled: false };
        }
        return {
          primaryLabel: 'تحقّق',
          primaryMode: 'check' as const,
          primaryDisabled: pickedChoice === null,
        };
      }
      return {
        primaryLabel: 'تحقّق من الكتابة',
        primaryMode: 'check' as const,
        primaryDisabled: !hasInk,
      };
    }

    if (
      id === 'g1_n123_s08_sparrow' ||
      id === 'g1_n123_s09_chicks' ||
      id === 'g1_n123_s10_pigeons' ||
      id === 'g1_n123_s11_ducks'
    ) {
      if (stageIdx === 1) {
        return {
          primaryLabel: 'تحقّق من الكتابة',
          primaryMode: 'check' as const,
          primaryDisabled: !hasInk,
        };
      }
      return {
        primaryLabel: 'تحقّق',
        primaryMode: 'check' as const,
        primaryDisabled: pickedChoice === null,
      };
    }

    if (id === 'g1_n123_s07_ant_teacher') {
      return {
        primaryLabel: 'تحقّق',
        primaryMode: 'check' as const,
        primaryDisabled: pickedChoice === null,
      };
    }

    return { primaryLabel: 'تحقّق', primaryMode: 'check' as const, primaryDisabled: false };
  }, [
    activeSlide.id,
    choiceConfirmed,
    hasInk,
    needsRetry,
    pickedChoice,
    placedIds.length,
    slideIdx,
    solved,
    stageIdx,
  ]);

  const renderSlideBody = () => {
    const id = activeSlide.id;

    // 1-3: Butterflies -> Flower drop -> Choose number
    if (
      id === 'g1_n123_s01_bf_yellow' ||
      id === 'g1_n123_s02_bf_blue' ||
      id === 'g1_n123_s03_bf_red'
    ) {
      const cfg =
        id === 'g1_n123_s01_bf_yellow'
          ? { color: 'yellow' as const, target: 1, order: [2, 1, 3] }
          : id === 'g1_n123_s02_bf_blue'
            ? { color: 'blue' as const, target: 2, order: [1, 3, 2] }
            : { color: 'red' as const, target: 3, order: [3, 1, 2] };

      return (
        <StagedProblem
          activeStageIndex={stageIdx}
          stages={[
            {
              id: 'move-butterflies',
              label: 'توصيل الفراشات',
              completedSummary: (
                <span>
                  وصلت <BidiNumber value={cfg.target} /> فراشات إلى الزهور.
                </span>
              ),
              content: (
                <div className="flex w-full max-w-xl flex-col items-center gap-3">
                  <div className="grid w-full grid-cols-3 gap-2 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-3">
                    {MEADOW_BUTTERFLIES.map((bf) => {
                      const isPlaced = placedIds.includes(bf.id);
                      return (
                        <DraggableItem
                          key={bf.id}
                          id={bf.id}
                          placed={isPlaced}
                          selected={selectedItemId === bf.id}
                          ariaLabel={`فراشة ${bf.color === 'yellow' ? 'صفراء' : bf.color === 'blue' ? 'زرقاء' : 'حمراء'}`}
                          onSelect={(fid) => setSelectedItemId((prev) => (prev === fid ? null : fid))}
                          onDropOnZone={(fid, zone) => {
                            if (zone === 'flower') placeButterfly(fid, cfg.color, cfg.target);
                          }}
                          className="g1n-butterfly-group flex-col"
                          dataColor={bf.color}
                        >
                          <ButterflySvg color={bf.color} />
                        </DraggableItem>
                      );
                    })}
                  </div>

                  <DropZone
                    zoneId="flower"
                    active={Boolean(selectedItemId)}
                    filled={placedIds.length >= cfg.target}
                    ariaLabel={`الزهور: ${placedIds.length} / ${cfg.target} — اضغط لوضع الفراشة`}
                    onPlaceHere={() => {
                      if (selectedItemId) {
                        placeButterfly(selectedItemId, cfg.color, cfg.target);
                      }
                    }}
                    className="g1n-flower-drop w-full max-w-xs gap-2 py-2.5"
                  >
                    <FlowerSvg color="yellow" className="h-10 w-10" />
                    <span className="text-[length:var(--text-sm)] font-extrabold text-[var(--ink-dark)]">
                      على الزهور: <BidiNumber value={`${placedIds.length} / ${cfg.target}`} />
                    </span>
                  </DropZone>
                </div>
              ),
            },
            {
              id: 'count-butterflies',
              label: 'اختيار العدد',
              content: (
                <div className="flex w-full max-w-xl flex-col items-center gap-3">
                  <div className="flex items-center justify-center gap-3 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4">
                    {Array.from({ length: cfg.target }).map((_, i) => (
                      <div key={i} className="flex flex-col items-center gap-1">
                        <ButterflySvg color={cfg.color} />
                        {scaffolding.helperOpen ? (
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--action-primary)] text-[11px] font-black text-white">
                            <BidiNumber value={i + 1} />
                          </span>
                        ) : null}
                      </div>
                    ))}
                  </div>
                  <div id="g1n-bf-cards-slot" className="w-full">
                    <GuidedChoiceChips
                      options={cfg.order.map((v) => ({ value: v, word: WORD_FOR[v] }))}
                      selectedValue={pickedChoice}
                      invalidValues={scaffolding.invalidValues}
                      correctValue={solved ? cfg.target : null}
                      disabled={solved || needsRetry}
                      onSelect={(v) => setPickedChoice(Number(v))}
                    />
                  </div>
                </div>
              ),
            },
          ]}
        />
      );
    }

    // 4-6: Shells -> Choose -> Write
    if (
      id === 'g1_n123_s04_shell_1' ||
      id === 'g1_n123_s05_shell_2' ||
      id === 'g1_n123_s06_shell_3'
    ) {
      const cfg =
        id === 'g1_n123_s04_shell_1'
          ? { count: 1, color: 'red' as const, order: [1, 2, 3] }
          : id === 'g1_n123_s05_shell_2'
            ? { count: 2, color: 'orange' as const, order: [3, 2, 1] }
            : { count: 3, color: 'blue' as const, order: [2, 3, 1] };

      return (
        <StagedProblem
          activeStageIndex={stageIdx}
          stages={[
            {
              id: 'string-shells',
              label: 'صنع العقد',
              completedSummary: (
                <span>
                  علّقت <BidiNumber value={cfg.count} /> أصداف على الخيط.
                </span>
              ),
              content: (
                <div className="flex w-full max-w-xl flex-col items-center gap-3">
                  <div className="flex w-full flex-wrap items-center justify-center gap-3 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4">
                    {Array.from({ length: cfg.count }).map((_, i) => {
                      const sid = `sh_${i}`;
                      const onString = placedIds.includes(sid);
                      return (
                        <TapTarget
                          key={sid}
                          selected={onString}
                          tone={onString ? 'correct' : 'neutral'}
                          aria-label={onString ? `صدفة ${i + 1} على الخيط` : `انقل الصدفة ${i + 1} إلى الخيط`}
                          onTap={() => {
                            if (onString) return;
                            const next = [...placedIds, sid];
                            setPlacedIds(next);
                            if (!muted) {
                              grade1Audio.setMuted(false);
                              grade1Audio.playStepHop(next.length);
                            }
                          }}
                          className="g1n-shell-item flex-col gap-1 p-3"
                        >
                          <ShellSvg color={cfg.color} />
                        </TapTarget>
                      );
                    })}
                  </div>
                  <div className="flex min-h-[60px] w-full items-center justify-center gap-2 rounded-[var(--radius-pill)] border-2 border-dashed border-[var(--action-primary)] bg-[var(--surface-muted)] px-4 py-2">
                    <span className="text-[length:var(--text-xs)] font-extrabold text-[var(--ink-dark)]">
                      على الخيط: <BidiNumber value={`${placedIds.length} / ${cfg.count}`} />
                    </span>
                  </div>
                </div>
              ),
            },
            {
              id: 'pick-shell-num',
              label: 'اختر العدد',
              completedSummary: (
                <span>
                  العدد: <BidiNumber value={cfg.count} />
                </span>
              ),
              content: (
                <div className="flex w-full max-w-xl flex-col items-center gap-3">
                  <div className="flex items-center justify-center gap-2">
                    {Array.from({ length: cfg.count }).map((_, i) => (
                      <ShellSvg key={i} color={cfg.color} />
                    ))}
                  </div>
                  <GuidedChoiceChips
                    options={cfg.order.map((v) => ({ value: v, word: WORD_FOR[v] }))}
                    selectedValue={pickedChoice}
                    invalidValues={scaffolding.invalidValues}
                    correctValue={choiceConfirmed ? cfg.count : null}
                    disabled={choiceConfirmed || needsRetry}
                    onSelect={(v) => setPickedChoice(Number(v))}
                  />
                </div>
              ),
            },
            {
              id: 'write-shell-num',
              label: `كتابة ${cfg.count}`,
              content: (
                <div className="flex flex-col items-center gap-2">
                  <DigitTracer
                    ref={tracerRef}
                    digit={cfg.count}
                    tier="guided"
                    onStrokeChange={(info) => setHasInk(info.hasInk)}
                  />
                </div>
              ),
            },
          ]}
        />
      );
    }

    // 7: Ant teacher
    if (id === 'g1_n123_s07_ant_teacher') {
      const target = antRound + 1;
      return (
        <div className="flex w-full max-w-xl flex-col items-center gap-3">
          <div className="flex w-full flex-col items-center gap-2 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4 text-center shadow-[var(--shadow-sm)]">
            <AntTeacherSvg />
            <p className="text-[length:var(--text-lg)] font-extrabold text-[var(--ink-dark)]">
              أنت معلّم النملة! اختر العدد «{WORD_FOR[target]}»
            </p>
            <TapTarget
              aria-label="الاستماع لصوت النملة"
              onTap={() => {
                if (!muted) {
                  grade1Audio.setMuted(false);
                  grade1Audio.speakArabic(`اختر العدد ${WORD_FOR[target]}`);
                }
              }}
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              <span>اسمع النملة</span>
            </TapTarget>
          </div>
          <GuidedChoiceChips
            options={[1, 2, 3].map((v) => ({ value: v, word: WORD_FOR[v] }))}
            selectedValue={pickedChoice}
            invalidValues={scaffolding.invalidValues}
            correctValue={solved ? target : null}
            disabled={solved || needsRetry}
            onSelect={(v) => setPickedChoice(Number(v))}
          />
        </div>
      );
    }

    // 8-11: Bird house
    if (
      id === 'g1_n123_s08_sparrow' ||
      id === 'g1_n123_s09_chicks' ||
      id === 'g1_n123_s10_pigeons' ||
      id === 'g1_n123_s11_ducks'
    ) {
      const cfg = {
        g1_n123_s08_sparrow: { species: 'sparrow' as const, count: 1, order: [3, 1, 2] },
        g1_n123_s09_chicks: { species: 'chick' as const, count: 2, order: [1, 2, 3] },
        g1_n123_s10_pigeons: { species: 'pigeon' as const, count: 3, order: [2, 3, 1] },
        g1_n123_s11_ducks: { species: 'duck' as const, count: 3, order: [1, 3, 2] },
      }[id];

      return (
        <StagedProblem
          activeStageIndex={stageIdx}
          stages={[
            {
              id: 'bird-count',
              label: 'عدّ الطيور',
              completedSummary: (
                <span>
                  عدد الطيور: <BidiNumber value={cfg.count} />
                </span>
              ),
              content: (
                <div className="flex w-full max-w-xl flex-col items-center gap-3">
                  <div className="flex w-full flex-wrap items-center justify-center gap-3 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4">
                    {Array.from({ length: cfg.count }).map((_, i) => {
                      const bid = `bird_${i}`;
                      const counted = placedIds.includes(bid);
                      return (
                        <TapTarget
                          key={bid}
                          selected={counted}
                          tone={counted ? 'correct' : 'neutral'}
                          aria-label={counted ? `طائر ${i + 1} في البيت` : `عدّ الطائر ${i + 1}`}
                          onTap={() => {
                            if (counted) return;
                            const next = [...placedIds, bid];
                            setPlacedIds(next);
                            if (!muted) {
                              grade1Audio.setMuted(false);
                              grade1Audio.playStepHop(next.length);
                            }
                          }}
                          className="flex-col gap-1 p-2"
                        >
                          <BirdSpeciesSvg species={cfg.species} />
                          {counted ? (
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--action-primary)] text-[11px] font-black text-white">
                              <BidiNumber value={placedIds.indexOf(bid) + 1} />
                            </span>
                          ) : null}
                        </TapTarget>
                      );
                    })}
                  </div>
                  <GuidedChoiceChips
                    options={cfg.order.map((v) => ({ value: v, word: WORD_FOR[v] }))}
                    selectedValue={pickedChoice}
                    invalidValues={scaffolding.invalidValues}
                    disabled={stageIdx > 0 || needsRetry}
                    onSelect={(v) => setPickedChoice(Number(v))}
                  />
                </div>
              ),
            },
            {
              id: 'bird-write',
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

    // 12-14: Number sense table (3 | 1 | 2) & 15: Home spoons
    const isSpoons = id === 'g1_n123_s15_home_spoons';
    const target =
      id === 'g1_n123_s12_ns_3'
        ? 3
        : id === 'g1_n123_s13_ns_1'
          ? 1
          : id === 'g1_n123_s14_ns_2'
            ? 2
            : 3;

    return (
      <div className="flex w-full max-w-xl flex-col items-center gap-3">
        <div className="flex min-h-[112px] w-full flex-wrap items-center justify-center gap-3 rounded-[var(--radius-card)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4 shadow-[var(--shadow-sm)]">
          {trayCount === 0 ? (
            <span className="text-[length:var(--text-sm)] font-bold text-[var(--ink-muted)]">
              اضغط الزر لإضافة {isSpoons ? 'ملاعق' : 'عناصر'} حتى تصل إلى <BidiNumber value={target} />
            </span>
          ) : (
            Array.from({ length: trayCount }).map((_, idx) => (
              <div key={idx} className="flex flex-col items-center">
                {isSpoons ? <SpoonSvg /> : <FruitItemSvg kind="cube" />}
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
            aria-label="إزالة عنصر"
            onTap={() => setTrayCount((c) => Math.max(0, c - 1))}
          >
            إزالة
          </TapTarget>
          <span className="rounded-[var(--radius-pill)] border border-[var(--border-neutral)] bg-[var(--surface-muted)] px-3.5 py-1.5 text-[length:var(--text-lg)] font-black">
            <BidiNumber value={trayCount} />
          </span>
          <TapTarget
            tone="primary"
            disabled={solved || trayCount >= 4}
            aria-label={isSpoons ? 'إضافة ملعقة' : 'إضافة عنصر'}
            onTap={() => {
              const next = Math.min(4, trayCount + 1);
              setTrayCount(next);
              if (!muted) {
                grade1Audio.setMuted(false);
                grade1Audio.playStepHop(next);
              }
            }}
          >
            {isSpoons ? 'أضف ملعقة' : 'أضف عنصرًا'}
          </TapTarget>
        </div>

        {solved && id === 'g1_n123_s14_ns_2' ? (
          <div className="flex items-center gap-2 rounded-[var(--radius-md)] border-2 border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)] px-3.5 py-2 text-[length:var(--text-sm)] font-bold text-[var(--answer-correct-ink)]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>أكملت جدول الكتاب: 3 | 1 | 2!</span>
          </div>
        ) : null}
      </div>
    );
  };

  return (
    <LessonPlayer
      hostId="g1-numbers123-view"
      domPrefix="g1n"
      ariaLabel="الدرس الثاني للصف الأول الأساسي: الأعداد 1، 2، 3"
      lessonTitle="الدرس الثاني: الأعداد 1، 2، 3"
      g1LessonKey="u0Lesson2"
      progressLabel="تقدّم درس الأعداد 1، 2، 3"
      slides={U0_LESSON2_SLIDES}
      currentIndex={slideIdx}
      completedIds={completedSlides}
      isComplete={isComplete}
      completionSubtitle="أحسنت! أتقنت عدّ وقراءة وكتابة الأعداد 1 و2 و3."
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
