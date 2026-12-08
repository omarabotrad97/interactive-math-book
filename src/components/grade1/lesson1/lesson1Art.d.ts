export interface FlowerPathRouteStep {
  col: number;
  row: number;
  dirFromPrev: string | null;
}

export interface FlowerPathGrid {
  route: FlowerPathRouteStep[];
  bushes: Array<{ id: string; col: number; row: number }>;
}

export interface HomeActivityMap {
  center: { x: number; y: number };
  tracks: Record<'up' | 'down' | 'right' | 'left', Array<{ x: number; y: number }>>;
}

export interface Lesson1ArtRegistry {
  renderTreeAboveScene: () => string;
  renderTreeUnderScene: () => string;
  renderBirdBoxFrontScene: () => string;
  renderBirdBoxBehindScene: () => string;
  renderDirectionRightScene: () => string;
  renderDirectionLeftScene: () => string;
  renderTableCatFrontScene: () => string;
  renderTableRoosterBehindScene: () => string;
  renderTableRabbitAboveScene: () => string;
  renderTableChickUnderScene: () => string;
  renderFlowerPathScene: (opts: {
    startIndex: number;
    goalIndex: number;
    ariaLabel: string;
  }) => string;
  renderTalkSummaryScene: () => string;
  renderHomeActivityScene: () => string;
  getFlowerTileCenter: (col: number, row: number) => { x: number; y: number };
  FLOWER_PATH_GRID: FlowerPathGrid;
  HOME_ACTIVITY_MAP: HomeActivityMap;
}

export declare const lesson1Art: Lesson1ArtRegistry;
