import { describe, expect, it } from "vitest";
import { calcMomentum } from "@/lib/momentum";

describe("calcMomentum", () => {
  const now = new Date("2026-05-09T12:00:00.000Z");

  it("returns 0 for empty activity", () => {
    expect(calcMomentum([], now)).toBe(0);
  });

  it("does not reset progress after one missed day", () => {
    expect(
      calcMomentum(
        [
          { date: "2026-05-09", steps_completed: 1, financial_actions: 0 },
          { date: "2026-05-07", steps_completed: 1, financial_actions: 0 }
        ],
        now
      )
    ).toBeGreaterThan(20);
  });

  it("caps mixed quest and finance activity at one active day", () => {
    const questOnly = calcMomentum([{ date: "2026-05-09", steps_completed: 1, financial_actions: 0 }], now);
    const mixed = calcMomentum([{ date: "2026-05-09", steps_completed: 1, financial_actions: 3 }], now);

    expect(mixed).toBe(questOnly);
  });

  it("normalizes fourteen fully active days to 100", () => {
    const activity = Array.from({ length: 14 }, (_, index) => {
      const date = new Date("2026-05-09T12:00:00.000Z");
      date.setUTCDate(date.getUTCDate() - index);
      return {
        date: date.toISOString().split("T")[0],
        steps_completed: 1,
        financial_actions: 0
      };
    });

    expect(calcMomentum(activity, now)).toBe(100);
  });
});
