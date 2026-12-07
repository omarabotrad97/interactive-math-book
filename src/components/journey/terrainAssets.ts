import northForestsImg from '../../assets/map/north-forests.webp';
import type { JordanWorldId } from '../../data/jordanJourneyData';

/**
 * Vite-bundled WebP terrain artwork map kept outside pure data modules so
 * Vite handles relative asset hashing while Node unit tests import data cleanly.
 */
export const TERRAIN_IMAGE_BY_WORLD: Partial<Record<JordanWorldId, string>> = {
  'north-forests': northForestsImg,
};
