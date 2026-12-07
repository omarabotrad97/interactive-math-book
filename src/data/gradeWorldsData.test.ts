import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createDefaultBookState } from '../stores/persistence';
import { buildGradeWorldCards, JORDAN_GRADE_WORLD_IDENTITIES } from './gradeWorldsData';

describe('gradeWorldsData (Grade Selection Portal)', () => {
  it('maps strictly existing grades (Grade 1 & Grade 5) with real initial progress and Jordan world identity', () => {
    const book = createDefaultBookState();
    const cards = buildGradeWorldCards(book, false);

    assert.equal(cards.length, 2);
    assert.deepEqual(
      cards.map((c) => c.gradeId),
      ['grade1', 'grade5'],
    );

    const [g1, g5] = cards;
    assert.equal(g1.worldName, JORDAN_GRADE_WORLD_IDENTITIES[1].worldName);
    assert.equal(g1.artworkKey, 'north-forests');
    assert.equal(g1.status, 'not_started');
    assert.equal(g1.actionLabel, 'ابدأ المغامرة');
    assert.equal(g1.progress, 0);
    assert.equal(g1.earnedStars, 0);
    assert.equal(g1.maxStars, 15);
    assert.equal(g1.route, '/grade/1');

    assert.equal(g5.worldName, JORDAN_GRADE_WORLD_IDENTITIES[5].worldName);
    assert.equal(g5.artworkKey, 'petra');
    assert.equal(g5.status, 'not_started');
    assert.equal(g5.actionLabel, 'ابدأ المغامرة');
    assert.equal(g5.earnedStars, null);
    assert.equal(g5.route, '/grade/5');
  });

  it('switches status dynamically to in_progress and completed based on student progress', () => {
    const book = createDefaultBookState();
    // Mark Grade 1 Unit 0 Lesson 1 as started (partial)
    book.grade1.u0Lesson1.started = true;
    book.grade1.u0Lesson1.completedSlides = ['s1', 's2', 's3', 's4'];

    // Mark all Grade 5 Unit 1 lessons done enough or partial check
    const inProgCards = buildGradeWorldCards(book, false);
    assert.equal(inProgCards[0].status, 'in_progress');
    assert.equal(inProgCards[0].actionLabel, 'تابع المغامرة');
    assert.equal(inProgCards[1].status, 'not_started');

    // Complete all 5 Grade 1 Unit 0 lessons independently -> completed + 15 stars
    book.grade1.u0Lesson1.completedSlides = Array.from({ length: 16 }, (_, i) => `s${i + 1}`);
    book.grade1.u0Lesson2.completedSlides = Array.from({ length: 15 }, (_, i) => `s${i + 1}`);
    book.grade1.u0Lesson3.completedSlides = Array.from({ length: 11 }, (_, i) => `s${i + 1}`);
    book.grade1.u0Lesson4.completedSlides = Array.from({ length: 13 }, (_, i) => `s${i + 1}`);
    book.grade1.u0Lesson5.completedSlides = Array.from({ length: 18 }, (_, i) => `s${i + 1}`);

    const doneCards = buildGradeWorldCards(book, false);
    assert.equal(doneCards[0].status, 'completed');
    assert.equal(doneCards[0].actionLabel, 'مراجعة المغامرة');
    assert.equal(doneCards[0].earnedStars, 15);
    assert.equal(doneCards[0].completedLessons, 5);
  });
});
