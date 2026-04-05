// QualiSthenics Game Configuration

export const LEVELS = [
  { name: 'Bronze', min: 0 },
  { name: 'Silver', min: 200 },
  { name: 'Gold', min: 500 },
  { name: 'Platine', min: 1200 },
  { name: 'Elite', min: 3000 },
  { name: 'Légende', min: 7000 },
] as const;

export const FREE_WEEKLY_LIMIT = 3;
export const MAX_VIDEO_DURATION = 30;

export const CATEGORY_CONFIG: Record<string, { icon: string; color: string; gradient: [string, string]; pointsKey: string }> = {
  'Sets & Reps': { icon: 'repeat-outline', color: '#3B82F6', gradient: ['#3B82F6', '#60A5FA'], pointsKey: 'points_sets_reps' },
  'Dynamique': { icon: 'flash-outline', color: '#F59E0B', gradient: ['#F59E0B', '#FBBF24'], pointsKey: 'points_dynamic' },
  'Statique': { icon: 'time-outline', color: '#8B5CF6', gradient: ['#8B5CF6', '#A78BFA'], pointsKey: 'points_static' },
};

export const DIFFICULTY_COLORS: Record<string, string> = {
  'Débutant': '#10B981',
  'Intermédiaire': '#3B82F6',
  'Avancé': '#F59E0B',
  'Expert': '#EF4444',
  'Elite': '#8B5CF6',
};

export function getNextLevel(currentPoints: number) {
  for (let i = 0; i < LEVELS.length; i++) {
    if (currentPoints < LEVELS[i].min) {
      return { name: LEVELS[i].name, min: LEVELS[i].min, prevMin: i > 0 ? LEVELS[i - 1].min : 0 };
    }
  }
  return null;
}

export function getCurrentLevel(points: number): string {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (points >= LEVELS[i].min) return LEVELS[i].name;
  }
  return 'Bronze';
}
