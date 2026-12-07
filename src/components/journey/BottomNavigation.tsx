import { Icon } from '../ui';
import { BookBrandMark } from '../shell/BookBrandMark';
import { usePrimaryNavItems } from '../shell/usePrimaryNavItems';

/**
 * Styled game-map bottom navigation bar (`BottomNavigation`):
 * - Mobile: warm ivory (`#FFF8E8`) surface, rounded top edges (`rounded-t-[24px]`),
 *   soft upward elevation shadow, uniform 20px icons, and `#0B6049` active pill with white icon & text.
 * - Desktop (`lg:`): clean sticky RTL side rail preserving identical navigation actions.
 */
export function BottomNavigation() {
  const { book, activeTab, navItems, navigate } = usePrimaryNavItems();

  return (
    <>
      {/* Desktop Sticky RTL Sidebar Rail */}
      <aside
        aria-label="التنقل الرئيسي الجانبي"
        className="hidden lg:flex fixed inset-y-0 start-0 z-30 w-[232px] flex-col border-e border-[var(--jw-nav-border)] bg-[var(--jw-nav-bg)] px-3 py-4"
      >
        <button
          type="button"
          onClick={() => navigate('/grades')}
          className="mb-5 flex min-h-[var(--touch-min)] items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 py-2 text-start hover:bg-[var(--jw-emerald-tint)] focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)] cursor-pointer"
        >
          <BookBrandMark size={38} />
          <span className="leading-tight">
            <strong className="block font-[family-name:var(--font-heading)] text-[length:var(--text-base)] font-bold text-[var(--jw-ink-primary)]">
              كتاب الرياضيات
            </strong>
            <small className="text-[length:var(--text-xs)] text-[var(--muted)]">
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
                  'flex w-full min-h-[var(--control-md)] items-center gap-3 rounded-[var(--radius-md)] border px-3.5 py-2 text-start text-[length:var(--text-md)] font-bold transition-colors cursor-pointer',
                  'focus-visible:outline-2 focus-visible:outline-[var(--focus-ring)]',
                  item.disabled ? 'opacity-65' : '',
                  isOn
                    ? 'jw-nav-btn-active shadow-sm'
                    : 'border-transparent text-[var(--jw-ink-primary)] hover:bg-[var(--jw-emerald-tint)]',
                ].join(' ')}
              >
                <Icon name={item.icon} size={20} strokeWidth={2.2} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Mobile / Tablet Ivory Rounded-Top Game Navigation Bar */}
      <nav
        aria-label="التنقل الرئيسي"
        className="lg:hidden jw-bottom-nav-surface fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 gap-1 rounded-t-[24px] px-2 pt-2 pb-[calc(0.45rem+env(safe-area-inset-bottom,0px))]"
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
                'flex min-h-[52px] flex-col items-center justify-center gap-0.5 rounded-2xl px-1 py-1.5 text-[10px] sm:text-[length:var(--text-2xs)] font-extrabold transition-all cursor-pointer',
                'focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--focus-ring)]',
                item.disabled ? 'opacity-55' : '',
                isOn
                  ? 'jw-nav-btn-active shadow-sm'
                  : 'text-[var(--jw-ink-primary)] hover:bg-[var(--jw-emerald-tint)]',
              ].join(' ')}
            >
              <Icon name={item.icon} size={20} strokeWidth={2.2} />
              <span className="truncate max-w-full leading-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
