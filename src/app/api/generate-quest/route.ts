import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { generateQuestWithOpenRouter } from "@/lib/openrouter";
import { rewardForStep } from "@/lib/rewards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const requestSchema = z.object({
  goal: z.string().min(5).max(500),
  dailyTime: z.string().min(1).max(80),
  deadline: z.string().max(120).default(""),
  context: z.string().max(600).default(""),
  name: z.string().min(1).max(80),
  avatar: z.enum(["hacker", "climber", "mage", "ninja"])
});

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Нужно войти в аккаунт." }, { status: 401 });
  }

  const input = requestSchema.parse(await request.json());
  const admin = createSupabaseAdminClient();

  try {
    const generated = await generateQuestWithOpenRouter(input);
    const totalSteps = generated.steps.length;

    await admin.from("users").upsert({
      id: user.id,
      name: input.name,
      avatar: input.avatar,
      finance_enabled: false
    });

    const { data: quest, error: questError } = await admin
      .from("quests")
      .insert({
        user_id: user.id,
        goal: input.goal,
        type: "regular",
        status: "active",
        total_steps: totalSteps
      })
      .select("*")
      .single();

    if (questError) {
      throw questError;
    }

    const steps = generated.steps
      .sort((a, b) => a.order_num - b.order_num)
      .map((step, index) => ({
        quest_id: quest.id,
        order_num: index + 1,
        title: step.title,
        description: step.description,
        duration_min: step.duration_min,
        ...rewardForStep(step.duration_min, index + 1, totalSteps)
      }));

    const { error: stepsError } = await admin.from("steps").insert(steps);

    if (stepsError) {
      throw stepsError;
    }

    return NextResponse.json({ quest_id: quest.id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Не удалось создать квест.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
