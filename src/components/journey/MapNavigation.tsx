import { BottomTabs } from '../shell/BottomTabs';

/**
 * Navigation host preserving the shared mobile bottom tab bar (`تعلّم`, `التحدي`,
 * `تقدمي`, `المعلم الذكي`, `المزيد`) and desktop sticky RTL rail cleanly over the
 * full-bleed game map screen.
 */
export function MapNavigation() {
  return <BottomTabs />;
}
