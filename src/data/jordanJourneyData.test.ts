import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createDefaultBookState } from '../stores/persistence';
import {
  buildGrade1JordanJourney,
  buildSegmentSvgPathD,
  buildUnitJordanJourney,
  JORDAN_WORLD_DEFINITIONS,
} from './jordanJourneyData';

describe('jordanJourneyData (Grade 1 Pilot - North Forests Map)', () => {
  it('displays only the 5 real Grade 1 lessons inside North Forests without fake stations or fake stars', () => {
    const book = createDefaultBookState();
    const journey = buildGrade1JordanJourney(book, false);

    assert.equal(journey.worlds.length, 1);
    assert.equal(journey.worlds[0].worldId, JORDAN_WORLD_DEFINITIONS[0].worldId);
    assert.equal(journey.worlds[0].aspectWidth, 576);
    assert.equal(journey.worlds[0].aspectHeight, 1240);
    assert.equal(journey.totalLessons, 5);
    assert.equal(journey.activeLessonsCount, 5);
    assert.equal(journey.totalStars, 0);
    assert.equal(journey.maxStars, 15);
    assert.equal(journey.totalTrophies, 0);
    assert.equal(journey.currentLesson?.lessonId, 'g1_u0_l1');
    assert.equal(journey.currentLesson?.lessonStatus, 'current');

    for (const lesson of journey.worlds[0].lessons) {
      assert.ok(lesson.xPct >= 15 && lesson.xPct <= 85, `xPct out of bounds: ${lesson.xPct}`);
      assert.ok(lesson.yPct >= 15 && lesson.yPct <= 90, `yPct out of bounds: ${lesson.yPct}`);
      assert.ok(lesson.routePath?.startsWith('/g1/'), `Missing routePath for ${lesson.lessonId}`);
    }

    const svgPath = buildSegmentSvgPathD(
      journey.worlds[0].pathWaypoints,
      journey.worlds[0].aspectWidth,
      journey.worlds[0].aspectHeight,
    );
    assert.ok(svgPath.startsWith('M '), 'SVG path should start with MoveTo command');
    assert.ok(svgPath.includes('C '), 'SVG path should join lessons via cubic Bezier curves');
  });

  it('calculates real perfect, completed, current, available statuses, stars, and trophies from store', () => {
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

    // Lesson 3: partially started (5/11 -> 45% -> 1 star) -> current frontier
    book.grade1.lastActiveLesson = 'u0Lesson3';
    book.grade1.u0Lesson3.started = true;
    book.grade1.u0Lesson3.completedSlides = ['s1', 's2', 's3', 's4', 's5'];

    const journey = buildGrade1JordanJourney(book, false);
    const byId = new Map(journey.worlds[0].lessons.map((l) => [l.lessonId, l]));

    assert.equal(byId.get('g1_u0_l1')?.lessonStatus, 'perfect');
    assert.equal(byId.get('g1_u0_l1')?.stars, 3);
    assert.equal(byId.get('g1_u0_l1')?.trophies, 1);

    assert.equal(byId.get('g1_u0_l2')?.lessonStatus, 'completed');
    assert.equal(byId.get('g1_u0_l2')?.stars, 2);
    assert.equal(byId.get('g1_u0_l2')?.trophies, 0);

    assert.equal(byId.get('g1_u0_l3')?.lessonStatus, 'current');
    assert.equal(byId.get('g1_u0_l3')?.stars, 1);

    assert.equal(byId.get('g1_u0_l4')?.lessonStatus, 'available');
    assert.equal(byId.get('g1_u0_l5')?.lessonStatus, 'available');

    assert.equal(journey.totalStars, 6);
    assert.equal(journey.totalTrophies, 1);
    assert.equal(journey.completedLessons, 2);
  });

  it('builds strictly isolated unit adventure maps for Grade 1 u0, Grade 5 u1, and Grade 5 u2', () => {
    const book = createDefaultBookState();

    const g1u0 = buildUnitJordanJourney(1, 'u0', book, false);
    assert.ok(g1u0);
    assert.equal(g1u0.gradeUnitsRoute, '/grade/1');
    assert.equal(g1u0.worlds[0].worldId, 'north-forests');
    assert.equal(g1u0.totalLessons, 5);

    const g5u1 = buildUnitJordanJourney(5, 'u1', book, false);
    assert.ok(g5u1);
    assert.equal(g5u1.gradeUnitsRoute, '/grade/5');
    assert.equal(g5u1.worlds[0].worldId, 'petra-kingdom');
    assert.equal(g5u1.totalLessons, 7);
    assert.deepEqual(
      g5u1.worlds[0].lessons.map((l) => l.lessonId),
      ['project', 'lesson1', 'lesson2', 'lesson3', 'lesson4', 'lesson5', 'unit1_exam'],
    );
    // Lesson 1 is active current frontier on fresh state; lesson2..5 are sequentially locked
    const g5u1Map = new Map(g5u1.worlds[0].lessons.map((l) => [l.lessonId, l]));
    assert.equal(g5u1Map.get('lesson1')?.lessonStatus, 'current');
    assert.equal(g5u1Map.get('lesson2')?.lessonStatus, 'locked');
    assert.equal(g5u1Map.get('project')?.routePath, '/project/u1');

    // Grade 5 Unit 2 contains strictly Unit 2 items (no Unit 1 lessons)
    const g5u2Locked = buildUnitJordanJourney(5, 'u2', book, false);
    assert.ok(g5u2Locked);
    assert.equal(g5u2Locked.gradeUnitsRoute, '/grade/5');
    assert.equal(g5u2Locked.worlds[0].worldId, 'wadi-rum');
    assert.equal(g5u2Locked.totalLessons, 2);
    assert.deepEqual(
      g5u2Locked.worlds[0].lessons.map((l) => l.lessonId),
      ['u2_project', 'u2_lesson1'],
    );
    assert.equal(g5u2Locked.worlds[0].lessons[1].lessonStatus, 'locked');

    const g5u2Unlocked = buildUnitJordanJourney(5, 'u2', book, true);
    assert.ok(g5u2Unlocked);
    assert.equal(g5u2Unlocked.worlds[0].lessons[1].lessonStatus, 'current');
    assert.equal(g5u2Unlocked.worlds[0].lessons[1].routePath, '/lesson/u2_lesson1');

    // Invalid unit slugs return null cleanly
    assert.equal(buildUnitJordanJourney(1, 'u1', book, false), null);
    assert.equal(buildUnitJordanJourney(5, 'u99', book, false), null);
  });
});
