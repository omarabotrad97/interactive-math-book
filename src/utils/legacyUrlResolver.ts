export interface LegacyRouteResolution {
  reactPath: string;
  legacyUrl: string;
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
 * (#lesson2, #station-3, #g1_lesson4) into canonical React Router paths and legacy iframe targets.
 */
export function resolveLegacyLocation(search: string, hash: string): LegacyRouteResolution | null {
  const params = new URLSearchParams(search || '');
  const reqView = (params.get('view') || '').trim();
  const reqGrade = (params.get('grade') || '').trim();
  const reqSlide = (params.get('slide') || '').trim();
  const rawHash = (hash || '').replace(/^#\/?/, '').trim();

  if (reqView && G1_ROUTE_MAP[reqView]) {
    const query = new URLSearchParams();
    query.set('view', reqView);
    if (reqSlide) query.set('slide', reqSlide);
    if (params.get('fresh')) query.set('fresh', params.get('fresh')!);
    if (params.get('step')) query.set('step', params.get('step')!);
    return {
      reactPath: `${G1_ROUTE_MAP[reqView]}${reqSlide ? `?slide=${encodeURIComponent(reqSlide)}` : ''}`,
      legacyUrl: `./legacy.html?${query.toString()}`,
    };
  }

  if (reqView === 'grades') {
    return { reactPath: '/grades', legacyUrl: './legacy.html?view=grades' };
  }
  if (reqView === 'g1_units' || reqGrade === '1') {
    return { reactPath: '/grade/1', legacyUrl: './legacy.html?view=g1_units' };
  }
  if (reqView === 'g1_u0_sections') {
    return { reactPath: '/grade/1/u0', legacyUrl: './legacy.html?view=g1_u0_sections' };
  }
  if (reqView === 'units' || reqGrade === '5') {
    return { reactPath: '/grade/5', legacyUrl: './legacy.html?view=units' };
  }
  if (reqView === 'sections') {
    return { reactPath: '/grade/5/u1', legacyUrl: './legacy.html?view=sections' };
  }
  if (reqView === 'u2_sections') {
    return { reactPath: '/grade/5/u2', legacyUrl: './legacy.html?view=u2_sections' };
  }

  if (rawHash && G1_ROUTE_MAP[rawHash]) {
    return {
      reactPath: G1_ROUTE_MAP[rawHash],
      legacyUrl: `./legacy.html#${rawHash}`,
    };
  }

  const lessonMatch = rawHash.match(/^(lesson[1-5]|u2_lesson1|u2_sections|unit1_exam)$/);
  if (lessonMatch) {
    const target = lessonMatch[1];
    if (target === 'u2_sections') {
      return { reactPath: '/grade/5/u2', legacyUrl: './legacy.html#u2_sections' };
    }
    return { reactPath: `/lesson/${target}`, legacyUrl: `./legacy.html#${target}` };
  }

  const stationMatch = rawHash.match(/^station-(\d+)$/);
  if (stationMatch) {
    return {
      reactPath: `/lesson/lesson1/station/${stationMatch[1]}`,
      legacyUrl: `./legacy.html#station-${stationMatch[1]}`,
    };
  }

  return null;
}

/**
 * Maps a React Router pathname + search string to the corresponding legacy URL during Phases 1-6.
 */
export function reactRouteToLegacyUrl(pathname: string, search: string): string {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(search || '');
  const slide = params.get('slide');

  if (clean === '/') return './legacy.html';
  if (clean === '/grades') return './legacy.html?view=grades';
  if (clean === '/grade/1') return './legacy.html?view=g1_units';
  if (clean === '/grade/1/u0') return './legacy.html?view=g1_u0_sections';
  if (clean === '/grade/5') return './legacy.html?view=units';
  if (clean === '/grade/5/u1') return './legacy.html?view=sections';
  if (clean === '/grade/5/u2') return './legacy.html?view=u2_sections';

  const g1Match = clean.match(/^\/g1\/(u0-lesson[1-5]|cars-preview)$/);
  if (g1Match) {
    const viewMap: Record<string, string> = {
      'u0-lesson1': 'g1_u0_l1',
      'u0-lesson2': 'g1_u0_l2',
      'u0-lesson3': 'g1_u0_l3',
      'u0-lesson4': 'g1_u0_l4',
      'u0-lesson5': 'g1_u0_l5',
      'cars-preview': 'g1_u0_l5_cars_preview',
    };
    const q = new URLSearchParams();
    q.set('view', viewMap[g1Match[1]]);
    if (slide) q.set('slide', slide);
    return `./legacy.html?${q.toString()}`;
  }

  const l1StationMatch = clean.match(/^\/lesson\/lesson1\/station\/(\d+)$/);
  if (l1StationMatch) {
    return `./legacy.html#station-${l1StationMatch[1]}`;
  }

  const subStationMatch = clean.match(/^\/lesson\/(lesson[2-5]|u2_lesson1)\/station\/(\d+)$/);
  if (subStationMatch) {
    const q = new URLSearchParams();
    q.set('bridgeAction', 'station');
    q.set('lesson', subStationMatch[1]);
    q.set('station', subStationMatch[2]);
    return `./legacy.html?${q.toString()}#${subStationMatch[1]}`;
  }

  if (clean === '/lesson/unit1_exam/play') {
    const q = new URLSearchParams();
    q.set('bridgeAction', 'exam');
    if (params.get('mode')) q.set('mode', params.get('mode')!);
    if (params.get('section')) q.set('section', params.get('section')!);
    if (params.get('resume')) q.set('resume', params.get('resume')!);
    return `./legacy.html?${q.toString()}#unit1_exam`;
  }

  const projectMatch = clean.match(/^\/project\/(u1|u2)$/);
  if (projectMatch) {
    return `./legacy.html?bridgeAction=project&id=${projectMatch[1]}`;
  }

  if (clean === '/bridge') {
    const q = new URLSearchParams(params);
    if (!q.has('bridgeAction') && q.has('action')) {
      q.set('bridgeAction', q.get('action')!);
    }
    return `./legacy.html?${q.toString()}`;
  }

  const lessonMatch = clean.match(/^\/lesson\/(lesson[1-5]|u2_lesson1)$/);
  if (lessonMatch) {
    return `./legacy.html#${lessonMatch[1]}`;
  }

  return './legacy.html';
}
