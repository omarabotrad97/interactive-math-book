import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

export type AlertTone = 'info' | 'success' | 'warning' | 'error';

export interface AlertBannerProps {
  tone?: AlertTone;
  icon?: IconName;
  title?: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
  role?: 'alert' | 'status' | 'note';
}

const ALERT_TONE_STYLES: Record<
  AlertTone,
  { wrap: string; iconBg: string; defaultIcon: IconName }
> = {
  info: {
    wrap: 'bg-[var(--action-info-wash)] border border-[var(--action-info-border)] text-[var(--ink-dark)]',
    iconBg: 'text-[var(--action-info)]',
    defaultIcon: 'info',
  },
  success: {
    wrap: 'bg-[var(--success-wash)] border border-[var(--success-border)] text-[var(--success-ink)]',
    iconBg: 'text-[var(--success-ink)]',
    defaultIcon: 'check',
  },
  warning: {
    wrap: 'bg-[var(--warn-wash)] border border-[var(--warn-border)] text-[var(--warn-ink)]',
    iconBg: 'text-[var(--warn-ink)]',
    defaultIcon: 'alert',
  },
  error: {
    wrap: 'bg-[color-mix(in_srgb,var(--red)_8%,var(--surface-card))] border border-[color-mix(in_srgb,var(--red)_35%,var(--surface-card))] text-[var(--red)]',
    iconBg: 'text-[var(--red)]',
    defaultIcon: 'alert',
  },
};

/**
 * Accessible callout banner with crisp vector icon + full 4-side hairline border.
 * Never uses color alone or a one-sided accent bar.
 */
export function AlertBanner({
  tone = 'info',
  icon,
  title,
  children,
  action,
  className = '',
  role,
}: AlertBannerProps) {
  const cfg = ALERT_TONE_STYLES[tone];
  const resolvedRole = role ?? (tone === 'error' ? 'alert' : 'status');

  return (
    <div
      role={resolvedRole}
      className={[
        'flex flex-col gap-2 rounded-[var(--radius-card)] p-3.5 text-[var(--text-sm)] sm:flex-row sm:items-center sm:justify-between',
        cfg.wrap,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <div className="flex items-start gap-2.5">
        <span className={`mt-0.5 inline-flex shrink-0 ${cfg.iconBg}`}>
          <Icon name={icon ?? cfg.defaultIcon} size={18} />
        </span>
        <div className="min-w-0 leading-relaxed">
          {title ? <strong className="mb-0.5 block font-bold">{title}</strong> : null}
          <div>{children}</div>
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
