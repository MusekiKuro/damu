import { describe, expect, it } from "vitest";
import { levelFromXp, levelProgress } from "@/lib/levels";

describe("levels", () => {
  it("starts every user at level 1", () => {
    expect(levelFromXp(0)).toBe(1);
  });

  it("advances levels as xp grows", () => {
    expect(levelFromXp(120)).toBe(2);
    expect(levelFromXp(480)).toBe(3);
  });

  it("returns bounded progress", () => {
    expect(levelProgress(60).progress).toBeGreaterThan(0);
    expect(levelProgress(60).progress).toBeLessThan(100);
  });
});
