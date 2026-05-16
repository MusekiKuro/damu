import { describe, expect, it } from "vitest";
import { generatedQuestSchema, normalizeGeneratedQuest, rewardForStep } from "@/lib/rewards";

describe("rewardForStep", () => {
  it("assigns light, medium, hard, and final rewards", () => {
    expect(rewardForStep(15, 1, 4)).toEqual({ xp_reward: 50, coins_reward: 30 });
    expect(rewardForStep(35, 2, 4)).toEqual({ xp_reward: 75, coins_reward: 50 });
    expect(rewardForStep(60, 3, 4)).toEqual({ xp_reward: 100, coins_reward: 70 });
    expect(rewardForStep(20, 4, 4)).toEqual({ xp_reward: 500, coins_reward: 300 });
  });
});

describe("generatedQuestSchema", () => {
  it("accepts a valid generated quest shape", () => {
    const result = generatedQuestSchema.safeParse({
      quest_title: "Собрать портфолио",
      duration_weeks: 3,
      steps: Array.from({ length: 7 }, (_, index) => ({
        order_num: index + 1,
        title: `Шаг ${index + 1}`,
        description: "Конкретное действие для движения к цели.",
        duration_min: 30
      }))
    });

    expect(result.success).toBe(true);
  });

  it("rejects too few steps", () => {
    const result = generatedQuestSchema.safeParse({
      quest_title: "Собрать портфолио",
      duration_weeks: 3,
      steps: []
    });

    expect(result.success).toBe(false);
  });
});

describe("normalizeGeneratedQuest", () => {
  it("clamps duration_weeks instead of rejecting a useful AI response", () => {
    const quest = normalizeGeneratedQuest(
      {
        quest_title: "Подготовиться к экзамену",
        duration_weeks: 20,
        steps: Array.from({ length: 7 }, (_, index) => ({
          order_num: index + 10,
          title: `Шаг ${index + 1}`,
          description: "Конкретное действие для подготовки.",
          duration_min: 30
        }))
      },
      "Подготовиться к экзамену"
    );

    expect(quest.duration_weeks).toBe(12);
    expect(quest.steps[0].order_num).toBe(1);
  });

  it("coerces numeric strings and clamps step duration", () => {
    const quest = normalizeGeneratedQuest({
      quest_title: "Собрать портфолио",
      duration_weeks: "6",
      steps: Array.from({ length: 7 }, (_, index) => ({
        title: `Шаг ${index + 1}`,
        description: "Конкретное действие для портфолио.",
        duration_min: index === 0 ? "500" : "3"
      }))
    });

    expect(quest.duration_weeks).toBe(6);
    expect(quest.steps[0].duration_min).toBe(60);
    expect(quest.steps[1].duration_min).toBe(15);
  });

  it("trims extra steps and pads missing steps", () => {
    const manySteps = normalizeGeneratedQuest({
      quest_title: "Много шагов",
      duration_weeks: 4,
      steps: Array.from({ length: 20 }, (_, index) => ({
        title: `Шаг ${index + 1}`,
        description: "Конкретное действие.",
        duration_min: 20
      }))
    });
    const fewSteps = normalizeGeneratedQuest(
      {
        quest_title: "",
        duration_weeks: null,
        steps: [{ title: "", description: "", duration_min: null }]
      },
      "Запустить проект"
    );

    expect(manySteps.steps).toHaveLength(14);
    expect(fewSteps.steps).toHaveLength(7);
    expect(fewSteps.quest_title).toBe("Запустить проект");
    expect(fewSteps.duration_weeks).toBe(4);
  });
});
