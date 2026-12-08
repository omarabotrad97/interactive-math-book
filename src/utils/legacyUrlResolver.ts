export interface LegacyRouteResolution {
  reactPath: string;
}

const G1_ROUTE_MAP: Record<string, string> = {
  g1_u0_l1: '/g1/u0-lesson1',
  g1_lesson: '/g1/u0-lesson1',
  g1_u0_l2: '/g1/u0-lesson2',
  g1_lesson2: '/g1/u0-lesson2',
  g1_u0_l3: '/g1/u0-lesson3',
  g1_lesson3: '/g1/u0-lesson3',
  g1_u0_l4: '/g1/u0-lesson4',
  g1_lesson4: '/g1/u0-lesson4',
  g1_u0_l5: '/g1/u0-lesson5',
  g1_lesson5: '/g1/u0-lesson5',
  g1_u0_l5_cars_preview: '/g1/cars-preview',
  l5_cars_preview: '/g1/cars-preview',
  g1_l5_cars_preview: '/g1/cars-preview',
};

/**
 * Translates legacy query strings (?view=..., ?grade=..., ?slide=...) and legacy hashes
 * (#lesson2, #station-3, #g1_lesson4) into canonical React Router paths.
 */
export function resolveLegacyLocation(search: string, hash: string): LegacyRouteResolution | null {
  const params = new URLSearchParams(search || '');
  const reqView = (params.get('view') || '').trim();
  const reqGrade = (params.get('grade') || '').trim();
  const reqSlide = (params.get('slide') || '').trim();
  const rawHash = (hash || '').replace(/^#\/?/, '').trim();

  if (reqView && G1_ROUTE_MAP[reqView]) {
    return {
      reactPath: `${G1_ROUTE_MAP[reqView]}${reqSlide ? `?slide=${encodeURIComponent(reqSlide)}` : ''}`,
    };
  }

  if (reqView === 'grades') {
    return { reactPath: '/grades' };
  }
  if (reqView === 'g1_units' || reqGrade === '1') {
    return { reactPath: '/grade/1' };
  }
  if (reqView === 'g1_u0_sections') {
    return { reactPath: '/grade/1/u0' };
  }
  if (reqView === 'units' || reqGrade === '5') {
    return { reactPath: '/grade/5' };
  }
  if (reqView === 'sections') {
    return { reactPath: '/grade/5/u1' };
  }
  if (reqView === 'u2_sections') {
    return { reactPath: '/grade/5/u2' };
  }

  if (rawHash && G1_ROUTE_MAP[rawHash]) {
    return {
      reactPath: G1_ROUTE_MAP[rawHash],
    };
  }

  const lessonMatch = rawHash.match(/^(lesson[1-5]|u2_lesson1|u2_sections|unit1_exam)$/);
  if (lessonMatch) {
    const target = lessonMatch[1];
    if (target === 'u2_sections') {
      return { reactPath: '/grade/5/u2' };
    }
    return { reactPath: `/lesson/${target}` };
  }

  const stationMatch = rawHash.match(/^station-(\d+)$/);
  if (stationMatch) {
    return {
      reactPath: `/lesson/lesson1/station/${stationMatch[1]}`,
    };
  }

  return null;
}

const LEGACY_QUERY_KEYS = ['view', 'grade', 'slide'];

/**
 * Rewrites a legacy entry URL (old bookmarks such as `index.html#lesson3`,
 * `#station-2` or `?view=g1_u0_l2&slide=3`) into the canonical HashRouter URL
 * before the router mounts. Without this, HashRouter reads `#lesson3` as the
 * path `/lesson3` and the catch-all route sends the student to `/grades`.
 *
 * Returns the URL to `history.replaceState` to, or null when nothing changes.
 * Canonical router hashes (`#/...`) are left untouched.
 */
export function normalizeLegacyEntryUrl(loc: {
  pathname: string;
  search: string;
  hash: string;
}): string | null {
  const hash = loc.hash || '';
  if (hash.startsWith('#/')) return null;

  const resolution = resolveLegacyLocation(loc.search, hash);
  if (!resolution || resolution.reactPath === '/') return null;

  const params = new URLSearchParams(loc.search || '');
  for (const key of LEGACY_QUERY_KEYS) params.delete(key);
  const rest = params.toString();
  return `${loc.pathname}${rest ? `?${rest}` : ''}#${resolution.reactPath}`;
}
