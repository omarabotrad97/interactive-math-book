import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { reactRouteToLegacyUrl, resolveLegacyLocation } from './legacyUrlResolver.ts';

describe('legacyUrlResolver', () => {
  it('maps Grade 1 ?view= and ?slide= parameters cleanly', () => {
    const res = resolveLegacyLocation('?view=g1_u0_l5&slide=4', '');
    assert.deepEqual(res, {
      reactPath: '/g1/u0-lesson5?slide=4',
      legacyUrl: './legacy.html?view=g1_u0_l5&slide=4',
    });
  });

  it('maps Grade 5 hash routes and station deep links', () => {
    assert.deepEqual(resolveLegacyLocation('', '#lesson3'), {
      reactPath: '/lesson/lesson3',
      legacyUrl: './legacy.html#lesson3',
    });
    assert.deepEqual(resolveLegacyLocation('', '#station-7'), {
      reactPath: '/lesson/lesson1/station/7',
      legacyUrl: './legacy.html#station-7',
    });
  });

  it('maps canonical React paths back to legacy bridge URLs', () => {
    assert.equal(reactRouteToLegacyUrl('/', ''), './legacy.html');
    assert.equal(reactRouteToLegacyUrl('/grade/5/u1', ''), './legacy.html?view=sections');
    assert.equal(reactRouteToLegacyUrl('/g1/u0-lesson4', '?slide=2'), './legacy.html?view=g1_u0_l4&slide=2');
  });
});
