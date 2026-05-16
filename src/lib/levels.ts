export function levelFromXp(xp: number): number {
  return Math.max(1, Math.floor(Math.sqrt(Math.max(0, xp) / 120)) + 1);
}

export function xpForNextLevel(level: number): number {
  return Math.pow(Math.max(1, level), 2) * 120;
}

export function levelProgress(xp: number) {
  const level = levelFromXp(xp);
  const currentFloor = level === 1 ? 0 : Math.pow(level - 1, 2) * 120;
  const next = xpForNextLevel(level);
  const progress = next === currentFloor ? 0 : ((xp - currentFloor) / (next - currentFloor)) * 100;

  return {
    level,
    currentFloor,
    next,
    progress: Math.min(100, Math.max(0, Math.round(progress)))
  };
}
