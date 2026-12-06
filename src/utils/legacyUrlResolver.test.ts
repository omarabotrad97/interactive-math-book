import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { resolveLegacyLocation } from './legacyUrlResolver.ts';

describe('legacyUrlResolver', () => {
  it('maps Grade 1 ?view= and ?slide= parameters cleanly', () => {
    const res = resolveLegacyLocation('?view=g1_u0_l5&slide=4', '');
    assert.deepEqual(res, {
      reactPath: '/g1/u0-lesson5?slide=4',
    });
  });

  it('maps Grade 5 query views and grades into canonical React paths', () => {
    assert.deepEqual(resolveLegacyLocation('?view=sections', ''), { reactPath: '/grade/5/u1' });
    assert.deepEqual(resolveLegacyLocation('?grade=1', ''), { reactPath: '/grade/1' });
    assert.deepEqual(resolveLegacyLocation('?view=u2_sections', ''), { reactPath: '/grade/5/u2' });
  });

  it('maps Grade 5 hash routes and station deep links', () => {
    assert.deepEqual(resolveLegacyLocation('', '#lesson3'), {
      reactPath: '/lesson/lesson3',
    });
    assert.deepEqual(resolveLegacyLocation('', '#station-7'), {
      reactPath: '/lesson/lesson1/station/7',
    });
    assert.deepEqual(resolveLegacyLocation('', '#unit1_exam'), {
      reactPath: '/lesson/unit1_exam',
    });
  });
});
