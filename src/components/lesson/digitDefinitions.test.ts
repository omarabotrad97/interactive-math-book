import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DIGIT_DEFINITIONS,
  evaluateDigitStrokes,
  getDigitDefinition,
  type Point2D,
} from './digitDefinitions.ts';

function interpolateWaypoints(pts: readonly Point2D[], stepsPerSeg = 6): Point2D[] {
  const out: Point2D[] = [];
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    for (let s = 0; s <= stepsPerSeg; s += 1) {
      const t = s / stepsPerSeg;
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
  }
  return out;
}

describe('digitDefinitions & evaluateDigitStrokes', () => {
  it('contains canonical definitions for all digits 0-9', () => {
    for (let d = 0; d <= 9; d += 1) {
      const def = getDigitDefinition(d);
      assert.equal(def.digit, String(d));
      assert.ok(def.d.length > 5);
      assert.ok(def.waypoints.length >= 4);
      assert.ok(DIGIT_DEFINITIONS[String(d)]);
    }
  });

  it('accepts a clean guided trace of digit 0 and rejects a short dot', () => {
    const spec = getDigitDefinition(0);
    const shortRes = evaluateDigitStrokes({
      spec,
      strokes: [[{ x: 144, y: 58 }, { x: 145, y: 59 }]],
      tier: 'guided',
      helpOverlayVisible: true,
      usedHelp: false,
    });
    assert.equal(shortRes.ok, false);
    assert.equal(shortRes.reason, 'too_short');

    const goodStroke = interpolateWaypoints(spec.waypoints, 5);
    const okRes = evaluateDigitStrokes({
      spec,
      strokes: [goodStroke],
      tier: 'guided',
      helpOverlayVisible: true,
      usedHelp: false,
    });
    assert.equal(okRes.ok, true);
  });

  it('detects missing second vertical stroke on multi-stroke digit 4', () => {
    const spec = getDigitDefinition(4);
    const onlyFirstGroup = interpolateWaypoints(spec.strokeGroups![0].waypoints, 5);
    const res = evaluateDigitStrokes({
      spec,
      strokes: [onlyFirstGroup],
      tier: 'guided',
      helpOverlayVisible: true,
      usedHelp: false,
    });
    assert.equal(res.ok, false);
    assert.equal(res.reason, 'missing_stroke');

    const bothGroups = [
      interpolateWaypoints(spec.strokeGroups![0].waypoints, 5),
      interpolateWaypoints(spec.strokeGroups![1].waypoints, 5),
    ];
    const okRes = evaluateDigitStrokes({
      spec,
      strokes: bothGroups,
      tier: 'guided',
      helpOverlayVisible: true,
      usedHelp: false,
    });
    assert.equal(okRes.ok, true);
  });

  it('evaluates independent tier by bounding span and marks honestPractice', () => {
    const spec = getDigitDefinition(6);
    const tiny = evaluateDigitStrokes({
      spec,
      strokes: [
        interpolateWaypoints(
          [
            { x: 100, y: 100 },
            { x: 125, y: 112 },
            { x: 100, y: 120 },
            { x: 125, y: 105 },
          ],
          6,
        ),
      ],
      tier: 'independent',
      helpOverlayVisible: false,
      usedHelp: false,
    });
    assert.equal(tiny.ok, false);
    assert.equal(tiny.reason, 'too_small');

    const fullSize = evaluateDigitStrokes({
      spec,
      strokes: [interpolateWaypoints(spec.waypoints, 4)],
      tier: 'independent',
      helpOverlayVisible: false,
      usedHelp: false,
    });
    assert.equal(fullSize.ok, true);
    assert.equal(fullSize.honestPractice, true);
  });
});
