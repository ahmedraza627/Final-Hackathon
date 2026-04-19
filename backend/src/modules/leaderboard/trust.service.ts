const POINTS_PER_SOLVE = 25;
const TRUST_PER_SOLVE = 10;

export function pointsForSolve(): number {
  return POINTS_PER_SOLVE;
}

export function trustForSolve(): number {
  return TRUST_PER_SOLVE;
}

export function computeBadgeLevel(points: number): number {
  if (points >= 500) return 5;
  if (points >= 200) return 4;
  if (points >= 100) return 3;
  if (points >= 25) return 2;
  if (points >= 1) return 1;
  return 0;
}
