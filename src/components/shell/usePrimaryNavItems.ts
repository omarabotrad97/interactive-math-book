import { useLocation, useNavigate } from 'react-router-dom';
import { isL1NodeCompleted } from '../../stores/persistence';
import { useBookStore } from '../../stores/useBookStore';
import { useModalStore } from '../../stores/useModalStore';
import { useToastStore } from '../../stores/useToastStore';
import { useTutorStore } from '../../stores/useTutorStore';
import type { Grade5LessonKey } from '../../types/book';

export type PrimaryNavKey = 'map' | 'challenge' | 'report' | 'ai' | 'more';

export interface PrimaryNavItem {
  key: PrimaryNavKey;
  label: string;
  icon: string;
  disabled?: boolean;
  onClick: () => void;
}

/**
 * Shared state & actions hook for the 5 primary navigation tabs (`تعلّم`, `التحدي`,
 * `تقدمي`, `المعلم الذكي`, `المزيد`) reused by both `BottomTabs` and `BottomNavigation`.
 */
export function usePrimaryNavItems() {
  const location = useLocation();
  const navigate = useNavigate();
  const book = useBookStore((s) => s.book);
  const testModeEnabled = useBookStore((s) => s.testModeEnabled);
  const activeModal = useModalStore((s) => s.active);
  const openReport = useModalStore((s) => s.openReport);
  const openMore = useModalStore((s) => s.openMore);
  const tutorOpen = useTutorStore((s) => s.isOpen);
  const openTutor = useTutorStore((s) => s.openTutor);
  const showGuide = useToastStore((s) => s.showGuide);

  const infUnlocked =
    testModeEnabled || book.completed.length === 12 || isL1NodeCompleted(book, 19);

  const lessonMatch = location.pathname.match(/^\/lesson\/(lesson[1-5]|u2_lesson1)$/);
  const activeLesson = lessonMatch?.[1] as Grade5LessonKey | undefined;

  const activeTab: PrimaryNavKey | '' = tutorOpen
    ? 'ai'
    : activeModal?.type === 'report'
      ? 'report'
      : activeModal?.type === 'more' ||
          activeModal?.type === 'catalogSearch' ||
          activeModal?.type === 'prefs' ||
          activeModal?.type === 'reset'
        ? 'more'
        : location.pathname.endsWith('/infinite') ||
            (location.pathname.startsWith('/bridge') &&
              location.search.includes('action=infinite'))
          ? 'challenge'
          : 'map';

  const navItems: PrimaryNavItem[] = [
    {
      key: 'map',
      label: 'تعلّم',
      icon: 'home',
      onClick: () => {
        if (location.pathname !== '/grades' && !location.pathname.startsWith('/lesson/')) {
          navigate('/grades');
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      },
    },
    {
      key: 'challenge',
      label: 'التحدي',
      icon: infUnlocked ? 'trophy' : 'lock',
      disabled: !infUnlocked,
      onClick: () => {
        if (!infUnlocked) {
          showGuide('يُفتح التحدي المتجدد بعد إتمام مهام الدرس الأول (أو تفعيل وضع الاختبار).', 3600);
          return;
        }
        navigate('/lesson/lesson1/infinite');
      },
    },
    {
      key: 'report',
      label: 'تقدمي',
      icon: 'chart',
      onClick: () => openReport(activeLesson),
    },
    {
      key: 'ai',
      label: 'المعلم الذكي',
      icon: 'sparkle',
      onClick: () => openTutor(),
    },
    {
      key: 'more',
      label: 'المزيد',
      icon: 'gear',
      onClick: () => openMore(),
    },
  ];

  return {
    book,
    activeTab,
    navItems,
    navigate,
  };
}
