import type { GradeUnitCardModel } from '../../data/gradeUnitsData';
import { CompactUnitCard } from './CompactUnitCard';

export interface UnitsListProps {
  units: readonly GradeUnitCardModel[];
  heading?: string;
  onSelectUnit: (unit: GradeUnitCardModel) => void;
}

/**
 * Compact, single-grade secondary units list rendered below `FeaturedUnitCard`.
 * Keeps cards tightly proportioned (1 column on phones, 2 columns on wider screens).
 */
export function UnitsList({
  units,
  heading = 'بقية وحدات الصف',
  onSelectUnit,
}: UnitsListProps) {
  if (units.length === 0) return null;

  return (
    <section aria-labelledby="grade-other-units-heading" className="space-y-2.5">
      <h2
        id="grade-other-units-heading"
        className="px-1 font-[family-name:var(--font-heading)] text-sm sm:text-base font-extrabold text-[var(--ink-slate)]"
      >
        {heading}
      </h2>

      <div
        role="list"
        className="grid grid-cols-1 gap-2.5 md:grid-cols-2 md:gap-3"
      >
        {units.map((unit) => (
          <div key={unit.unitId} role="listitem" className="min-w-0">
            <CompactUnitCard unit={unit} onSelect={onSelectUnit} />
          </div>
        ))}
      </div>
    </section>
  );
}
