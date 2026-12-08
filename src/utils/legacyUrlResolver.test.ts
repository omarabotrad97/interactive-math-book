import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLegacyEntryUrl, resolveLegacyLocation } from './legacyUrlResolver.ts';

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

describe('normalizeLegacyEntryUrl', () => {
  const base = '/interactive-math-book/';

  it('rewrites legacy hash bookmarks into HashRouter URLs', () => {
    assert.equal(
      normalizeLegacyEntryUrl({ pathname: base, search: '', hash: '#lesson3' }),
      `${base}#/lesson/lesson3`,
    );
    assert.equal(
      normalizeLegacyEntryUrl({ pathname: base, search: '', hash: '#station-2' }),
      `${base}#/lesson/lesson1/station/2`,
    );
    assert.equal(
      normalizeLegacyEntryUrl({ pathname: base, search: '', hash: '#g1_lesson4' }),
      `${base}#/g1/u0-lesson4`,
    );
  });

  it('moves legacy query params into the hash and keeps unrelated params', () => {
    assert.equal(
      normalizeLegacyEntryUrl({
        pathname: `${base}index.html`,
        search: '?view=g1_u0_l2&slide=3&utm=class',
        hash: '',
      }),
      `${base}index.html?utm=class#/g1/u0-lesson2?slide=3`,
    );
  });

  it('leaves canonical router URLs and plain entries untouched', () => {
    assert.equal(normalizeLegacyEntryUrl({ pathname: base, search: '', hash: '#/grade/1' }), null);
    assert.equal(normalizeLegacyEntryUrl({ pathname: base, search: '', hash: '' }), null);
    assert.equal(normalizeLegacyEntryUrl({ pathname: base, search: '', hash: '#unknown' }), null);
  });
});
