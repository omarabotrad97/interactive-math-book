import {
  BarChart3,
  BookOpen,
  Calculator,
  Compass,
  Grid3x3,
  Hash,
  Layers,
  MinusCircle,
  PlusCircle,
  Scale,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UnitVisualTopicKey } from '../../data/gradeUnitsData';
import type { GradeWorldThemeKey } from '../../data/gradeWorldsData';

export interface UnitTopicIconProps {
  topicKey: UnitVisualTopicKey;
  themeKey?: GradeWorldThemeKey;
  muted?: boolean;
  className?: string;
}

const TOPIC_ICON_MAP = {
  numbers10: Compass,
  tens: Layers,
  compare: Scale,
  addition: PlusCircle,
  subtraction: MinusCircle,
  data: BarChart3,
  millions: Hash,
  multiply: Calculator,
  properties: Grid3x3,
  default: BookOpen,
} as const;

const ACTIVE_THEME_STYLE: Record<GradeWorldThemeKey, string> = {
  emerald: 'border-[rgba(11,96,73,0.18)] bg-[var(--jw-emerald-tint)] text-[var(--jw-emerald-dark)]',
  petra: 'border-[rgba(154,69,12,0.2)] bg-[#fdf1e6] text-[var(--jw-grade-petra-title)]',
  jerash: 'border-[rgba(152,96,13,0.2)] bg-[#fcf4df] text-[#875309]',
  amman: 'border-[rgba(15,93,132,0.2)] bg-[#e8f4fb] text-[#0c4a69]',
  karak: 'border-[rgba(65,83,107,0.2)] bg-[#edf0f5] text-[#314054]',
  rum: 'border-[rgba(158,71,15,0.2)] bg-[#fdf1e6] text-[#843a0a]',
};

/**
 * Clean vector topic icon badge used in `CompactUnitCard` (zero emoji, crisp stroke).
 */
export function UnitTopicIcon({
  topicKey,
  themeKey = 'emerald',
  muted = false,
  className,
}: UnitTopicIconProps) {
  const IconComp = TOPIC_ICON_MAP[topicKey] ?? TOPIC_ICON_MAP.default;

  return (
    <span
      aria-hidden="true"
      className={cn(
        'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border',
        muted
          ? 'border-[rgba(11,96,73,0.1)] bg-[#eef2ef] text-[#60736b]'
          : ACTIVE_THEME_STYLE[themeKey] ?? ACTIVE_THEME_STYLE.emerald,
        className,
      )}
    >
      <IconComp className="h-5 w-5" strokeWidth={2.2} />
    </span>
  );
}
