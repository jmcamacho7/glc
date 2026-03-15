export type BoardCategory = {
  id: string | number;
  label: string;
  colorClasses?: string;
  themeColor?: string;
  image?: string;
};

export type BoardItem = {
  id: string | number;
  playerId?: number;
  title: string;
  category?: BoardCategory;
  score: number | string;
  scoreLabel?: string;
  metadata?: Array<{
    label?: string;
    value: string | number;
    icon?: 'chart' | 'game' | 'calendar';
  }>;
};

export type StandingsBoardProps = {
  title: string;
  subtitle?: string;
  badge?: string;
  emptyMessage?: string;
  items: BoardItem[];
};
