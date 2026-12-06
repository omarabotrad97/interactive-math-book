import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildUnifiedCatalogModel,
  computeCurriculumOverview,
  getResumeLessonInfo,
  normalizeArabicCatalogText,
} from './curriculumCatalog.ts';
import { getLessonMapContext } from './lessonMapsData.ts';
import { computeLessonDiagnosticReport } from './reportDiagnostics.ts';
import { createDefaultBookState } from '../stores/persistence.ts';

describe('curriculumCatalog & lessonMapsData', () => {
  it('computes honest 0% overview for fresh state and accurate partial percentages', () => {
    const fresh = createDefaultBookState();
    const ovFresh = computeCurriculumOverview(fresh, true);
    assert.equal(ovFresh.lesson1.pct, 0);
    assert.equal(ovFresh.g1.done, 0);
    assert.equal(ovFresh.g1.total, 73); // 16+15+11+13+18 = 73

    fresh.nodesCompleted = [0, 1];
    fresh.grade1.u0Lesson5.started = true;
    fresh.grade1.u0Lesson5.completedSlides = ['s1', 's2', 's3'];
    const ovPartial = computeCurriculumOverview(fresh, true);
    assert.equal(ovPartial.lesson1.statusKey, 'in_progress');
    assert.equal(ovPartial.g1.lessons.u0Lesson5.done, 3);
    assert.equal(ovPartial.g1.lessons.u0Lesson5.total, 18);
  });

  it('builds catalog grades, units, and searchable Arabic topics across all 5 G1 lessons and G5 units', () => {
    const st = createDefaultBookState();
    const model = buildUnifiedCatalogModel(st, true);
    assert.equal(model.grades.length, 2);
    assert.equal(model.grades[0]?.id, 'grade1');
    assert.equal(model.grades[1]?.id, 'grade5');
    // All 5 G1 lessons are marked available
    const g1U0Available = model.grades[0]?.units[0]?.lessons.filter((l) => l.available);
    assert.equal(g1U0Available?.length, 5);
    assert.equal(normalizeArabicCatalogText('الأعدادُ السَّالبة'), 'الاعداد السالبه');

    const resume = getResumeLessonInfo(st, true);
    assert.equal(resume.key, 'lesson1');
    assert.equal(resume.stationNum, 1);
  });

  it('produces per-lesson map context and diagnostic report triads cleanly', () => {
    const st = createDefaultBookState();
    st.completed = [0, 1, 2];
    st.nodesCompleted = [0, 1, 2, 3, 4];
    st.studentName = 'ليان';
    const ctx = getLessonMapContext('lesson1', st, false);
    assert.equal(ctx.doneCount, 6);
    assert.equal(ctx.frontier, 6);
    assert.equal(ctx.isUnlocked(6), true);
    assert.equal(ctx.isUnlocked(12), false);

    const report = computeLessonDiagnosticReport(st, true, 'lesson1');
    assert.equal(report.doneStations, 3);
    assert.equal(report.totalStations, 12);
    assert.equal(report.rows.length, 4);
    assert.equal(report.hasExitTicket, false);
  });
});
