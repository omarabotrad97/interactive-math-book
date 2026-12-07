import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { createDefaultBookState } from '../stores/persistence';
import { buildGradeUnitsModel, resolveGradeParam } from './gradeUnitsData';

describe('gradeUnitsData (Isolated Grade Units Page Model)', () => {
  it('resolves valid grade params and rejects invalid ones safely', () => {
    assert.equal(resolveGradeParam('1'), 1);
    assert.equal(resolveGradeParam('grade1'), 1);
    assert.equal(resolveGradeParam('5'), 5);
    assert.equal(resolveGradeParam('grade5'), 5);
    assert.equal(resolveGradeParam('2'), null);
    assert.equal(resolveGradeParam(''), null);
    assert.equal(resolveGradeParam(undefined), null);
  });

  it('builds strictly Grade 1 units without Grade 5 items or textbook page numbers', () => {
    const book = createDefaultBookState();
    const model = buildGradeUnitsModel(1, book, false);

    assert.ok(model);
    assert.equal(model.gradeId, 'grade1');
    assert.equal(model.gradeNum, 1);
    assert.equal(model.featuredUnit.unitId, 'g1_u0');
    assert.equal(model.featuredUnit.gradeId, 'grade1');
    assert.equal(model.featuredUnit.routePath, '/grade/1/u0');
    assert.equal(model.featuredUnit.actionLabel, 'ابدأ المغامرة');
    assert.equal(model.featuredUnit.resumeRoutePath, null);
    assert.equal(model.otherUnits.length, 5);

    const allUnits = [model.featuredUnit, ...model.otherUnits];
    for (const unit of allUnits) {
      assert.equal(unit.gradeId, 'grade1');
      assert.equal(unit.gradeNum, 1);
      assert.ok(!unit.title.includes('ص '), `Unexpected page number in title: ${unit.title}`);
      assert.ok(
        !unit.unitNumberLabel.includes('ص '),
        `Unexpected page number in label: ${unit.unitNumberLabel}`,
      );
    }

    for (const other of model.otherUnits) {
      assert.equal(other.status, 'upcoming');
      assert.equal(other.statusLabel, 'قريبًا');
      assert.equal(other.available, false);
    }
  });

  it('builds strictly Grade 5 units and preserves existing availability without imposing new locks', () => {
    const book = createDefaultBookState();

    // Default mode (exam not yet passed): Unit 1 available, Unit 2 locked by progression, Unit 3 upcoming
    const lockedModel = buildGradeUnitsModel(5, book, false);
    assert.ok(lockedModel);
    assert.equal(lockedModel.gradeId, 'grade5');
    assert.equal(lockedModel.featuredUnit.unitId, 'g5_u1');
    assert.equal(lockedModel.featuredUnit.routePath, '/grade/5/u1');
    assert.equal(lockedModel.featuredUnit.available, true);
    assert.equal(lockedModel.otherUnits.length, 2);
    assert.equal(lockedModel.otherUnits[0].unitId, 'g5_u2');
    assert.equal(lockedModel.otherUnits[0].status, 'locked');
    assert.equal(lockedModel.otherUnits[1].unitId, 'sec3');
    assert.equal(lockedModel.otherUnits[1].status, 'upcoming');

    // Teacher test mode enabled: Unit 2 is unlocked & available cleanly
    const unlockedModel = buildGradeUnitsModel(5, book, true);
    assert.ok(unlockedModel);
    assert.equal(unlockedModel.otherUnits[0].unitId, 'g5_u2');
    assert.equal(unlockedModel.otherUnits[0].available, true);
    assert.equal(unlockedModel.otherUnits[0].routePath, '/grade/5/u2');
    assert.equal(unlockedModel.otherUnits[0].status, 'not_started');

    for (const unit of [unlockedModel.featuredUnit, ...unlockedModel.otherUnits]) {
      assert.equal(unit.gradeId, 'grade5');
      assert.equal(unit.gradeNum, 5);
    }
  });

  it('integrates exact resume route inside FeaturedUnitCard when student has started a lesson', () => {
    // Grade 1 partial progress in Lesson 3
    const g1Book = createDefaultBookState();
    g1Book.grade1.lastActiveLesson = 'u0Lesson3';
    g1Book.grade1.u0Lesson3.started = true;
    g1Book.grade1.u0Lesson3.completedSlides = ['s1', 's2'];

    const g1Model = buildGradeUnitsModel(1, g1Book, false);
    assert.ok(g1Model);
    assert.equal(g1Model.featuredUnit.status, 'in_progress');
    assert.equal(g1Model.featuredUnit.actionLabel, 'تابع المغامرة');
    assert.equal(g1Model.featuredUnit.resumeRoutePath, '/g1/u0-lesson3');
    assert.ok(g1Model.featuredUnit.resumeLessonTitle?.includes('4'));

    // Grade 5 partial progress in Lesson 2 (with test mode unlocked)
    const g5Book = createDefaultBookState();
    g5Book.lastActiveLesson = 'lesson2';
    g5Book.lesson2 = {
      activeNode: 2,
      completedNodes: [0, 1],
      nodeStars: { '0': 3, '1': 3 },
      expandedStages: null,
      records: {},
      stats: null,
      exitTicket: null,
    };

    const g5Model = buildGradeUnitsModel(5, g5Book, true);
    assert.ok(g5Model);
    assert.equal(g5Model.featuredUnit.unitId, 'g5_u1');
    assert.equal(g5Model.featuredUnit.status, 'in_progress');
    assert.equal(g5Model.featuredUnit.actionLabel, 'تابع المغامرة');
    assert.equal(g5Model.featuredUnit.resumeRoutePath, '/lesson/lesson2');
  });

  it('advances integrated resume to the next uncompleted lesson when lastActiveLesson is 100% done', () => {
    // Grade 1 Lesson 1 completed 16/16 -> should resume Lesson 2
    const g1Book = createDefaultBookState();
    g1Book.grade1.lastActiveLesson = 'u0Lesson1';
    g1Book.grade1.u0Lesson1.started = true;
    g1Book.grade1.u0Lesson1.completedSlides = Array.from({ length: 16 }, (_, i) => `s${i + 1}`);

    const g1Model = buildGradeUnitsModel(1, g1Book, false);
    assert.ok(g1Model);
    assert.equal(g1Model.featuredUnit.status, 'in_progress');
    assert.equal(g1Model.featuredUnit.resumeRoutePath, '/g1/u0-lesson2');
    assert.ok(g1Model.featuredUnit.resumeLessonTitle?.includes('2'));

    // Grade 5 Lesson 1 completed (all 21 nodes) -> should resume Lesson 2
    const g5Book = createDefaultBookState();
    g5Book.lastActiveLesson = 'lesson1';
    g5Book.completed = Array.from({ length: 12 }, (_, i) => i);
    g5Book.nodesCompleted = Array.from({ length: 21 }, (_, i) => i);

    const g5Model = buildGradeUnitsModel(5, g5Book, false);
    assert.ok(g5Model);
    assert.equal(g5Model.featuredUnit.unitId, 'g5_u1');
    assert.equal(g5Model.featuredUnit.resumeRoutePath, '/lesson/lesson2');
  });

  it('features Grade 5 Unit 2 when the student is actively working in Unit 2 even if Unit 1 is also in progress', () => {
    const book = createDefaultBookState();
    book.completed = [0, 1];
    book.lastActiveLesson = 'u2_lesson1';
    book.u2Lesson1 = {
      activeNode: 2,
      completedNodes: [0, 1],
      nodeStars: { '0': 3, '1': 3 },
      expandedStages: null,
      records: {},
      stats: null,
      exitTicket: null,
    };

    const model = buildGradeUnitsModel(5, book, true);
    assert.ok(model);
    assert.equal(model.featuredUnit.unitId, 'g5_u2');
    assert.equal(model.featuredUnit.artworkKey, 'wadi-rum');
    assert.equal(model.featuredUnit.themeKey, 'rum');
    assert.ok(model.featuredUnit.artworkAlt.includes('وادي رم'));
    assert.equal(model.featuredUnit.status, 'in_progress');
    assert.equal(model.featuredUnit.resumeRoutePath, '/lesson/u2_lesson1');
    assert.ok(model.featuredUnit.resumeLessonTitle?.includes('الضرب الذهني'));
    assert.ok(model.otherUnits.some((u) => u.unitId === 'g5_u1'));
  });
});
