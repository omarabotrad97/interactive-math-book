import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createDefaultBookState } from '../stores/persistence';
import { buildGrade1JordanJourney, JORDAN_WORLD_DEFINITIONS } from './jordanJourneyData';

describe('jordanJourneyData (Grade 1 Pilot)', () => {
  it('maps Grade 1 Unit 0 into all 6 Jordanian Adventure Worlds in exact order', () => {
    const book = createDefaultBookState();
    const journey = buildGrade1JordanJourney(book, false);

    assert.equal(journey.worlds.length, 6);
    assert.deepEqual(
      journey.worlds.map((w) => w.worldId),
      JORDAN_WORLD_DEFINITIONS.map((d) => d.worldId),
    );
    assert.equal(journey.totalLessons, 10);
    assert.equal(journey.activeLessonsCount, 5);
    assert.equal(journey.currentLesson?.lessonId, 'g1_u0_l1');
    assert.equal(journey.currentLesson?.lessonStatus, 'current');
  });

  it('distinguishes locked, available, current, completed, and perfect lesson statuses accurately', () => {
    const book = createDefaultBookState();
    // Lesson 1: 100% independent -> perfect (3 stars, 1 trophy)
    book.grade1.u0Lesson1.completedSlides = Array.from({ length: 16 }, (_, i) => `s${i + 1}`);
    book.grade1.u0Lesson1.started = true;
    book.grade1.u0Lesson1.slideRecords = {
      s1: { status: 'completed_independent', assisted: false },
    };

    // Lesson 2: 100% assisted -> completed (2 stars, 0 trophies)
    book.grade1.u0Lesson2.completedSlides = Array.from({ length: 15 }, (_, i) => `s${i + 1}`);
    book.grade1.u0Lesson2.started = true;
    book.grade1.u0Lesson2.slideRecords = {
      s1: { status: 'completed_assisted', assisted: true },
    };

    // Lesson 3: partially started (5/11 -> ~45% -> 1 star) -> becomes current frontier
    book.grade1.lastActiveLesson = 'u0Lesson3';
    book.grade1.u0Lesson3.started = true;
    book.grade1.u0Lesson3.completedSlides = ['s1', 's2', 's3', 's4', 's5'];

    const journey = buildGrade1JordanJourney(book, false);
    const flat = journey.worlds.flatMap((w) => w.lessons);
    const byId = new Map(flat.map((l) => [l.lessonId, l]));

    assert.equal(byId.get('g1_u0_l1')?.lessonStatus, 'perfect');
    assert.equal(byId.get('g1_u0_l1')?.stars, 3);
    assert.equal(byId.get('g1_u0_l1')?.trophies, 1);

    assert.equal(byId.get('g1_u0_l2')?.lessonStatus, 'completed');
    assert.equal(byId.get('g1_u0_l2')?.stars, 2);
    assert.equal(byId.get('g1_u0_l2')?.trophies, 0);

    assert.equal(byId.get('g1_u0_l3')?.lessonStatus, 'current');
    assert.equal(byId.get('g1_u0_l3')?.stars, 1);

    assert.equal(byId.get('g1_u0_l4')?.lessonStatus, 'available');
    assert.equal(byId.get('g1_u0_l6')?.lessonStatus, 'locked');
    assert.equal(journey.totalStars, 6);
    assert.equal(journey.totalTrophies, 1);
    assert.equal(journey.completedLessons, 2);
  });
});
