import grade1NorthForestsImg from '../../assets/worlds/grade1-north-forests.webp';
import grade5PetraImg from '../../assets/worlds/grade5-petra.webp';
import wadiRumImg from '../../assets/map/wadi-rum.webp';
import type { GradeWorldArtworkKey } from '../../data/gradeWorldsData';

/**
 * Vite-bundled WebP world banners kept outside pure data modules so Node unit tests
 * import `gradeWorldsData.ts` without binary asset loader errors.
 */
export const GRADE_WORLD_ARTWORKS: Partial<Record<GradeWorldArtworkKey, string>> = {
  'north-forests': grade1NorthForestsImg,
  petra: grade5PetraImg,
  'wadi-rum': wadiRumImg,
};
