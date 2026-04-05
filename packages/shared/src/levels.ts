import type { Level } from './types';

export const LEVELS: { name: Level; minPoints: number }[] = [
  { name: 'Bronze', minPoints: 0 },
  { name: 'Silver', minPoints: 200 },
  { name: 'Gold', minPoints: 500 },
  { name: 'Platine', minPoints: 1200 },
  { name: 'Elite', minPoints: 3000 },
  { name: 'Légende', minPoints: 7000 },
];

export function getLevelForPoints(points: number): Level {
  let level: Level = 'Bronze';
  for (const l of LEVELS) {
    if (points >= l.minPoints) {
      level = l.name;
    }
  }
  return level;
}
