import type { ActivityDay } from "@/types/domain";

export function isoDate(date: Date) {
  return date.toISOString().split("T")[0];
}

export function calcMomentum(activity: ActivityDay[], now = new Date()): number {
  let score = 0;
  let maxScore = 0;

  for (let n = 1; n <= 14; n += 1) {
    const weight = 15 - n;
    maxScore += weight;

    const day = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    day.setUTCDate(day.getUTCDate() - (n - 1));
    const dayStr = isoDate(day);
    const activityDay = activity.find((item) => item.date === dayStr);

    if (activityDay) {
      const questActivity = activityDay.steps_completed > 0 ? 1 : 0;
      const financeActivity = activityDay.financial_actions > 0 ? 0.5 : 0;
      const dayActive = Math.min(questActivity + financeActivity, 1);
      score += weight * dayActive;
    }
  }

  return Math.round((score / maxScore) * 100);
}
