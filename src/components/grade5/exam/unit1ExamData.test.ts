import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  UNIT1_EXAM_QUESTIONS,
  UNIT1_EXAM_SECTIONS,
  computeUnit1ExamReport,
  evaluateUnit1ExamQuestion,
  getQuestionById,
  getSectionQuestions,
  parseExamInt,
} from './unit1ExamData';

describe('unit1ExamData & pure evaluators', () => {
  it('contains all 21 textbook questions across 3 sections with unique IDs 1..21', () => {
    assert.equal(UNIT1_EXAM_QUESTIONS.length, 21);
    assert.equal(UNIT1_EXAM_SECTIONS.length, 3);
    assert.equal(getSectionQuestions(0).length, 10);
    assert.equal(getSectionQuestions(1).length, 8);
    assert.equal(getSectionQuestions(2).length, 3);
    const ids = UNIT1_EXAM_QUESTIONS.map((q) => q.id);
    assert.deepEqual(ids, Array.from({ length: 21 }, (_, i) => i + 1));
  });

  it('parses Arabic-Indic, Persian, comma-grouped, and signed integers accurately', () => {
    assert.equal(parseExamInt('٨،٠٩٠،٤٠٧', false), 8090407);
    assert.equal(parseExamInt('1,600,205', false), 1600205);
    assert.equal(parseExamInt('−5', true), -5);
    assert.equal(parseExamInt('-5', false), null);
    assert.equal(parseExamInt('abc', true), null);
  });

  it('evaluates dual-accepted estimation Q11 and multi-part widgets Q15, Q16, Q17 accurately', () => {
    const q11 = getQuestionById(11)!;
    assert.equal(evaluateUnit1ExamQuestion(q11, { raw: '6,000,000' }).isCorrect, true);
    assert.equal(evaluateUnit1ExamQuestion(q11, { raw: '5,800,000' }).isCorrect, true);
    assert.equal(evaluateUnit1ExamQuestion(q11, { raw: '5,000,000' }).isCorrect, false);

    const q15 = getQuestionById(15)!;
    assert.equal(
      evaluateUnit1ExamQuestion(q15, { highVal: 800000, lowVal: 80, op: 'mul', factor: 10000 }).isCorrect,
      true,
    );
    assert.equal(
      evaluateUnit1ExamQuestion(q15, { highVal: 800000, lowVal: 80, op: 'div', factor: 10000 }).isCorrect,
      true,
    );
    assert.equal(
      evaluateUnit1ExamQuestion(q15, { highVal: 800000, lowVal: 80, op: 'mul', factor: 1000 }).partial,
      true,
    );

    const q16 = getQuestionById(16)!;
    assert.equal(
      evaluateUnit1ExamQuestion(q16, { order: ['amman', 'irbid', 'zarqa'], touched: false }).isAnswered,
      false,
    );
    assert.equal(
      evaluateUnit1ExamQuestion(q16, { order: ['amman', 'irbid', 'zarqa'], touched: true }).isCorrect,
      true,
    );

    const q17 = getQuestionById(17)!;
    assert.equal(
      evaluateUnit1ExamQuestion(q17, { aprilSum: '3901360', novemberSum: '3911290', symbol: '<' }).isCorrect,
      true,
    );
    assert.equal(
      evaluateUnit1ExamQuestion(q17, { aprilSum: '3901360', novemberSum: '3911290', symbol: '>' }).partial,
      true,
    );
  });

  it('computes full exam report with 80% pass threshold and per-lesson breakdown', () => {
    const perfectAnswers: Record<string, unknown> = {
      1: { key: 'c' },
      2: { key: 'b' },
      3: { key: 'b' },
      4: { key: 'd' },
      5: { key: 'b' },
      6: { key: 'c' },
      7: { key: 'c' },
      8: { symbol: '<' },
      9: { symbol: '>' },
      10: { raw: '-5' },
      11: { raw: '6000000' },
      12: { raw: '3000000' },
      13: { raw: '1600205' },
      14: { raw: '3000801' },
      15: { highVal: 800000, lowVal: 80, op: 'mul', factor: 10000 },
      16: { order: ['amman', 'irbid', 'zarqa'], touched: true },
      17: { aprilSum: '3901360', novemberSum: '3911290', symbol: '<' },
      18: { raw: '100000' },
      19: { key: 'd' },
      20: { key: 'a' },
      21: { key: 'b' },
    };

    const report = computeUnit1ExamReport(perfectAnswers);
    assert.equal(report.total, 21);
    assert.equal(report.answeredCount, 21);
    assert.equal(report.correctCount, 21);
    assert.equal(report.pct, 100);
    assert.equal(report.passed, true);
    assert.equal(report.lessonBreakdown.every((b) => !b.needsReview), true);

    const emptyReport = computeUnit1ExamReport({});
    assert.equal(emptyReport.correctCount, 0);
    assert.equal(emptyReport.passed, false);
    assert.equal(emptyReport.lessonBreakdown.every((b) => b.needsReview), true);
  });
});
