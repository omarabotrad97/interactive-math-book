import type { KeyboardEvent, ReactNode } from 'react';

export interface TabItem<T extends string = string> {
  id: T;
  label: string;
  icon?: ReactNode;
  badge?: string | number;
  disabled?: boolean;
}

export interface TabsProps<T extends string = string> {
  items: readonly TabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  ariaLabel: string;
  className?: string;
}

/**
 * Accessible horizontal RTL tablist with >= 44px touch targets and ArrowLeft/Right navigation.
 */
export function Tabs<T extends string = string>({
  items,
  activeId,
  onChange,
  ariaLabel,
  className = '',
}: TabsProps<T>) {
  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    const enabledIndexes = items
      .map((item, i) => (item.disabled ? -1 : i))
      .filter((i) => i >= 0);
    if (!enabledIndexes.length) return;

    const curPos = enabledIndexes.indexOf(idx);
    let nextIdx: number | null = null;

    if (e.key === 'ArrowLeft') {
      nextIdx = enabledIndexes[(curPos + 1) % enabledIndexes.length];
    } else if (e.key === 'ArrowRight') {
      nextIdx =
        enabledIndexes[(curPos - 1 + enabledIndexes.length) % enabledIndexes.length];
    } else if (e.key === 'Home') {
      nextIdx = enabledIndexes[0];
    } else if (e.key === 'End') {
      nextIdx = enabledIndexes[enabledIndexes.length - 1];
    }

    if (nextIdx !== null) {
      e.preventDefault();
      onChange(items[nextIdx].id);
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={[
        'inline-flex flex-wrap items-center gap-1.5 rounded-[var(--radius-md)] border border-[var(--border-muted)] bg-[var(--surface-muted)] p-1',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {items.map((item, idx) => {
        const selected = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            disabled={item.disabled}
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.id)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            className={[
              'inline-flex min-h-[var(--touch-min)] items-center justify-center gap-2 rounded-[var(--radius-sm)] px-3.5 py-2 text-[var(--text-sm)] font-bold transition-colors duration-[var(--dur-fast)] cursor-pointer',
              'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--focus-ring)]',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              selected
                ? 'bg-[var(--surface-card)] text-[var(--brand-primary-dark)] shadow-[var(--shadow-xs)] border border-[var(--border-muted)]'
                : 'text-[var(--ink-slate)] hover:text-[var(--ink-dark)] hover:bg-[var(--surface-subtle)] border border-transparent',
            ].join(' ')}
          >
            {item.icon ? <span className="inline-flex shrink-0">{item.icon}</span> : null}
            <span>{item.label}</span>
            {item.badge !== undefined ? (
              <span className="rounded-[var(--radius-pill)] bg-[var(--brand-primary-tint)] px-2 py-0.5 text-[var(--text-xs)] text-[var(--brand-primary-dark)] tabular-nums">
                {item.badge}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
