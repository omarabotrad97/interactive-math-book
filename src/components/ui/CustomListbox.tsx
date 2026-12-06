import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { Icon } from './Icon';

export interface ListboxOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface CustomListboxProps<T extends string = string> {
  options: readonly ListboxOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
  className?: string;
}

/**
 * Accessible ARIA listbox control replacing native `<select>`.
 * Supports ArrowUp/ArrowDown navigation, Home/End, Enter/Space selection,
 * Escape close, click-outside dismissal, single-character typeahead, and `>= 44px` items.
 */
export function CustomListbox<T extends string = string>({
  options,
  value,
  onChange,
  label,
  placeholder = 'اختر خيارًا...',
  disabled = false,
  error = false,
  className = '',
}: CustomListboxProps<T>) {
  const triggerId = useId();
  const listboxId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [open, setOpen] = useState(false);

  const selectedIdx = options.findIndex((o) => o.value === value);
  const [activeIdx, setActiveIdx] = useState(selectedIdx >= 0 ? selectedIdx : 0);

  const selectedOption = selectedIdx >= 0 ? options[selectedIdx] : null;

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      const targetIdx = selectedIdx >= 0 ? selectedIdx : 0;
      setActiveIdx(targetIdx);
      requestAnimationFrame(() => {
        optionRefs.current[targetIdx]?.focus({ preventScroll: true });
      });
    }
  }, [open, selectedIdx]);

  const moveFocus = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(options.length - 1, nextIdx));
    setActiveIdx(clamped);
    optionRefs.current[clamped]?.focus({ preventScroll: true });
  };

  const selectIndex = (idx: number) => {
    const opt = options[idx];
    if (!opt || opt.disabled) return;
    onChange(opt.value);
    setOpen(false);
    triggerRef.current?.focus({ preventScroll: true });
  };

  const handleTriggerKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setOpen(true);
    }
  };

  const handleOptionKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveFocus(idx + 1 >= options.length ? 0 : idx + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveFocus(idx - 1 < 0 ? options.length - 1 : idx - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      moveFocus(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      moveFocus(options.length - 1);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus({ preventScroll: true });
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectIndex(idx);
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) {
      const ch = e.key.toLowerCase();
      const match = options.findIndex(
        (opt, i) => i > idx && opt.label.toLowerCase().startsWith(ch),
      );
      const wrap =
        match >= 0 ? match : options.findIndex((opt) => opt.label.toLowerCase().startsWith(ch));
      if (wrap >= 0) moveFocus(wrap);
    }
  };

  return (
    <div ref={rootRef} className={`relative w-full ${className}`.trim()}>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-invalid={error || undefined}
        aria-label={label}
        onClick={() => !disabled && setOpen((prev) => !prev)}
        onKeyDown={handleTriggerKeyDown}
        className={[
          'flex w-full min-h-[var(--control-md)] items-center justify-between gap-3 rounded-[var(--radius-sm)]',
          'border bg-[var(--surface-card)] px-3.5 py-2 text-start text-[var(--text-md)] font-semibold text-[var(--ink-dark)]',
          'transition-colors duration-[var(--dur-fast)] hover:border-[var(--border-soft)] hover:bg-[var(--surface-muted)]',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
          'disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer',
          error ? 'border-[var(--red)] ring-2 ring-[color-mix(in_srgb,var(--red)_28%,transparent)]' : 'border-[var(--border-neutral)]',
        ].join(' ')}
      >
        <span className={selectedOption ? 'truncate' : 'truncate text-[var(--muted)]'}>
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <span
          aria-hidden="true"
          className={`inline-flex shrink-0 text-[var(--ink-slate)] transition-transform duration-[var(--dur-fast)] ${open ? 'rotate-180' : ''}`}
        >
          <Icon name="chevronDown" size={18} />
        </span>
      </button>

      {open ? (
        <div
          id={listboxId}
          role="listbox"
          aria-labelledby={triggerId}
          className="absolute inset-x-0 top-[calc(100%+6px)] z-50 max-h-64 overflow-y-auto rounded-[var(--radius-card)] border border-[var(--border-neutral)] bg-[var(--surface-card)] p-1.5 shadow-[var(--shadow-md)]"
        >
          {options.map((opt, idx) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                ref={(el) => {
                  optionRefs.current[idx] = el;
                }}
                type="button"
                role="option"
                disabled={opt.disabled}
                aria-selected={isSelected}
                tabIndex={idx === activeIdx ? 0 : -1}
                onClick={() => selectIndex(idx)}
                onKeyDown={(e) => handleOptionKeyDown(e, idx)}
                className={[
                  'flex w-full min-h-[var(--touch-min)] items-center justify-between gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-start text-[var(--text-sm)] transition-colors cursor-pointer',
                  'focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--focus-ring)]',
                  'disabled:opacity-45 disabled:cursor-not-allowed',
                  isSelected
                    ? 'bg-[var(--brand-primary-tint)] font-bold text-[var(--brand-primary-dark)]'
                    : 'font-medium text-[var(--ink-dark)] hover:bg-[var(--surface-muted)]',
                ].join(' ')}
              >
                <span className="min-w-0">
                  <span className="block truncate">{opt.label}</span>
                  {opt.description ? (
                    <span className="block text-[var(--text-xs)] text-[var(--muted)]">
                      {opt.description}
                    </span>
                  ) : null}
                </span>
                {isSelected ? (
                  <Icon name="check" size={16} className="shrink-0 text-[var(--brand-primary)]" />
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
