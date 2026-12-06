import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  PLACES,
  below100,
  below1000,
  digit,
  distort3Digits,
  expansion,
  fmt,
  fmtYear,
  getCycleKeyForPlace,
  getNumberCycles,
  getPeriodParts,
  markedParts,
  normalizeArabicSpeech,
  parseNum,
  parseNumberToAST,
  words,
} from './arabicMath.ts';

describe('arabicMath formatting & parsing', () => {
  it('formats numbers and years without Arabic-Indic coercion', () => {
    assert.equal(fmt(149598428), '149,598,428');
    assert.equal(fmtYear(2025), '2025');
    assert.equal(PLACES.length, 9);
    assert.equal(PLACES[6], 'آحاد الملايين');
  });

  it('parses Latin and Eastern Arabic numerals with separators', () => {
    assert.equal(parseNum('149,598,428'), 149598428);
    assert.equal(parseNum('١٤٩٬٥٩٨٬٤٢٨'), 149598428);
    assert.equal(parseNum('25 000'), 25000);
    assert.equal(parseNum('1,23'), null);
    assert.equal(parseNum('abc'), null);
  });

  it('extracts digits and expanded terms accurately', () => {
    assert.equal(digit(149598428, 8), 1);
    assert.equal(digit(149598428, 3), 8);
    assert.deepEqual(expansion(405003), [
      { p: 5, value: 400000 },
      { p: 3, value: 5000 },
      { p: 0, value: 3 },
    ]);
  });
});

describe('arabicMath verbalization & AST', () => {
  it('converts numbers across ones, thousands, millions, and billions', () => {
    assert.equal(words(0), 'صفر');
    assert.equal(below100(11), 'أحد عشر');
    assert.equal(below100(24), 'أربعة وعشرون');
    assert.equal(below1000(200), 'مئتان');
    assert.equal(
      words(149598428),
      'مئة وتسعة وأربعون مليونًا وخمسمئة وثمانية وتسعون ألفًا وأربعمئة وثمانية وعشرون',
    );
    assert.equal(words(2000000), 'مليونان');
    assert.equal(words(200000000), 'مئتا مليون');
    assert.equal(words(1000000000), 'مليار');
  });

  it('builds consistent AST tokens and cycle speech segments', () => {
    const ast = parseNumberToAST(57920048);
    assert.equal(ast.cycles.map((c) => c.key).join(','), 'millions,thousands,ones');
    assert.equal(ast.allTokens.map((t) => t.text).join(''), words(57920048));

    const cycles = getNumberCycles(57920048);
    assert.equal(cycles.length, 3);
    assert.equal(cycles[0]?.spokenText, 'سبعة وخمسون مليونًا');
    assert.equal(cycles[1]?.spokenText, 'وتسعمئة وعشرون ألفًا');
    assert.equal(cycles[2]?.spokenText, 'وثمانية وأربعون');

    assert.equal(getCycleKeyForPlace(0), 'ones');
    assert.equal(getCycleKeyForPlace(4), 'thousands');
    assert.equal(getCycleKeyForPlace(7), 'millions');
    assert.equal(getCycleKeyForPlace(10), 'billions');
  });

  it('builds verbal period builder cards and marked digit positions', () => {
    const parts = getPeriodParts(149598428);
    assert.equal(parts.length, 3);
    assert.equal(parts[0]?.periodKey, 'millions');
    assert.equal(parts[1]?.text.startsWith('و'), true);
    assert.notEqual(distort3Digits(428), 428);

    const marked = markedParts(9605, 3);
    const highlighted = marked.filter((m) => m.isTarget);
    assert.equal(highlighted.length, 1);
    assert.equal(highlighted[0]?.char, '9');
    assert.equal(highlighted[0]?.place, 3);
  });

  it('normalizes equations, percentages, and grouped numbers for Arabic TTS', () => {
    assert.equal(normalizeArabicSpeech('3 × 4 = 12'), 'ثلاثة ضرب أربعة يساوي اثنا عشر');
    assert.equal(normalizeArabicSpeech('3 محاولات'), 'ثلاث محاولات');
    assert.equal(normalizeArabicSpeech('50%'), 'خمسون بالمئة');
    assert.equal(normalizeArabicSpeech('1,500'), 'ألف وخمسمئة');
    assert.equal(normalizeArabicSpeech('-5'), 'سالب خمسة');
  });
});
