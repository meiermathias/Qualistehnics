interface PointTier {
  threshold: number;
  points_awarded: number;
}

export function calculatePoints(value: number, tiers: PointTier[]): number {
  const sorted = [...tiers].sort((a, b) => b.threshold - a.threshold);
  for (const tier of sorted) {
    if (value >= tier.threshold) {
      return tier.points_awarded;
    }
  }
  return 0;
}
