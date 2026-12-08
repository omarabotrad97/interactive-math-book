import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface DraggableItemProps {
  id: string;
  ariaLabel: string;
  children: ReactNode;
  selected?: boolean;
  placed?: boolean;
  disabled?: boolean;
  /** CSS selector or data-drop-zone value matching eligible drop zones. */
  dropZoneSelector?: string;
  onSelect?: (id: string) => void;
  onDropOnZone?: (itemId: string, zoneId: string) => void;
  dataColor?: string;
  className?: string;
}

/**
 * Mobile-first draggable element with:
 * - `touch-action: none` + pointer capture so touch drags never trigger browser scroll/cancel
 * - Mandatory Tap-to-Select / Tap-to-Place fallback for touch and motor accessibility
 * - Keyboard Enter/Space selection parity
 * - Minimum 44x44px hit box
 */
export function DraggableItem({
  id,
  ariaLabel,
  children,
  selected = false,
  placed = false,
  disabled = false,
  dropZoneSelector = '[data-drop-zone]',
  onSelect,
  onDropOnZone,
  dataColor,
  className,
}: DraggableItemProps) {
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number } | null>(null);
  const startRef = useRef<{ x: number; y: number; pointerId: number; moved: boolean } | null>(null);
  const elRef = useRef<HTMLButtonElement | null>(null);

  const handlePointerDown = useCallback(
    (ev: PointerEvent<HTMLButtonElement>) => {
      if (disabled || placed) return;
      ev.currentTarget.setPointerCapture(ev.pointerId);
      startRef.current = {
        x: ev.clientX,
        y: ev.clientY,
        pointerId: ev.pointerId,
        moved: false,
      };
    },
    [disabled, placed],
  );

  const handlePointerMove = useCallback((ev: PointerEvent<HTMLButtonElement>) => {
    const start = startRef.current;
    if (!start || start.pointerId !== ev.pointerId) return;
    const dx = ev.clientX - start.x;
    const dy = ev.clientY - start.y;
    if (!start.moved && Math.hypot(dx, dy) >= 8) {
      start.moved = true;
    }
    if (start.moved) {
      setDragOffset({ x: dx, y: dy });
    }
  }, []);

  const finishPointer = useCallback(
    (ev: PointerEvent<HTMLButtonElement>, cancelled: boolean) => {
      const start = startRef.current;
      if (!start || start.pointerId !== ev.pointerId) return;
      startRef.current = null;
      if (ev.currentTarget.hasPointerCapture(ev.pointerId)) {
        ev.currentTarget.releasePointerCapture(ev.pointerId);
      }

      if (!cancelled && start.moved && onDropOnZone) {
        const el = elRef.current;
        if (el) el.style.visibility = 'hidden';
        const under = document.elementFromPoint(ev.clientX, ev.clientY);
        if (el) el.style.visibility = '';
        const zone = under?.closest<HTMLElement>(dropZoneSelector);
        const zoneId = zone?.dataset.dropZone;
        if (zoneId) {
          setDragOffset(null);
          onDropOnZone(id, zoneId);
          return;
        }
      } else if (!cancelled && !start.moved && onSelect) {
        onSelect(id);
      }
      setDragOffset(null);
    },
    [dropZoneSelector, id, onDropOnZone, onSelect],
  );

  const handleKeyDown = useCallback(
    (ev: KeyboardEvent<HTMLButtonElement>) => {
      if (disabled || placed) return;
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        onSelect?.(id);
      }
    },
    [disabled, id, onSelect, placed],
  );

  const isDragging = dragOffset !== null;

  return (
    <button
      ref={elRef}
      type="button"
      disabled={disabled || placed}
      aria-label={ariaLabel}
      aria-pressed={selected}
      data-draggable-id={id}
      data-color={dataColor}
      data-dragging={isDragging ? 'true' : 'false'}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(ev) => finishPointer(ev, false)}
      onPointerCancel={(ev) => finishPointer(ev, true)}
      onKeyDown={handleKeyDown}
      style={
        dragOffset
          ? {
              transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0) scale(1.06)`,
              zIndex: 40,
            }
          : undefined
      }
      className={cn(
        'relative inline-flex min-h-[var(--touch-min)] min-w-[var(--touch-min)] items-center justify-center rounded-[var(--radius-md)] border-2 p-2 select-none touch-none',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
        placed
          ? 'border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)] opacity-70'
          : selected
            ? 'border-[var(--answer-selected-border)] bg-[var(--answer-selected-bg)] shadow-[var(--shadow-sm)]'
            : 'border-[var(--answer-border)] bg-[var(--surface-card)] hover:border-[var(--action-primary)]',
        isDragging ? 'cursor-grabbing shadow-[var(--shadow-md)]' : 'cursor-grab',
        className,
      )}
    >
      {children}
    </button>
  );
}

export interface DropZoneProps {
  id?: string;
  zoneId: string;
  ariaLabel: string;
  children: ReactNode;
  active?: boolean;
  filled?: boolean;
  disabled?: boolean;
  onPlaceHere?: (zoneId: string) => void;
  className?: string;
}

/**
 * Drop target paired with `DraggableItem`, supporting both pointer drop
 * and Tap-to-Place / keyboard Enter-Space activation.
 */
export function DropZone({
  id,
  zoneId,
  ariaLabel,
  children,
  active = false,
  filled = false,
  disabled = false,
  onPlaceHere,
  className,
}: DropZoneProps) {
  return (
    <button
      id={id}
      type="button"
      disabled={disabled}
      data-drop-zone={zoneId}
      aria-label={ariaLabel}
      onClick={() => {
        if (!disabled && onPlaceHere) onPlaceHere(zoneId);
      }}
      className={cn(
        'inline-flex min-h-[var(--control-md)] min-w-[var(--control-md)] items-center justify-center rounded-[var(--radius-md)] border-2 border-dashed p-2.5 transition-colors duration-[var(--dur-fast)]',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus-ring)]',
        filled
          ? 'border-solid border-[var(--answer-correct-border)] bg-[var(--answer-correct-bg)]'
          : active
            ? 'border-[var(--action-primary)] bg-[var(--answer-selected-bg)]'
            : 'border-[var(--border-neutral)] bg-[var(--surface-muted)] hover:border-[var(--action-primary)]',
        className,
      )}
    >
      {children}
    </button>
  );
}
