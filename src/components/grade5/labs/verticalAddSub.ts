export interface VerticalColumnMeta {
  /** 0 = ones (rightmost), increasing leftward */
  colIndex: number;
  label: string;
  digitA: number;
  digitB: number;
  carryIn: number;
  carryOut: number;
  borrowedFromLeft: boolean;
  adjustedDigitA: number;
  resultDigit: number;
}

export interface VerticalOpMeta {
  op: 'add' | 'sub';
  topNum: number;
  bottomNum: number;
  swapped: boolean;
  exact: number;
  roundedTop: number;
  roundedBottom: number;
  estimate: number;
  /** Columns ordered right-to-left (index 0 = ones) */
  columns: VerticalColumnMeta[];
}

const SHORT_PLACE_LABELS = [
  'آحاد',
  'عشرات',
  'مئات',
  'آ.ألوف',
  'ع.ألوف',
  'م.ألوف',
  'ملايين',
  'ع.ملايين',
  'م.ملايين',
];

function roundToHighestPlace(n: number): number {
  if (n < 10) return n;
  const pow = Math.pow(10, String(n).length - 1);
  return Math.round(n / pow) * pow;
}

/**
 * Pure vertical addition & subtraction column engine with carry and cascading borrow.
 */
export function computeVerticalOp(
  op: 'add' | 'sub',
  rawA: number,
  rawB: number,
): VerticalOpMeta {
  const safeA = Math.max(0, Math.min(99999999, Math.trunc(rawA)));
  const safeB = Math.max(0, Math.min(99999999, Math.trunc(rawB)));
  const swapped = op === 'sub' && safeB > safeA;
  const topNum = swapped ? safeB : safeA;
  const bottomNum = swapped ? safeA : safeB;

  const exact = op === 'add' ? topNum + bottomNum : topNum - bottomNum;
  const roundedTop = roundToHighestPlace(topNum);
  const roundedBottom = roundToHighestPlace(bottomNum);
  const estimate = op === 'add' ? roundedTop + roundedBottom : roundedTop - roundedBottom;

  const numCols = Math.max(String(topNum).length, String(bottomNum).length, String(exact).length);
  const digitsTop = Array.from({ length: numCols }, (_, i) => Math.floor(topNum / Math.pow(10, i)) % 10);
  const digitsBot = Array.from({ length: numCols }, (_, i) => Math.floor(bottomNum / Math.pow(10, i)) % 10);

  const columns: VerticalColumnMeta[] = [];

  if (op === 'add') {
    let carry = 0;
    for (let i = 0; i < numCols; i += 1) {
      const da = digitsTop[i];
      const db = digitsBot[i];
      const sum = da + db + carry;
      const res = sum % 10;
      const nextCarry = Math.floor(sum / 10);
      columns.push({
        colIndex: i,
        label: SHORT_PLACE_LABELS[i] ?? `منزلة ${i + 1}`,
        digitA: da,
        digitB: db,
        carryIn: carry,
        carryOut: nextCarry,
        borrowedFromLeft: false,
        adjustedDigitA: da,
        resultDigit: res,
      });
      carry = nextCarry;
    }
  } else {
    const workingTop = [...digitsTop];
    for (let i = 0; i < numCols; i += 1) {
      let curTop = workingTop[i];
      const db = digitsBot[i];
      let borrowed = false;
      if (curTop < db) {
        borrowed = true;
        // Cascading borrow across zeros
        let k = i + 1;
        while (k < numCols && workingTop[k] === 0) {
          workingTop[k] = 9;
          k += 1;
        }
        if (k < numCols) {
          workingTop[k] -= 1;
        }
        curTop += 10;
      }
      columns.push({
        colIndex: i,
        label: SHORT_PLACE_LABELS[i] ?? `منزلة ${i + 1}`,
        digitA: digitsTop[i],
        digitB: db,
        carryIn: 0,
        carryOut: 0,
        borrowedFromLeft: borrowed,
        adjustedDigitA: curTop,
        resultDigit: curTop - db,
      });
    }
  }

  return {
    op,
    topNum,
    bottomNum,
    swapped,
    exact,
    roundedTop,
    roundedBottom,
    estimate,
    columns,
  };
}
