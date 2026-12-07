import { Icon } from '../ui';
import { BookBrandMark } from './BookBrandMark';
import { usePrimaryNavItems } from './usePrimaryNavItems';

/**
 * Unified mobile bottom tab bar and desktop sticky RTL side rail (`>= lg`),
 * preserving all 5 primary navigation actions (`تعلّم`, `التحدي`, `تقدمي`, `المعلم الذكي`, `المزيد`).
 */
export function BottomTabs() {
  const { book, activeTab, navItems, navigate } = usePrimaryNavItems();

  return (
    <>
      {/* Desktop Sticky RTL Sidebar Rail */}
      <aside
        aria-label="التنقل الرئيسي الجانبي"
        className="hidden lg:flex fixed inset-y-0 start-0 z-30 w-[232px] flex-col border-e border-[var(--border-muted)] bg-[var(--surface-card)] px-3 py-4"
      >
        <button
          type="button"
          onClick={() => navigate('/grades')}
          className="mb-5 flex min-h-[var(--touch-min)] items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 py-2 text-start hover:bg-[var(--surface-muted)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
        >
          <BookBrandMark size={38} />
          <span className="leading-tight">
            <strong className="block font-[family-name:var(--font-heading)] text-[var(--text-base)] font-bold text-[var(--ink-dark)]">
              كتاب الرياضيات
            </strong>
            <small className="text-[var(--text-xs)] text-[var(--muted)]">
              {book.activeGrade === 'grade1'
                ? 'الصف الأول الأساسي'
                : book.activeGrade === 'grade5'
                  ? 'الصف الخامس الأساسي'
                  : 'الصفوف الدراسية'}
            </small>
          </span>
        </button>

        <nav className="flex-1 space-y-1.5" aria-label="أقسام التعلّم">
          {navItems.map((item) => {
            const isOn = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                aria-current={isOn ? 'page' : undefined}
                aria-disabled={item.disabled || undefined}
                onClick={item.onClick}
                className={[
                  'flex w-full min-h-[var(--control-md)] items-center gap-3 rounded-[var(--radius-md)] border px-3.5 py-2 text-start text-[var(--text-md)] font-bold transition-colors cursor-pointer',
                  'focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]',
                  item.disabled ? 'opacity-65' : '',
                  isOn
                    ? 'border-[var(--brand-primary-border)] bg-[var(--brand-primary-tint)] text-[var(--brand-primary-dark)]'
                    : 'border-transparent text-[var(--ink-slate)] hover:bg-[var(--surface-muted)] hover:text-[var(--ink-dark)]',
                ].join(' ')}
              >
                <Icon name={item.icon} size={20} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Mobile / Tablet Bottom Navigation Bar */}
      <nav
        aria-label="التنقل الرئيسي"
        className="lg:hidden fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[var(--border-muted)] bg-[var(--surface-card)]/95 pb-[env(safe-area-inset-bottom,0px)] backdrop-blur-sm"
      >
        {navItems.map((item) => {
          const isOn = activeTab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              aria-current={isOn ? 'page' : undefined}
              aria-disabled={item.disabled || undefined}
              onClick={item.onClick}
              className={[
                'flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-0.5 py-1.5 text-[10px] sm:text-[var(--text-2xs)] font-bold transition-colors cursor-pointer',
                'focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--focus-ring)]',
                item.disabled ? 'opacity-60' : '',
                isOn
                  ? 'text-[var(--brand-primary-dark)] bg-[var(--brand-primary-tint)]/55'
                  : 'text-[var(--ink-slate)] hover:text-[var(--ink-dark)]',
              ].join(' ')}
            >
              <Icon name={item.icon} size={20} />
              <span className="truncate max-w-full leading-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
