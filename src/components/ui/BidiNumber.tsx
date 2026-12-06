import type { HTMLAttributes } from 'react';
import { fmt } from '../../utils/arabicMath';

export interface BidiNumberProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  value: number | string;
  format?: boolean;
}

/**
 * Isolates numbers, negative values, equations, and ratios in `<bdi dir="ltr">` with
 * `tabular-nums` so Arabic RTL layout never reverses minus signs or multi-digit formatting.
 */
export function BidiNumber({
  value,
  format = false,
  className = '',
  ...rest
}: BidiNumberProps) {
  const display =
    format && typeof value === 'number' && Number.isFinite(value)
      ? fmt(value)
      : String(value);

  return (
    <bdi dir="ltr" className={`num inline-block tabular-nums ${className}`.trim()} {...rest}>
      {display}
    </bdi>
  );
}
