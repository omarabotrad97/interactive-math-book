import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Flag,
  FlaskConical,
  Lightbulb,
  Printer,
  Sparkles,
  Trophy,
  Volume2,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  hapticFeedback,
  playFeedbackTone,
  speakArabicText,
  stopAllSpeech,
} from '../../../services/audioService';
import {
  computeUnit1ExamPoints,
  createDefaultUnit1ExamState,
  type Unit1ExamState,
} from '../../../stores/persistence';
import { useBookStore } from '../../../stores/useBookStore';
import { useGrade5WorkspaceStore } from '../../../stores/useGrade5WorkspaceStore';
import { useTutorStore } from '../../../stores/useTutorStore';
import { BidiNumber } from '../../ui/BidiNumber';
import { PrimaryButton, SecondaryButton } from '../../ui/Buttons';
import {
  UNIT1_EXAM_QUESTIONS,
  UNIT1_EXAM_SECTIONS,
  UNIT1_LESSON_META,
  computeUnit1ExamReport,
  evaluateUnit1ExamQuestion,
  getQuestionById,
  getSectionQuestions,
  type ExamSectionId,
  type Unit1ExamQuestion,
  type Unit1ExamReport,
} from './unit1ExamData';
import { ExamBidiText, Unit1ExamQuestionWidget } from './Unit1ExamWidgets';

export type ExamLaunchMode = 'formal' | 'section' | 'report';

export interface Unit1ExamRunnerProps {
  initialMode: ExamLaunchMode;
  initialSectionId?: number;
  resumeFormal?: boolean;
  onExitToHub: () => void;
  onJumpToLesson: (lessonKey: string) => void;
}

type RunnerViewMode = 'formal' | 'section' | 'section_summary' | 'report';

interface PracticeCheckState {
  isCorrect: boolean;
  isWarning: boolean;
  message: string;
}

interface SectionSummaryInfo {
  sectionId: ExamSectionId;
  stars: number;
  errors: number;
  wasDone: boolean;
}

function getExamOrDefault(raw: Unit1ExamState | null): Unit1ExamState {
  return raw ?? createDefaultUnit1ExamState();
}

function getLabLabel(q: Unit1ExamQuestion): string {
  if (q.labHint === 'compare') return 'مختبر المقارنة';
  if (q.labHint === 'operations') return 'مختبر العمليات';
  if (q.labHint === 'negative') return 'مختبر الأعداد';
  return '';
}

export function Unit1ExamRunner({
  initialMode,
  initialSectionId = 0,
  resumeFormal = false,
  onExitToHub,
  onJumpToLesson,
}: Unit1ExamRunnerProps) {
  const book = useBookStore((s) => s.book);
  const setBookState = useBookStore((s) => s.setBookState);
  const setStudentName = useBookStore((s) => s.setStudentName);
  const openNativeLab = useGrade5WorkspaceStore((s) => s.openNativeLab);
  const setSlideContext = useTutorStore((s) => s.setSlideContext);
  const openTutor = useTutorStore((s) => s.openTutor);

  const examState = useMemo(() => getExamOrDefault(book.unit1Exam), [book.unit1Exam]);

  const [viewMode, setViewMode] = useState<RunnerViewMode>(() => {
    if (initialMode === 'section') return 'section';
    if (initialMode === 'report' && examState.formal.lastResult) return 'report';
    return 'formal';
  });
  const [sectionId, setSectionId] = useState<ExamSectionId>(() => {
    const n = Number(initialSectionId);
    return n === 1 || n === 2 ? n : 0;
  });
  const [questionIndex, setQuestionIndex] = useState<number>(() => {
    if (initialMode === 'section') {
      const sid: ExamSectionId = initialSectionId === 1 || initialSectionId === 2 ? initialSectionId : 0;
      const qs = getSectionQuestions(sid);
      const savedIdx = examState.sections[sid]?.index ?? 0;
      return Math.max(0, Math.min(qs.length - 1, savedIdx));
    }
    if (initialMode === 'formal' && resumeFormal && examState.formal.status === 'in_progress') {
      return Math.max(0, Math.min(20, examState.formal.activeIndex || 0));
    }
    return 0;
  });

  const [hintTier, setHintTier] = useState(0);
  const [checkedState, setCheckedState] = useState<PracticeCheckState | null>(null);
  const [sectionSummary, setSectionSummary] = useState<SectionSummaryInfo | null>(null);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'right'>('all');
  const [reviewFocusQid, setReviewFocusQid] = useState<number | null>(null);

  const navStripRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLElement | null>(null);
  const initializedRef = useRef(false);

  // Initialize session persistence once when launching
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    if (initialMode === 'formal') {
      setBookState((prev) => {
        const ex = getExamOrDefault(prev.unit1Exam);
        const shouldResume = Boolean(resumeFormal && ex.formal.status === 'in_progress');
        const nextFormal = shouldResume
          ? { ...ex.formal, status: 'in_progress' as const }
          : {
              ...ex.formal,
              status: 'in_progress' as const,
              activeIndex: 0,
              answers: {},
              flagged: [],
            };
        return {
          ...prev,
          unit1Exam: {
            ...ex,
            formal: nextFormal,
            activeSession: { mode: 'formal' },
          },
        };
      });
    } else if (initialMode === 'section') {
      const sid: ExamSectionId = initialSectionId === 1 || initialSectionId === 2 ? initialSectionId : 0;
      setBookState((prev) => {
        const ex = getExamOrDefault(prev.unit1Exam);
        return {
          ...prev,
          unit1Exam: {
            ...ex,
            activeSession: { mode: 'section', sectionId: sid },
          },
        };
      });
    }
  }, [initialMode, initialSectionId, resumeFormal, setBookState]);

  // Cleanup speech & slide context on unmount; also guard against legacy updateViewDom hiding #unit1-exam-view
  useEffect(() => {
    const el = document.getElementById('unit1-exam-view');
    if (el) el.hidden = false;
    document.body.dataset.view = 'unit1_exam';
    return () => {
      if (document.body.dataset.view === 'unit1_exam') {
        delete document.body.dataset.view;
      }
      stopAllSpeech();
      setSlideContext(null);
    };
  }, [setSlideContext]);

  const activeQuestions = useMemo<readonly Unit1ExamQuestion[]>(() => {
    if (viewMode === 'section') return getSectionQuestions(sectionId);
    return UNIT1_EXAM_QUESTIONS;
  }, [viewMode, sectionId]);

  const currentQuestion = activeQuestions[questionIndex] ?? activeQuestions[0] ?? null;
  const activeSectionMeta = UNIT1_EXAM_SECTIONS[sectionId];

  const activeAnswers = useMemo<Record<string, unknown>>(() => {
    if (viewMode === 'formal') return examState.formal.answers;
    if (viewMode === 'section') return examState.sections[sectionId]?.answers ?? {};
    return {};
  }, [viewMode, examState, sectionId]);

  const currentAnswer = currentQuestion ? activeAnswers[String(currentQuestion.id)] : undefined;

  const answeredFormalCount = useMemo(() => {
    return UNIT1_EXAM_QUESTIONS.filter(
      (item) => evaluateUnit1ExamQuestion(item, examState.formal.answers[String(item.id)]).isAnswered,
    ).length;
  }, [examState.formal.answers]);

  // Sync live AI Tutor context (enforcing Socratic hint-only mode during formal exam)
  useEffect(() => {
    const isFormalLive = viewMode === 'formal';
    const focusQ =
      viewMode === 'section' || viewMode === 'formal'
        ? currentQuestion
        : viewMode === 'report' && reviewFocusQid
          ? getQuestionById(reviewFocusQid)
          : null;

    setSlideContext({
      grade: 'grade5',
      g5LessonKey: 'unit1_exam',
      lesson: 6,
      linkedLesson: focusQ ? focusQ.lessonRef : 1,
      stationTitle: isFormalLive
        ? 'الاختبار الشامل للوحدة الأولى (وضع التلميحات فقط)'
        : viewMode === 'section'
          ? `اختبار الوحدة · ${activeSectionMeta.title}`
          : 'مراجعة تقرير اختبار نهاية الوحدة الأولى',
      stepKind: focusQ ? `unit1_exam_${focusQ.type}` : 'unit1_exam_report',
      stepIndex: focusQ ? (viewMode === 'report' ? focusQ.id - 1 : questionIndex) : 0,
      totalSteps: activeQuestions.length,
      isTeachingSlide: false,
      slideTitle: focusQ ? `السؤال ${focusQ.id}: ${focusQ.skillLabel}` : 'تقرير اختبار نهاية الوحدة الأولى',
      slideBody: focusQ
        ? (focusQ.type === 'num_input' && focusQ.verbalQuote) ||
          ((focusQ.type === 'mcq' || focusQ.type === 'num_input') && focusQ.displayExpr) ||
          focusQ.groupLabel
        : '',
      questionPrompt: focusQ ? focusQ.prompt : 'مراجعة نتائج اختبار نهاية الوحدة الأولى (21 سؤالاً)',
      numbersInvolved: focusQ ? focusQ.numbersText : '',
      options:
        focusQ && focusQ.type === 'mcq'
          ? focusQ.options.map((o) => `${o.key}) ${o.label}`)
          : [],
      hintText: focusQ && focusQ.hints.length > 0 ? focusQ.hints[0] : '',
      examSocraticMode: isFormalLive,
    });
  }, [
    viewMode,
    currentQuestion,
    reviewFocusQid,
    activeSectionMeta.title,
    questionIndex,
    activeQuestions.length,
    setSlideContext,
  ]);

  // Scroll active navigator pill into view on formal question change
  useEffect(() => {
    if (viewMode !== 'formal') return;
    const curPill = navStripRef.current?.querySelector('.u1e-nav-pill.is-current');
    if (curPill && typeof curPill.scrollIntoView === 'function') {
      try {
        curPill.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'auto' });
      } catch {
        // Ignore scrolling errors in headless environments
      }
    }
    if (stageRef.current) stageRef.current.scrollTop = 0;
  }, [viewMode, questionIndex]);

  const handleExit = useCallback(() => {
    stopAllSpeech();
    setBookState((prev) => {
      const ex = getExamOrDefault(prev.unit1Exam);
      return {
        ...prev,
        unit1Exam: {
          ...ex,
          activeSession: null,
        },
      };
    });
    onExitToHub();
  }, [onExitToHub, setBookState]);

  const handleAnswerChange = useCallback(
    (qId: number, value: unknown) => {
      if (viewMode === 'section' && checkedState && !checkedState.isCorrect) {
        setCheckedState(null);
      }
      setBookState((prev) => {
        const ex = getExamOrDefault(prev.unit1Exam);
        if (viewMode === 'formal') {
          return {
            ...prev,
            unit1Exam: {
              ...ex,
              formal: {
                ...ex.formal,
                status: ex.formal.status === 'not_started' ? 'in_progress' : ex.formal.status,
                answers: {
                  ...ex.formal.answers,
                  [String(qId)]: value,
                },
              },
            },
          };
        }
        if (viewMode === 'section') {
          const sec = ex.sections[sectionId];
          return {
            ...prev,
            unit1Exam: {
              ...ex,
              sections: {
                ...ex.sections,
                [sectionId]: {
                  ...sec,
                  answers: {
                    ...sec.answers,
                    [String(qId)]: value,
                  },
                },
              },
            },
          };
        }
        return prev;
      });
    },
    [viewMode, checkedState, sectionId, setBookState],
  );

  const jumpFormalQuestion = useCallback(
    (targetIdx: number) => {
      const bounded = Math.max(0, Math.min(UNIT1_EXAM_QUESTIONS.length - 1, targetIdx));
      setQuestionIndex(bounded);
      setBookState((prev) => {
        const ex = getExamOrDefault(prev.unit1Exam);
        return {
          ...prev,
          unit1Exam: {
            ...ex,
            formal: {
              ...ex.formal,
              activeIndex: bounded,
            },
          },
        };
      });
    },
    [setBookState],
  );

  const toggleFormalFlag = useCallback(
    (qId: number) => {
      setBookState((prev) => {
        const ex = getExamOrDefault(prev.unit1Exam);
        const exists = ex.formal.flagged.includes(qId);
        const nextFlagged = exists
          ? ex.formal.flagged.filter((id) => id !== qId)
          : [...ex.formal.flagged, qId];
        return {
          ...prev,
          unit1Exam: {
            ...ex,
            formal: {
              ...ex.formal,
              flagged: nextFlagged,
            },
          },
        };
      });
    },
    [setBookState],
  );

  const openFormalFresh = useCallback(() => {
    stopAllSpeech();
    setSubmitModalOpen(false);
    setReviewFocusQid(null);
    setReviewFilter('all');
    setHintTier(0);
    setCheckedState(null);
    setQuestionIndex(0);
    setViewMode('formal');
    setBookState((prev) => {
      const ex = getExamOrDefault(prev.unit1Exam);
      return {
        ...prev,
        unit1Exam: {
          ...ex,
          formal: {
            ...ex.formal,
            status: 'in_progress',
            activeIndex: 0,
            answers: {},
            flagged: [],
          },
          activeSession: { mode: 'formal' },
        },
      };
    });
  }, [setBookState]);

  const openSectionRun = useCallback(
    (sid: ExamSectionId) => {
      stopAllSpeech();
      setSectionId(sid);
      setQuestionIndex(0);
      setHintTier(0);
      setCheckedState(null);
      setSectionSummary(null);
      setViewMode('section');
      setBookState((prev) => {
        const ex = getExamOrDefault(prev.unit1Exam);
        return {
          ...prev,
          unit1Exam: {
            ...ex,
            activeSession: { mode: 'section', sectionId: sid },
          },
        };
      });
    },
    [setBookState],
  );

  const submitFormalExamNow = useCallback(() => {
    setSubmitModalOpen(false);
    const report = computeUnit1ExamReport(examState.formal.answers);
    setBookState((prev) => {
      const ex = getExamOrDefault(prev.unit1Exam);
      const nextBestScore = Math.max(ex.formal.bestScore || 0, report.correctCount);
      const nextBestPct =
        report.correctCount > (ex.formal.bestScore || 0) ? report.pct : ex.formal.bestPct || 0;
      const nextBadges =
        report.passed && !prev.badges.includes('unit1_exam_master')
          ? [...prev.badges, 'unit1_exam_master']
          : prev.badges;

      return {
        ...prev,
        badges: nextBadges,
        unit1Exam: {
          ...ex,
          formal: {
            ...ex.formal,
            status: 'submitted',
            attempts: (ex.formal.attempts || 0) + 1,
            bestScore: nextBestScore,
            bestPct: nextBestPct,
            passed: ex.formal.passed || report.passed,
            lastResult: report as unknown as Unit1ExamState['formal']['lastResult'],
          },
          activeSession: { mode: 'report' },
        },
      };
    });

    playFeedbackTone(report.passed, report.passed ? 'badge' : undefined, 1, book.muted);
    hapticFeedback(report.passed);
    setReviewFilter('all');
    setReviewFocusQid(null);
    setViewMode('report');
  }, [examState.formal.answers, setBookState, book.muted]);

  const handlePracticeAdvance = useCallback(() => {
    if (questionIndex < activeQuestions.length - 1) {
      const nextIdx = questionIndex + 1;
      setQuestionIndex(nextIdx);
      setHintTier(0);
      setCheckedState(null);
      setBookState((prev) => {
        const ex = getExamOrDefault(prev.unit1Exam);
        return {
          ...prev,
          unit1Exam: {
            ...ex,
            sections: {
              ...ex.sections,
              [sectionId]: {
                ...ex.sections[sectionId],
                index: nextIdx,
              },
            },
          },
        };
      });
      return;
    }

    // Complete section
    const secRec = examState.sections[sectionId];
    const errs = secRec.errors || 0;
    let stars = errs === 0 ? 3 : errs <= 2 ? 2 : 1;
    if (secRec.assisted.length > 0) stars = Math.min(2, stars);
    const wasDone = Boolean(secRec.completed);

    setBookState((prev) => {
      const ex = getExamOrDefault(prev.unit1Exam);
      const cur = ex.sections[sectionId];
      return {
        ...prev,
        unit1Exam: {
          ...ex,
          sections: {
            ...ex.sections,
            [sectionId]: {
              ...cur,
              completed: true,
              stars: Math.max(cur.stars || 0, stars),
              index: 0,
            },
          },
          activeSession: null,
        },
      };
    });

    playFeedbackTone(true, 'badge', 1, book.muted);
    hapticFeedback(true);
    setSectionSummary({ sectionId, stars, errors: errs, wasDone });
    setViewMode('section_summary');
  }, [questionIndex, activeQuestions.length, examState.sections, sectionId, setBookState, book.muted]);

  const handlePracticeCheck = useCallback(() => {
    if (viewMode !== 'section' || !currentQuestion) return;
    if (checkedState?.isCorrect) {
      handlePracticeAdvance();
      return;
    }

    const ev = evaluateUnit1ExamQuestion(currentQuestion, currentAnswer);
    if (!ev.isAnswered) {
      setCheckedState({ isCorrect: false, isWarning: true, message: ev.feedback });
      playFeedbackTone(false, undefined, 1, book.muted);
      return;
    }

    if (ev.isCorrect) {
      setCheckedState({ isCorrect: true, isWarning: false, message: ev.feedback });
      playFeedbackTone(true, undefined, 1, book.muted);
      hapticFeedback(true);
      setBookState((prev) => {
        const ex = getExamOrDefault(prev.unit1Exam);
        const cur = ex.sections[sectionId];
        const nextPassed = cur.passed.includes(currentQuestion.id)
          ? cur.passed
          : [...cur.passed, currentQuestion.id];
        const nextAssisted =
          hintTier >= 3 && !cur.assisted.includes(currentQuestion.id)
            ? [...cur.assisted, currentQuestion.id]
            : cur.assisted;
        return {
          ...prev,
          unit1Exam: {
            ...ex,
            sections: {
              ...ex.sections,
              [sectionId]: {
                ...cur,
                passed: nextPassed,
                assisted: nextAssisted,
              },
            },
          },
        };
      });
    } else {
      setCheckedState({ isCorrect: false, isWarning: false, message: ev.feedback });
      playFeedbackTone(false, undefined, 1, book.muted);
      hapticFeedback(false);
      setBookState((prev) => {
        const ex = getExamOrDefault(prev.unit1Exam);
        const cur = ex.sections[sectionId];
        return {
          ...prev,
          unit1Exam: {
            ...ex,
            sections: {
              ...ex.sections,
              [sectionId]: {
                ...cur,
                errors: (cur.errors || 0) + 1,
              },
            },
          },
        };
      });
    }
  }, [
    viewMode,
    currentQuestion,
    checkedState,
    handlePracticeAdvance,
    currentAnswer,
    book.muted,
    setBookState,
    sectionId,
    hintTier,
  ]);

  const speakCurrentQuestion = useCallback(() => {
    if (!currentQuestion) return;
    const extra = currentQuestion.type === 'num_input' ? currentQuestion.verbalQuote : '';
    const text = [currentQuestion.groupLabel, currentQuestion.prompt, extra].filter(Boolean).join('. ');
    speakArabicText(text, { muted: book.muted });
  }, [currentQuestion, book.muted]);

  const openQuestionLab = useCallback(
    (q: Unit1ExamQuestion) => {
      if (q.labHint === 'compare') openNativeLab({ kind: 'compare' });
      else if (q.labHint === 'operations') openNativeLab({ kind: 'ops' });
      else if (q.labHint === 'negative') openNativeLab({ kind: 'neg' });
    },
    [openNativeLab],
  );

  // ===========================================================================
  // 1. Section Practice Summary View
  // ===========================================================================
  if (viewMode === 'section_summary' && sectionSummary) {
    const meta = UNIT1_EXAM_SECTIONS[sectionSummary.sectionId];
    const nextSecId = sectionSummary.sectionId + 1;
    const hasNextSec = nextSecId < UNIT1_EXAM_SECTIONS.length;
    const pts = sectionSummary.wasDone ? 0 : meta.points;

    return (
      <div
        id="unit1-exam-view"
        className="u1e-shell flex min-h-[100dvh] items-center justify-center bg-[var(--canvas-desk)] p-4 text-[var(--ink-dark)]"
      >
        <main className="w-full max-w-[560px]">
        <article className="w-full space-y-4 rounded-[var(--radius-xl)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-6 text-center shadow-[var(--shadow-md)]">
          <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full border-2 border-[var(--action-gold-border)] bg-[var(--brand-gold-wash)] text-[var(--gold-ink)]">
            <Trophy className="h-7 w-7" aria-hidden="true" />
          </div>
          <span className="inline-block rounded-[var(--radius-pill)] border border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)] px-3 py-1 text-[length:var(--text-xs)] font-extrabold text-[var(--answer-correct-ink)]">
            اكتمل التدرّب بنجاح
          </span>
          <h1 className="font-[family-name:var(--heading)] text-[length:var(--text-2xl)] font-black">
            أحسنت! أتممت «{meta.title}»
          </h1>
          <p className="text-[length:var(--text-sm)] font-bold text-[var(--ink-muted)]">
            {meta.rangeLabel} ·{' '}
            {sectionSummary.wasDone
              ? 'مراجعة رائعة تثبّت إتقانك.'
              : 'أصبحت جاهزاً للخطوة التالية نحو اختبار الوحدة الشامل.'}
          </p>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-[var(--radius-md)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-3">
              <strong className="block text-[length:var(--text-lg)] font-black text-[var(--gold-ink)]">
                <BidiNumber value={`${sectionSummary.stars} / 3`} />
              </strong>
              <span className="text-[length:var(--text-xs)] font-bold text-[var(--ink-muted)]">
                نجوم الإتقان
              </span>
            </div>
            <div className="rounded-[var(--radius-md)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-3">
              <strong className="block text-[length:var(--text-lg)] font-black text-[var(--action-primary)]">
                <BidiNumber value={`+${pts}`} />
              </strong>
              <span className="text-[length:var(--text-xs)] font-bold text-[var(--ink-muted)]">
                نقطة مكتسبة
              </span>
            </div>
            <div className="rounded-[var(--radius-md)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-3">
              <strong className="block text-[length:var(--text-lg)] font-black text-[var(--ink-dark)]">
                <BidiNumber value={sectionSummary.errors} />
              </strong>
              <span className="text-[length:var(--text-xs)] font-bold text-[var(--ink-muted)]">
                محاولات تصحيح
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <PrimaryButton
              onClick={() => {
                if (hasNextSec) openSectionRun(nextSecId as ExamSectionId);
                else openFormalFresh();
              }}
            >
              {hasNextSec
                ? `الانتقال إلى ${UNIT1_EXAM_SECTIONS[nextSecId].title}`
                : 'خوض الاختبار الشامل الرسمي (21 سؤالاً)'}
            </PrimaryButton>
            <SecondaryButton onClick={handleExit}>العودة إلى بوابة الاختبار</SecondaryButton>
          </div>
        </article>
        </main>
      </div>
    );
  }

  // ===========================================================================
  // 2. Formal Exam Diagnostic Report & Printable Certificate View
  // ===========================================================================
  if (viewMode === 'report') {
    const rawReport = examState.formal.lastResult as unknown as Unit1ExamReport | null;
    if (!rawReport || !Array.isArray(rawReport.itemResults)) {
      return (
        <div
          id="unit1-exam-view"
          className="u1e-shell flex min-h-[100dvh] items-center justify-center bg-[var(--canvas-desk)] p-4"
        >
          <main className="max-w-sm space-y-3 rounded-[var(--radius-xl)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-6 text-center">
            <p className="font-bold text-[var(--ink-muted)]">لا يوجد تقرير محفوظ بعد.</p>
            <PrimaryButton onClick={openFormalFresh}>ابدأ الاختبار الشامل</PrimaryButton>
          </main>
        </div>
      );
    }

    const wrongCount = rawReport.itemResults.filter((r) => !r.isCorrect).length;
    const rightCount = rawReport.itemResults.filter((r) => r.isCorrect).length;
    const visibleItems = rawReport.itemResults.filter((item) => {
      if (reviewFilter === 'wrong') return !item.isCorrect;
      if (reviewFilter === 'right') return item.isCorrect;
      return true;
    });
    const unitPts = computeUnit1ExamPoints(examState);
    const certDate = new Date(rawReport.submittedAt || Date.now()).toLocaleDateString('ar-JO', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    return (
      <div
        id="unit1-exam-view"
        className="u1e-shell flex min-h-[100dvh] flex-col bg-[var(--canvas-desk)] text-[var(--ink-dark)]"
      >
        <header className="sticky top-0 z-30 border-b border-[var(--border-muted)] bg-[var(--surface-card)]/95 px-3 py-2 backdrop-blur-sm">
          <div className="mx-auto flex max-w-[920px] items-center justify-between gap-2">
            <button
              id="u1e-exit-btn"
              type="button"
              onClick={handleExit}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] px-3 py-1.5 text-[length:var(--text-xs)] font-extrabold text-[var(--ink-dark)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>بوابة الاختبار</span>
            </button>

            <div className="min-w-0 text-center">
              <div className="truncate text-[length:var(--text-sm)] font-black">
                تقرير اختبار نهاية الوحدة الأولى
              </div>
              <div className="text-[length:var(--text-xs)] font-extrabold text-[var(--action-primary)]">
                <BidiNumber value={`${rawReport.correctCount} / ${rawReport.total} (${rawReport.pct}%)`} />
              </div>
            </div>

            <button
              id="u1e-ai-btn"
              type="button"
              onClick={() => {
                setReviewFocusQid(null);
                openTutor();
              }}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-sm)] border-2 border-[var(--action-primary-border)] bg-[var(--answer-selected-bg)] px-3 py-1.5 text-[length:var(--text-xs)] font-extrabold text-[var(--action-primary)]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">المعلم الذكي</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[920px] flex-1 space-y-5 p-4 pb-10">
          {/* Score Hero */}
          <section className="space-y-4 rounded-[var(--radius-xl)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-5 shadow-[var(--shadow-sm)]">
            <div className="flex flex-wrap items-start gap-3">
              <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 border-[var(--action-gold-border)] bg-[var(--brand-gold-wash)] text-[var(--gold-ink)]">
                <Trophy className="h-6 w-6" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1 space-y-1">
                <span
                  className={cn(
                    'inline-block rounded-[var(--radius-pill)] border px-3 py-0.5 text-[length:var(--text-xs)] font-extrabold',
                    rawReport.passed
                      ? 'border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)] text-[var(--answer-correct-ink)]'
                      : 'border-[var(--action-gold-border)] bg-[var(--brand-gold-wash)] text-[var(--gold-ink)]',
                  )}
                >
                  {rawReport.passed ? 'مجتاز بنجاح (80% فأعلى)' : 'قريب من الاجتياز (المطلوب 80%)'}
                </span>
                <h1 className="font-[family-name:var(--heading)] text-[length:var(--text-xl)] font-black">
                  {rawReport.passed
                    ? 'مبارك! أتقنت مهارات الوحدة الأولى'
                    : 'محاولة رائعة! راجع المهارات المحددة وحاول مجدداً'}
                </h1>
                <p className="text-[length:var(--text-sm)] font-bold text-[var(--ink-muted)]">
                  {rawReport.passed
                    ? 'استحققت شهادة إتمام الوحدة الأولى ومكافأة النقاط الكاملة. يمكنك مراجعة تفاصيل إجاباتك أدناه.'
                    : 'تعرّف على الدروس التي تحتاج مراجعة سريعة أدناه ثم أعد الاختبار لفتح شهادة الوحدة الأولى.'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="rounded-[var(--radius-md)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-3">
                <strong className="block text-[length:var(--text-lg)] font-black text-[var(--action-primary)]">
                  <BidiNumber value={`${rawReport.correctCount} / ${rawReport.total}`} />
                </strong>
                <span className="text-[length:var(--text-xs)] font-bold text-[var(--ink-muted)]">
                  إجابة صحيحة
                </span>
              </div>
              <div className="rounded-[var(--radius-md)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-3">
                <strong className="block text-[length:var(--text-lg)] font-black text-[var(--ink-dark)]">
                  <BidiNumber value={`${rawReport.pct}%`} />
                </strong>
                <span className="text-[length:var(--text-xs)] font-bold text-[var(--ink-muted)]">
                  النسبة المئوية
                </span>
              </div>
              <div className="rounded-[var(--radius-md)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-3">
                <strong className="block text-[length:var(--text-lg)] font-black text-[var(--gold-ink)]">
                  <BidiNumber value={`${unitPts} / 400`} />
                </strong>
                <span className="text-[length:var(--text-xs)] font-bold text-[var(--ink-muted)]">
                  نقاط الوحدة
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <PrimaryButton onClick={openFormalFresh}>إعادة الاختبار الشامل</PrimaryButton>
              <SecondaryButton onClick={handleExit}>العودة إلى بوابة الاختبار</SecondaryButton>
            </div>
          </section>

          {/* Printable Unit 1 Certificate */}
          {rawReport.passed ? (
            <section
              aria-labelledby="u1e-cert-heading"
              className="space-y-3 rounded-[var(--radius-xl)] border-2 border-[var(--action-gold-border)] bg-[var(--surface-card)] p-5"
            >
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="min-w-[220px] flex-1 space-y-1">
                  <label htmlFor="u1e-cert-name-input" className="block text-[length:var(--text-xs)] font-extrabold">
                    اسم الطالب/الطالبة في شهادة الوحدة:
                  </label>
                  <input
                    id="u1e-cert-name-input"
                    type="text"
                    maxLength={40}
                    placeholder="اكتب اسمك ليظهر في الشهادة..."
                    value={book.studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    className="min-h-[44px] w-full rounded-[var(--radius-md)] border-2 border-[var(--border-neutral)] bg-[var(--canvas-desk)] px-3 py-1.5 text-[length:var(--text-sm)] font-extrabold"
                  />
                </div>
                <PrimaryButton
                  startIcon={<Printer className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => window.print()}
                >
                  طباعة شهادة الوحدة
                </PrimaryButton>
              </div>

              <div className="space-y-2 rounded-[var(--radius-lg)] border-2 border-[var(--action-gold-border)] bg-[var(--brand-gold-wash)] p-5 text-center">
                <span className="text-[length:var(--text-xs)] font-extrabold text-[var(--gold-ink)]">
                  المملكة الأردنية الهاشمية · الرياضيات · الصف الخامس الابتدائي
                </span>
                <h2 id="u1e-cert-heading" className="font-[family-name:var(--heading)] text-[length:var(--text-2xl)] font-black text-[var(--ink-dark)]">
                  شهادة إتمام الوحدة الأولى
                </h2>
                <p className="text-[length:var(--text-sm)] font-bold text-[var(--ink-muted)]">
                  الأعداد: جمعها وطرحها (الصفحات <BidiNumber value="8 – 27" />)
                </p>
                <p className="text-[length:var(--text-xs)] font-bold text-[var(--ink-muted)]">
                  تُمنح هذه الشهادة تقديراً لتميّز
                </p>
                <div className="text-[length:var(--text-xl)] font-black text-[var(--action-primary)]">
                  {book.studentName.trim() || 'بطل/بطلة الرياضيات'}
                </div>
                <p className="mx-auto max-w-[580px] text-[length:var(--text-xs)] font-bold text-[var(--ink-dark)]">
                  لاجتيازه «اختبار نهاية الوحدة الأولى» وإتقانه مهارات القيمة المنزلية، مقارنة الأعداد، الجمع والطرح والتقدير، الأعداد السالبة، وتحليل الجداول.
                </p>
                <div className="flex flex-wrap justify-center gap-4 pt-2 text-[length:var(--text-xs)] font-extrabold text-[var(--ink-muted)]">
                  <span>
                    الدرجة: <BidiNumber value={`${rawReport.correctCount} / ${rawReport.total} (${rawReport.pct}%)`} />
                  </span>
                  <span>التاريخ: {certDate}</span>
                </div>
              </div>
            </section>
          ) : null}

          {/* Diagnostic Breakdown by Unit 1 Lessons */}
          <section
            aria-labelledby="u1e-diag-title"
            className="space-y-3 rounded-[var(--radius-xl)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-5"
          >
            <div>
              <h2 id="u1e-diag-title" className="font-[family-name:var(--heading)] text-[length:var(--text-lg)] font-black">
                التشخيص التربوي حسب دروس الوحدة الأولى
              </h2>
              <p className="text-[length:var(--text-xs)] font-bold text-[var(--ink-muted)]">
                تعرّف على أدائك في مهارات كل درس وانتقل مباشرة للمراجعة عند الحاجة.
              </p>
            </div>

            <div className="space-y-2.5">
              {rawReport.lessonBreakdown.map((lb) => (
                <div
                  key={lb.lesson}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border-2 border-[var(--border-muted)] bg-[var(--canvas-desk)] p-3"
                >
                  <div className="min-w-[200px] flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-[length:var(--text-sm)] font-extrabold">
                      <span>
                        الدرس <BidiNumber value={lb.lesson} />: {lb.title}
                      </span>
                      <span className="text-[var(--action-primary)]">
                        <BidiNumber value={`${lb.correct} / ${lb.total} (${lb.pct}%)`} />
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={`إتقان الدرس ${lb.lesson}`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={lb.pct}
                      className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]"
                    >
                      <div
                        className={cn(
                          'h-full rounded-full',
                          lb.needsReview ? 'bg-[var(--brand-gold)]' : 'bg-[var(--action-primary)]',
                        )}
                        style={{ width: `${lb.pct}%` }}
                      />
                    </div>
                  </div>
                  <SecondaryButton size="sm" onClick={() => onJumpToLesson(lb.lessonKey)}>
                    {lb.needsReview ? `راجع الدرس ${lb.lesson}` : `تصفّح الدرس ${lb.lesson}`}
                  </SecondaryButton>
                </div>
              ))}
            </div>
          </section>

          {/* Filterable Item-by-Item Review */}
          <section
            aria-labelledby="u1e-review-title"
            className="space-y-3 rounded-[var(--radius-xl)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="u1e-review-title" className="font-[family-name:var(--heading)] text-[length:var(--text-lg)] font-black">
                مراجعة الأسئلة والإجابات التفصيلية
              </h2>
              <div role="group" aria-label="تصفية مراجعة الأسئلة" className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all' as const, label: 'الكل', count: rawReport.total },
                  { id: 'wrong' as const, label: 'تحتاج مراجعة', count: wrongCount },
                  { id: 'right' as const, label: 'صحيحة', count: rightCount },
                ].map((f) => {
                  const active = reviewFilter === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setReviewFilter(f.id)}
                      className={cn(
                        'min-h-[44px] rounded-[var(--radius-pill)] border-2 px-3 py-1 text-[length:var(--text-xs)] font-extrabold',
                        active
                          ? 'border-[var(--action-primary)] bg-[var(--action-primary)] text-white'
                          : 'border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)]',
                      )}
                    >
                      {f.label} (<BidiNumber value={f.count} />)
                    </button>
                  );
                })}
              </div>
            </div>

            {visibleItems.length === 0 ? (
              <p className="rounded-[var(--radius-md)] border border-[var(--border-muted)] bg-[var(--canvas-desk)] p-4 text-center text-[length:var(--text-sm)] font-bold text-[var(--ink-muted)]">
                {reviewFilter === 'wrong'
                  ? 'ممتاز! لا توجد أي أخطاء في هذه المحاولة.'
                  : 'لا توجد عناصر ضمن هذا التصنيف.'}
              </p>
            ) : (
              <div className="space-y-2.5">
                {visibleItems.map((item) => (
                  <article
                    key={item.id}
                    className={cn(
                      'space-y-2 rounded-[var(--radius-md)] border-2 p-3.5',
                      item.isCorrect
                        ? 'border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)]/40'
                        : 'border-[var(--answer-wrong-border)] bg-[var(--answer-wrong-bg)]/40',
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[length:var(--text-xs)] font-extrabold">
                      <span className="inline-flex items-center gap-1.5">
                        {item.isCorrect ? (
                          <Check className="h-4 w-4 text-[var(--answer-correct-ink)]" aria-hidden="true" />
                        ) : (
                          <AlertCircle className="h-4 w-4 text-[var(--answer-wrong-ink)]" aria-hidden="true" />
                        )}
                        <span>
                          سؤال <BidiNumber value={item.id} /> · {item.isCorrect ? 'إجابة صحيحة' : 'تحتاج مراجعة'}
                        </span>
                      </span>
                      <span className="rounded-[var(--radius-pill)] bg-[var(--surface-card)] px-2.5 py-0.5 text-[var(--ink-muted)]">
                        الدرس <BidiNumber value={item.lessonRef} />
                      </span>
                    </div>

                    <p className="text-[length:var(--text-sm)] font-extrabold text-[var(--ink-dark)]">
                      <ExamBidiText text={item.prompt} />
                    </p>

                    <div className="grid grid-cols-1 gap-2 rounded-[var(--radius-sm)] bg-[var(--surface-card)] p-2.5 text-[length:var(--text-xs)] sm:grid-cols-2">
                      <div>
                        <small className="block font-bold text-[var(--ink-muted)]">إجابتك:</small>
                        <strong className="font-black">
                          <ExamBidiText text={item.userSummary} />
                        </strong>
                      </div>
                      <div>
                        <small className="block font-bold text-[var(--ink-muted)]">الإجابة المعتمدة:</small>
                        <strong className="font-black text-[var(--action-primary)]">
                          <ExamBidiText text={item.correctSummary} />
                        </strong>
                      </div>
                    </div>

                    <p className="text-[length:var(--text-xs)] font-bold text-[var(--ink-dark)]">
                      <ExamBidiText text={item.feedback} />
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        setReviewFocusQid(item.id);
                        openTutor('explain');
                      }}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-pill)] border-2 border-[var(--action-primary-border)] bg-[var(--surface-card)] px-3 py-1 text-[length:var(--text-xs)] font-extrabold text-[var(--action-primary)] hover:bg-[var(--answer-selected-bg)]"
                    >
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                      <span>اسأل المعلم الذكي عن هذا السؤال</span>
                    </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    );
  }

  // ===========================================================================
  // 3. Active Question Runner View (Formal 1–21 Exam OR Practice Section)
  // ===========================================================================
  if (!currentQuestion) return null;

  const isFormal = viewMode === 'formal';
  const total = activeQuestions.length;
  const pct = Math.round(((questionIndex + 1) / Math.max(1, total)) * 100);
  const labLabel = !isFormal ? getLabLabel(currentQuestion) : '';
  const isFlagged = isFormal && examState.formal.flagged.includes(currentQuestion.id);
  const lessonMeta = UNIT1_LESSON_META[currentQuestion.lessonRef];
  const currentEval = evaluateUnit1ExamQuestion(currentQuestion, currentAnswer);
  const passedPracticeNow = Boolean(checkedState?.isCorrect);

  // Compute unanswered & flagged for submit modal
  const unansweredIds = submitModalOpen
    ? UNIT1_EXAM_QUESTIONS.filter(
        (item) => !evaluateUnit1ExamQuestion(item, examState.formal.answers[String(item.id)]).isAnswered,
      ).map((item) => item.id)
    : [];
  const flaggedSorted = submitModalOpen
    ? examState.formal.flagged.slice().sort((a, b) => a - b)
    : [];
  const needsAttentionIds = submitModalOpen
    ? Array.from(new Set([...unansweredIds, ...flaggedSorted])).sort((a, b) => a - b)
    : [];

  return (
    <div
      id="unit1-exam-view"
      className="u1e-shell flex min-h-[100dvh] flex-col bg-[var(--canvas-desk)] text-[var(--ink-dark)]"
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-muted)] bg-[var(--surface-card)]/95 px-3 py-2 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[960px] items-center justify-between gap-2">
          <button
            id="u1e-exit-btn"
            type="button"
            aria-label={isFormal ? 'حفظ التقدم والعودة إلى بوابة الاختبار' : 'العودة إلى بوابة الاختبار'}
            onClick={handleExit}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] px-2.5 py-1.5 text-[length:var(--text-xs)] font-extrabold text-[var(--ink-dark)] hover:bg-[var(--surface-muted)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{isFormal ? 'حفظ وخروج' : 'بوابة الاختبار'}</span>
          </button>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2 text-[length:var(--text-xs)] font-extrabold">
              <span className="truncate text-[var(--ink-dark)]">
                {isFormal ? 'الاختبار الشامل للوحدة 1' : activeSectionMeta.title}
              </span>
              <span id="u1e-formal-counter" className="shrink-0 text-[var(--action-primary)]">
                {isFormal ? (
                  <>
                    أُجيب <BidiNumber value={answeredFormalCount} /> من <BidiNumber value={21} />
                  </>
                ) : (
                  <>
                    السؤال <BidiNumber value={questionIndex + 1} /> من <BidiNumber value={total} />
                  </>
                )}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="تقدّم الأسئلة"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]"
            >
              <div
                className="h-full rounded-full bg-[var(--action-primary)] transition-[width] duration-200"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {labLabel ? (
              <button
                id="u1e-lab-btn"
                type="button"
                aria-label={`فتح ${labLabel}`}
                title={labLabel}
                onClick={() => openQuestionLab(currentQuestion)}
                className="inline-flex min-h-[44px] items-center gap-1 rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] px-2.5 py-1.5 text-[length:var(--text-xs)] font-extrabold text-[var(--ink-dark)] hover:bg-[var(--surface-muted)]"
              >
                <FlaskConical className="h-4 w-4 text-[var(--action-primary)]" aria-hidden="true" />
                <span className="hidden md:inline">{labLabel}</span>
              </button>
            ) : null}

            <button
              id="u1e-audio-btn"
              type="button"
              aria-label="استمع لقراءة السؤال"
              onClick={speakCurrentQuestion}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-[var(--radius-sm)] border-2 border-[var(--border-neutral)] bg-[var(--surface-card)] px-2 py-1.5 text-[length:var(--text-xs)] font-extrabold text-[var(--ink-dark)] hover:bg-[var(--surface-muted)]"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              <span className="hidden lg:inline">استمع</span>
            </button>

            <button
              id="u1e-ai-btn"
              type="button"
              aria-label="افتح المعلم الذكي"
              onClick={() => openTutor()}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-[var(--radius-sm)] border-2 border-[var(--action-primary-border)] bg-[var(--answer-selected-bg)] px-2.5 py-1.5 text-[length:var(--text-xs)] font-extrabold text-[var(--action-primary)] hover:bg-[var(--action-primary)] hover:text-white"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">{isFormal ? 'تلميح ذكي' : 'المعلم الذكي'}</span>
            </button>

            {isFormal ? (
              <button
                id="u1e-top-submit-btn"
                type="button"
                onClick={() => setSubmitModalOpen(true)}
                className="inline-flex min-h-[44px] items-center rounded-[var(--radius-sm)] border-2 border-[var(--action-primary)] bg-[var(--action-primary)] px-3 py-1.5 text-[length:var(--text-xs)] font-black text-white hover:opacity-95"
              >
                تسليم
              </button>
            ) : null}
          </div>
        </div>
      </header>

      {/* Formal Exam 1-21 Navigator Strip */}
      {isFormal ? (
        <nav
          aria-label="التنقل بين أسئلة الاختبار الـ 21"
          className="border-b border-[var(--border-muted)] bg-[var(--surface-muted)] px-3 py-2"
        >
          <div
            ref={navStripRef}
            className="mx-auto flex max-w-[960px] items-center gap-1.5 overflow-x-auto pb-0.5"
          >
            {UNIT1_EXAM_QUESTIONS.map((item, idx) => {
              const isCur = idx === questionIndex;
              const isAns = evaluateUnit1ExamQuestion(
                item,
                examState.formal.answers[String(item.id)],
              ).isAnswered;
              const isFlag = examState.formal.flagged.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  data-qid={String(item.id)}
                  aria-current={isCur ? 'step' : undefined}
                  aria-label={`السؤال ${item.id}${isAns ? '، مُجاب' : '، غير مُجاب'}${isFlag ? '، مميّز للمراجعة' : ''}`}
                  onClick={() => jumpFormalQuestion(idx)}
                  className={cn(
                    'u1e-nav-pill inline-flex h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-[var(--radius-sm)] border-2 text-[length:var(--text-sm)] font-black transition-colors focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]',
                    isCur && 'is-current border-[var(--action-primary)] bg-[var(--action-primary)] text-white',
                    !isCur && isFlag && 'is-flagged border-[var(--action-gold-border)] bg-[var(--brand-gold-wash)] text-[var(--gold-ink)]',
                    !isCur && !isFlag && isAns && 'is-answered border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)] text-[var(--answer-correct-ink)]',
                    !isCur && !isFlag && !isAns && 'border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-dark)]',
                  )}
                >
                  <BidiNumber value={item.id} />
                </button>
              );
            })}
          </div>
        </nav>
      ) : null}

      {/* Main Question Stage */}
      <main ref={stageRef} className="mx-auto flex w-full max-w-[920px] flex-1 flex-col p-3 pb-6 sm:p-5">
        <article className="u1e-q-card space-y-4 rounded-[var(--radius-xl)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-4 shadow-[var(--shadow-sm)] sm:p-6">
          {/* Badges + Flag */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-[length:var(--text-xs)] font-extrabold">
              <span className="rounded-[var(--radius-pill)] border border-[var(--action-primary-border)] bg-[var(--answer-selected-bg)] px-2.5 py-1 text-[var(--action-primary)]">
                س <BidiNumber value={currentQuestion.id} /> · ص <BidiNumber value={currentQuestion.page} />
              </span>
              <span className="rounded-[var(--radius-pill)] border border-[var(--border-muted)] bg-[var(--canvas-desk)] px-2.5 py-1 text-[var(--ink-muted)]">
                الدرس <BidiNumber value={lessonMeta.num} />
                <span className="hidden sm:inline">: {lessonMeta.title}</span>
              </span>
            </div>

            {isFormal ? (
              <button
                id="u1e-flag-btn"
                type="button"
                aria-pressed={isFlagged}
                aria-label={isFlagged ? 'إزالة تمييز السؤال للمراجعة' : 'تمييز السؤال للمراجعة'}
                onClick={() => toggleFormalFlag(currentQuestion.id)}
                className={cn(
                  'inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-pill)] border-2 px-3 py-1 text-[length:var(--text-xs)] font-extrabold',
                  isFlagged
                    ? 'border-[var(--action-gold-border)] bg-[var(--brand-gold-wash)] text-[var(--gold-ink)]'
                    : 'border-[var(--border-neutral)] bg-[var(--surface-card)] text-[var(--ink-muted)]',
                )}
              >
                <Flag className="h-4 w-4" aria-hidden="true" />
                <span>{isFlagged ? 'مميّز' : 'ميّز'}</span>
              </button>
            ) : null}
          </div>

          {currentQuestion.groupLabel ? (
            <p className="text-[length:var(--text-xs)] font-extrabold text-[var(--ink-muted)]">
              <ExamBidiText text={currentQuestion.groupLabel} />
            </p>
          ) : null}

          <h1 className="u1e-q-prompt font-[family-name:var(--heading)] text-[length:var(--text-lg)] leading-snug font-black text-[var(--ink-dark)] sm:text-[length:var(--text-xl)]">
            <ExamBidiText text={currentQuestion.prompt} />
          </h1>

          <Unit1ExamQuestionWidget
            key={currentQuestion.id}
            q={currentQuestion}
            answer={currentAnswer}
            isPractice={!isFormal}
            onChange={(val) => handleAnswerChange(currentQuestion.id, val)}
            onEnterPress={!isFormal ? handlePracticeCheck : undefined}
          />

          {/* Progressive 3-Tier Hints (Practice Mode ONLY) */}
          {!isFormal && currentQuestion.hints.length > 0 ? (
            <div className="space-y-2 border-t border-[var(--border-muted)] pt-3">
              <button
                type="button"
                aria-expanded={hintTier > 0}
                disabled={hintTier >= currentQuestion.hints.length}
                onClick={() =>
                  setHintTier((t) => Math.min(currentQuestion.hints.length, t + 1))
                }
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[var(--radius-pill)] border-2 border-[var(--action-gold-border)] bg-[var(--brand-gold-wash)] px-3.5 py-1.5 text-[length:var(--text-xs)] font-extrabold text-[var(--gold-ink)] disabled:opacity-60"
              >
                <Lightbulb className="h-4 w-4" aria-hidden="true" />
                <span>
                  {hintTier === 0
                    ? `تلميح متدرّج (1 من ${currentQuestion.hints.length})`
                    : hintTier < currentQuestion.hints.length
                      ? `اطلب التلميح التالي (${hintTier + 1} من ${currentQuestion.hints.length})`
                      : `ظهرت جميع التلميحات (${currentQuestion.hints.length} من ${currentQuestion.hints.length})`}
                </span>
              </button>

              {hintTier > 0 ? (
                <div className="space-y-1.5">
                  {currentQuestion.hints.slice(0, hintTier).map((h, i) => (
                    <p
                      key={i}
                      className="rounded-[var(--radius-md)] border border-[var(--action-gold-border)] bg-[var(--brand-gold-wash)]/60 px-3 py-2 text-[length:var(--text-xs)] font-bold text-[var(--ink-dark)]"
                    >
                      <strong>
                        تلميح <BidiNumber value={i + 1} />:
                      </strong>{' '}
                      <ExamBidiText text={h} />
                    </p>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}
        </article>
      </main>

      {/* Sticky Bottom Action Dock */}
      <footer className="sticky bottom-0 z-20 border-t border-[var(--border-muted)] bg-[var(--surface-card)]/95 px-3 py-2.5 backdrop-blur-sm">
        <div className="mx-auto max-w-[920px] space-y-2">
          {!isFormal && checkedState ? (
            <div
              id="u1e-practice-feedback"
              role="status"
              aria-live="polite"
              className={cn(
                'flex items-start gap-2 rounded-[var(--radius-md)] border-2 px-3 py-2 text-[length:var(--text-xs)] font-extrabold',
                checkedState.isCorrect
                  ? 'border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)] text-[var(--answer-correct-ink)]'
                  : checkedState.isWarning
                    ? 'border-[var(--action-gold-border)] bg-[var(--brand-gold-wash)] text-[var(--gold-ink)]'
                    : 'border-[var(--answer-wrong-border)] bg-[var(--answer-wrong-bg)] text-[var(--answer-wrong-ink)]',
              )}
            >
              {checkedState.isCorrect ? (
                <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                <ExamBidiText text={checkedState.message} />
              </span>
            </div>
          ) : null}

          {!isFormal ? (
            <div className="flex items-center justify-between gap-2">
              {questionIndex > 0 ? (
                <SecondaryButton
                  id="u1e-practice-prev"
                  startIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => {
                    setQuestionIndex((i) => Math.max(0, i - 1));
                    setHintTier(0);
                    setCheckedState(null);
                  }}
                >
                  السابق
                </SecondaryButton>
              ) : (
                <span />
              )}
              <PrimaryButton
                id="u1e-primary-action"
                disabled={!passedPracticeNow && !currentEval.isAnswered}
                startIcon={passedPracticeNow ? undefined : <Check className="h-4 w-4" aria-hidden="true" />}
                endIcon={passedPracticeNow ? <ArrowLeft className="h-4 w-4" aria-hidden="true" /> : undefined}
                onClick={handlePracticeCheck}
              >
                {passedPracticeNow
                  ? questionIndex === total - 1
                    ? 'إنهاء القسم وعرض النتيجة'
                    : 'السؤال التالي'
                  : 'تحقّق من الإجابة'}
              </PrimaryButton>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <SecondaryButton
                id="u1e-formal-prev"
                disabled={questionIndex === 0}
                startIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
                onClick={() => jumpFormalQuestion(questionIndex - 1)}
              >
                السابق
              </SecondaryButton>

              {questionIndex === total - 1 ? (
                <PrimaryButton
                  id="u1e-formal-finish"
                  startIcon={<Check className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => setSubmitModalOpen(true)}
                >
                  مراجعة وتسليم الاختبار
                </PrimaryButton>
              ) : (
                <PrimaryButton
                  id="u1e-formal-next"
                  endIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => jumpFormalQuestion(questionIndex + 1)}
                >
                  السؤال التالي
                </PrimaryButton>
              )}
            </div>
          )}
        </div>
      </footer>

      {/* Submit Confirmation Modal */}
      {submitModalOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSubmitModalOpen(false);
          }}
        >
          <dialog
            id="u1e-submit-dialog"
            open
            aria-labelledby="u1e-submit-title"
            className="relative m-0 w-[min(94vw,480px)] space-y-4 rounded-[var(--radius-xl)] border-2 border-[var(--border-muted)] bg-[var(--surface-card)] p-5 text-[var(--ink-dark)] shadow-[var(--shadow-md)]"
          >
            <h2 id="u1e-submit-title" className="font-[family-name:var(--heading)] text-[length:var(--text-lg)] font-black">
              تسليم اختبار نهاية الوحدة الأولى
            </h2>
            <p className="text-[length:var(--text-sm)] font-bold text-[var(--ink-muted)]">
              أجبت عن <strong><BidiNumber value={`${21 - unansweredIds.length} / 21`} /></strong> سؤالاً
              {unansweredIds.length > 0 ? (
                <>
                  ، وبقيت <strong><BidiNumber value={unansweredIds.length} /></strong> أسئلة دون إجابة.
                </>
              ) : (
                '؛ جميع الأسئلة مُجابة وجاهزة للتصحيح!'
              )}
              {flaggedSorted.length > 0 ? (
                <>
                  {' '}
                  لديك <strong><BidiNumber value={flaggedSorted.length} /></strong> أسئلة مميّزة للمراجعة.
                </>
              ) : null}
            </p>

            {needsAttentionIds.length > 0 ? (
              <div className="space-y-2">
                <p className="text-[length:var(--text-xs)] font-extrabold text-[var(--ink-muted)]">
                  انتقل بسرعة لمراجعة الأسئلة غير المجابة أو المميّزة:
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {needsAttentionIds.map((qid) => (
                    <button
                      key={qid}
                      type="button"
                      onClick={() => {
                        setSubmitModalOpen(false);
                        jumpFormalQuestion(qid - 1);
                      }}
                      className={cn(
                        'min-h-[44px] rounded-[var(--radius-pill)] border-2 px-3 py-1 text-[length:var(--text-xs)] font-black',
                        flaggedSorted.includes(qid)
                          ? 'border-[var(--action-gold-border)] bg-[var(--brand-gold-wash)] text-[var(--gold-ink)]'
                          : 'border-[var(--border-neutral)] bg-[var(--canvas-desk)] text-[var(--ink-dark)]',
                      )}
                    >
                      س <BidiNumber value={qid} />
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="flex flex-wrap gap-2 pt-1">
              <PrimaryButton id="u1e-submit-confirm" onClick={submitFormalExamNow}>
                اعتماد وتسليم الاختبار
              </PrimaryButton>
              <SecondaryButton id="u1e-submit-cancel" onClick={() => setSubmitModalOpen(false)}>
                متابعة المراجعة
              </SecondaryButton>
            </div>
          </dialog>
        </div>
      ) : null}
    </div>
  );
}
