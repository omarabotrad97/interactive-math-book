import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeTotalPoints,
  computeUnit1ExamPoints,
  createDefaultBookState,
  createDefaultUnit1ExamState,
  getLocalDateString,
  hasAnySavedProgress,
  hydrateBookState,
  isL1NodeCompleted,
  isL1NodeUnlocked,
  serializeBookState,
} from './persistence.ts';
import { GRADE1_LESSONS } from '../data/grade1Registry.ts';

describe('Grade 1 registry & persistence round-trip', () => {
  it('includes all 5 Grade 1 Unit 0 lessons with exact slide counts', () => {
    assert.deepEqual(
      GRADE1_LESSONS.map((l) => [l.storeKey, l.defaultTotalSlides]),
      [
        ['u0Lesson1', 16],
        ['u0Lesson2', 15],
        ['u0Lesson3', 11],
        ['u0Lesson4', 13],
        ['u0Lesson5', 18],
      ],
    );
  });

  it('hydrates and serializes full legacy state JSON losslessly', () => {
    const legacyPayload = {
      scene: 1,
      cursors: [2, 4],
      completed: [0, 1, 2],
      hearts: 2,
      errors: 3,
      muted: true,
      studentName: 'سارة',
      streak: 4,
      maxSessionStreak: 7,
      badges: ['million-reader', 'zero-hunter'],
      nodesCompleted: [0, 1, 2, 3],
      nodeStars: { '0': 3, '2': 2, '3': 1 },
      viewedSlides: [[0, 1], [0]],
      unitProjectDone: true,
      unit2ProjectDone: false,
      activeGrade: 'grade5',
      mapSubView: 'lesson2',
      lastActiveLesson: 'lesson2',
      grade1: {
        lastActiveLesson: 'u0Lesson5',
        u0Lesson5: {
          started: true,
          lastSlideIndex: 12,
          completedSlides: ['l5_warmup_six', 'l5_learn_six'],
          slideRecords: { l5_learn_six: { attempts: 1 } },
        },
      },
      lesson2: {
        activeNode: 3,
        completedNodes: [0, 1, 14],
        nodeStars: { '0': 3, '1': 2, '14': 3 },
        expandedStages: [0, 4],
        unlocked: true,
        records: { '0': { index: 1, passed: [0, 1], errors: 0, data: {} } },
      },
      unit1Exam: {
        sections: {
          0: { index: 2, passed: [1, 2], assisted: [], errors: 0, stars: 3, completed: true, answers: { '1': 'a' } },
          1: { index: 0, passed: [], assisted: [], errors: 0, stars: 0, completed: false, answers: {} },
          2: { index: 0, passed: [], assisted: [], errors: 0, stars: 0, completed: false, answers: {} },
        },
        formal: {
          status: 'submitted',
          activeIndex: 20,
          answers: {},
          flagged: [5],
          attempts: 1,
          bestScore: 19,
          bestPct: 90,
          passed: true,
          lastResult: null,
        },
      },
      questsDone: [0, 1],
      infiniteStats: { solved: 5, streak: 2, maxStreak: 3, bonusPoints: 15 },
      aiQuiz: { day: '2020-01-01', rewarded: 3, seen: ['q1'] },
    };

    const hydrated = hydrateBookState(JSON.stringify(legacyPayload));
    assert.equal(hydrated.studentName, 'سارة');
    assert.equal(hydrated.muted, true);
    assert.equal(hydrated.activeGrade, 'grade5');
    assert.equal(hydrated.grade1.lastActiveLesson, 'u0Lesson5');
    assert.equal(hydrated.grade1.u0Lesson5.lastSlideIndex, 12);
    assert.deepEqual(hydrated.grade1.u0Lesson5.completedSlides, ['l5_warmup_six', 'l5_learn_six']);
    // Outdated aiQuiz day resets daily reward counter
    assert.equal(hydrated.aiQuiz.day, getLocalDateString());
    assert.equal(hydrated.aiQuiz.rewarded, 0);
    assert.equal(hasAnySavedProgress(hydrated), true);

    const serialized = serializeBookState(hydrated);
    const rehydrated = hydrateBookState(serialized);
    assert.deepEqual(rehydrated.completed, [0, 1, 2]);
    assert.deepEqual(rehydrated.nodesCompleted, [0, 1, 2, 3]);
    assert.deepEqual(rehydrated.lesson2?.completedNodes, [0, 1, 14]);
    assert.equal(computeTotalPoints(rehydrated), computeTotalPoints(hydrated));
  });
});

describe('computeTotalPoints & node unlock rules', () => {
  it('computes exact points matching legacy state.js + state-and-map formulas', () => {
    const st = createDefaultBookState();
    st.completed = [0, 1]; // 2 * 20 = 40
    st.nodesCompleted = [0, 2]; // 2 * 5 = 10
    st.nodeStars = { '0': 3, '2': 2 }; // 15 + 10 = 25
    st.questsDone = [0, 1, 2]; // 3 * 5 = 15
    st.infiniteStats.bonusPoints = 10; // 10
    st.unitProjectDone = true; // 25
    st.unit2ProjectDone = true; // 25

    // Lesson 2: node 0 (15) + node 14 (40) = 55
    st.lesson2 = {
      activeNode: 0,
      completedNodes: [0, 14],
      nodeStars: {},
      expandedStages: [0],
      records: {},
      stats: null,
      exitTicket: null,
      unlocked: true,
    };

    // Unit 1 Exam: section 0 done (60) + formal passed (220) = 280
    st.unit1Exam = createDefaultUnit1ExamState();
    st.unit1Exam.sections[0].completed = true;
    st.unit1Exam.formal.passed = true;

    assert.equal(computeUnit1ExamPoints(st.unit1Exam), 280);
    assert.equal(
      computeTotalPoints(st),
      40 + 10 + 25 + 15 + 10 + 25 + 25 + 55 + 280,
    );
  });

  it('respects testModeEnabled for sequential node locking', () => {
    const st = createDefaultBookState();
    assert.equal(isL1NodeCompleted(st, 0), false);
    assert.equal(isL1NodeUnlocked(st, 5, false), false);
    assert.equal(isL1NodeUnlocked(st, 5, true), true);

    st.nodesCompleted = [0];
    assert.equal(isL1NodeUnlocked(st, 1, false), true);
  });
});
