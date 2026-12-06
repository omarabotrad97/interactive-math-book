import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildComputedMathReply,
  buildSlideAwareFallback,
  deriveRouteTutorContext,
} from './tutorClient';
import { createDefaultBookState } from '../stores/persistence';
import { useBookStore } from '../stores/useBookStore';

describe('tutorClient math computations & slide context', () => {
  it('computes accurate offline explanations for place value, comparison, ops, neg line & table', () => {
    const pv = buildComputedMathReply('ما القيمة المنزلية للرقم 5 في 2,540,310؟', { lesson: 1 });
    assert.ok(pv && pv.includes('500,000'));

    const cmp = buildComputedMathReply('قارن بين 3,759,120 و 3,456,210', { lesson: 2 });
    assert.ok(cmp && cmp.includes('3,759,120 > 3,456,210'));

    const ops = buildComputedMathReply('احسب 3,421,664 + 1,897,632', { lesson: 3 });
    assert.ok(ops && ops.includes('5,319,296'));

    const neg = buildComputedMathReply('اشرح العدد -6 تحت الصفر', { lesson: 4 });
    assert.ok(neg && neg.includes('-6') && neg.includes('+6'));

    const tbl = buildComputedMathReply('يدخر 4 دنانير كل أسبوع لمدة 6 أسابيع', { lesson: 5 });
    assert.ok(tbl && tbl.includes('24'));
  });

  it('enforces Socratic non-spoiling hints in exam mode and supports Grade 1 routes', () => {
    const book = createDefaultBookState();
    const examCtx = deriveRouteTutorContext('/lesson/unit1_exam', book, 0, false);
    assert.equal(examCtx.lesson, 6);

    const socratic = buildSlideAwareFallback('hint', 'تلميح', {
      ...examCtx,
      examSocraticMode: true,
      linkedLesson: 2,
    });
    assert.ok(socratic.includes('دون كشف الجواب') && socratic.includes('منازل'));

    const g1Ctx = deriveRouteTutorContext('/g1/u0-lesson4', book, 0, false);
    assert.equal(g1Ctx.grade, 'grade1');
    const g1Hint = buildSlideAwareFallback('hint', 'تلميح', g1Ctx);
    assert.ok(g1Hint.includes('تلميح لطيف'));
  });

  it('awards +10 AI quiz bonus points up to 3 rewards per day without duplicates', () => {
    useBookStore.getState().resetAllProgress();
    const basePts = useBookStore.getState().totalPoints;

    assert.equal(useBookStore.getState().awardAiQuizBonus('q_1'), true);
    assert.equal(useBookStore.getState().awardAiQuizBonus('q_1'), false);
    assert.equal(useBookStore.getState().awardAiQuizBonus('q_2'), true);
    assert.equal(useBookStore.getState().awardAiQuizBonus('q_3'), true);
    assert.equal(useBookStore.getState().awardAiQuizBonus('q_4'), false);

    const after = useBookStore.getState();
    assert.equal(after.book.aiQuiz.rewarded, 3);
    assert.equal(after.totalPoints, basePts + 30);
  });
});
