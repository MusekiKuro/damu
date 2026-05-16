import { z } from "zod";

export const generatedStepSchema = z.object({
  order_num: z.number().int().min(1),
  title: z.string().min(2).max(90),
  description: z.string().min(8).max(600),
  duration_min: z.number().int().min(5).max(120)
});

export const generatedQuestSchema = z.object({
  quest_title: z.string().min(3).max(120),
  duration_weeks: z.number().int().min(1).max(12),
  steps: z.array(generatedStepSchema).min(7).max(14)
});

export type GeneratedQuest = z.infer<typeof generatedQuestSchema>;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function asInteger(value: unknown, fallback: number) {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  const numberValue = typeof value === "number" ? value : Number(value);

  if (!Number.isFinite(numberValue)) {
    return fallback;
  }

  return Math.round(numberValue);
}

function asText(value: unknown, fallback: string, maxLength: number) {
  const text = typeof value === "string" ? value.trim() : "";
  const safe = text || fallback;

  return safe.length > maxLength ? safe.slice(0, maxLength).trim() : safe;
}

export function normalizeGeneratedQuest(input: unknown, fallbackGoal = "цель пользователя"): GeneratedQuest {
  const source = typeof input === "object" && input !== null ? (input as Record<string, unknown>) : {};
  const rawSteps = Array.isArray(source.steps) ? source.steps : [];
  const normalizedSteps = rawSteps.slice(0, 14).map((rawStep, index) => {
    const step = typeof rawStep === "object" && rawStep !== null ? (rawStep as Record<string, unknown>) : {};
    const orderNum = index + 1;

    return {
      order_num: orderNum,
      title: asText(step.title, `Шаг ${orderNum}`, 90),
      description: asText(
        step.description,
        `Сделай конкретное действие, которое продвинет тебя к цели: ${fallbackGoal}.`,
        600
      ),
      duration_min: clamp(asInteger(step.duration_min, 30), 15, 60)
    };
  });

  while (normalizedSteps.length < 7) {
    const orderNum = normalizedSteps.length + 1;
    normalizedSteps.push({
      order_num: orderNum,
      title: `Уточни и продвинь цель ${orderNum}`,
      description: `Выбери одно небольшое действие на сегодня и сделай его так, чтобы стало легче двигаться к цели: ${fallbackGoal}.`,
      duration_min: 30
    });
  }

  return generatedQuestSchema.parse({
    quest_title: asText(source.quest_title, fallbackGoal, 120),
    duration_weeks: clamp(asInteger(source.duration_weeks, 4), 1, 12),
    steps: normalizedSteps
  });
}

export function rewardForStep(durationMin: number, orderNum: number, totalSteps: number) {
  if (orderNum === totalSteps) {
    return { xp_reward: 500, coins_reward: 300 };
  }

  if (durationMin >= 50) {
    return { xp_reward: 100, coins_reward: 70 };
  }

  if (durationMin >= 25) {
    return { xp_reward: 75, coins_reward: 50 };
  }

  return { xp_reward: 50, coins_reward: 30 };
}
