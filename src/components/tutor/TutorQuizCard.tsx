import { useState } from 'react';
import type { GeneratedQuiz } from '../../../lib/tutor-engine';
import { useAudioFeedback } from '../../hooks/useAudioFeedback';
import { useBookStore } from '../../stores/useBookStore';
import { BidiNumber } from '../ui';
import { MathInlineText } from './RichMathText';

export interface TutorQuizCardProps {
  quiz: GeneratedQuiz;
}

/**
 * Interactive 4-option formative quiz embedded in the AI Tutor stream.
 * Awards +10 bonus points up to 3 times per calendar day cleanly via `useBookStore`.
 */
export function TutorQuizCard({ quiz }: TutorQuizCardProps) {
  const { playTone, haptic } = useAudioFeedback();
  const rewardedToday = useBookStore((s) => Math.min(3, Math.max(0, s.book.aiQuiz?.rewarded || 0)));
  const awardAiQuizBonus = useBookStore((s) => s.awardAiQuizBonus);

  const [solved, setSolved] = useState(false);
  const [wrongIndices, setWrongIndices] = useState<number[]>([]);
  const [rewardMsg, setRewardMsg] = useState('');

  const handleChoose = (idx: number) => {
    if (solved) return;
    if (idx === Number(quiz.correctIndex)) {
      setSolved(true);
      playTone(true, 523.25);
      haptic(true);
      const granted = awardAiQuizBonus(quiz.id || '');
      setRewardMsg(
        granted ? 'إجابة صحيحة! +10 نقاط مكافأة. ' : 'إجابة صحيحة! ',
      );
    } else {
      playTone(false, 240);
      haptic(false);
      setWrongIndices((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
    }
  };

  return (
    <div
      className="mt-2.5 rounded-[var(--radius-md)] border border-[var(--border-neutral)] bg-[var(--surface-card)] p-3 shadow-[var(--shadow-xs)]"
      data-quiz-id={quiz.id}
    >
      {rewardedToday >= 3 && !solved ? (
        <div className="mb-2 rounded-[var(--radius-xs)] border border-[var(--brand-gold-border)] bg-[var(--brand-gold-wash)] px-2.5 py-1 text-[var(--text-2xs)] font-bold text-[var(--gold-ink)]">
          أنهيت مكافآت اليوم (<BidiNumber value="3" /> من <BidiNumber value="3" />) — التدريب متاح لتعزيز إتقانك
        </div>
      ) : null}

      <h4 className="mb-2 text-[var(--text-sm)] font-extrabold leading-relaxed text-[var(--ink-dark)]">
        <MathInlineText text={quiz.question} />
      </h4>

      <div className="grid gap-2">
        {quiz.options.map((opt: string, idx: number) => {
          const isCorrect = solved && idx === Number(quiz.correctIndex);
          const isWrong = wrongIndices.includes(idx);
          return (
            <button
              key={idx}
              type="button"
              disabled={solved}
              onClick={() => handleChoose(idx)}
              className={[
                'min-h-[var(--touch-min)] w-full rounded-[var(--radius-sm)] border px-3 py-2 text-start text-[var(--text-xs)] font-bold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] disabled:cursor-default',
                isCorrect
                  ? 'border-[var(--success-border)] bg-[var(--success-wash)] text-[var(--success-ink)]'
                  : isWrong
                    ? 'border-[var(--red)] bg-[color-mix(in_srgb,var(--red)_10%,var(--surface-card))] text-[var(--red)]'
                    : 'border-[var(--border-muted)] bg-[var(--surface-muted)] text-[var(--ink-dark)] hover:bg-[var(--surface-subtle)]',
              ].join(' ')}
            >
              <MathInlineText text={opt} />
            </button>
          );
        })}
      </div>

      {solved || wrongIndices.length > 0 ? (
        <p
          aria-live="polite"
          className={[
            'mt-2.5 rounded-[var(--radius-sm)] border px-2.5 py-2 text-[var(--text-xs)] leading-relaxed',
            solved
              ? 'border-[var(--success-border)] bg-[var(--success-wash)] text-[var(--success-ink)]'
              : 'border-[var(--warn-border)] bg-[var(--warn-wash)] text-[var(--warn-ink)]',
          ].join(' ')}
        >
          {solved ? (
            <MathInlineText text={`${rewardMsg}${quiz.explanation || ''}`} />
          ) : (
            'ليست الإجابة الدقيقة؛ راجع فكرة الدرس وجرّب خياراً آخر.'
          )}
        </p>
      ) : null}
    </div>
  );
}
