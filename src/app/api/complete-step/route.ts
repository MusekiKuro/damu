import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { levelFromXp } from "@/lib/levels";
import { calcMomentum, isoDate } from "@/lib/momentum";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const requestSchema = z.object({
  stepId: z.string().uuid()
});

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Нужно войти в аккаунт." }, { status: 401 });
  }

  const { stepId } = requestSchema.parse(await request.json());
  const admin = createSupabaseAdminClient();

  const { data: step, error: stepError } = await admin
    .from("steps")
    .select("*, quests!inner(user_id, id, total_steps)")
    .eq("id", stepId)
    .single();

  if (stepError || !step || step.quests.user_id !== user.id) {
    return NextResponse.json({ error: "Шаг не найден." }, { status: 404 });
  }

  if (step.completed_at) {
    return NextResponse.json({ already_completed: true });
  }

  const completedAt = new Date().toISOString();
  const { data: completedStep, error: updateStepError } = await admin
    .from("steps")
    .update({ completed_at: completedAt })
    .eq("id", stepId)
    .is("completed_at", null)
    .select("id")
    .maybeSingle();

  if (updateStepError) {
    return NextResponse.json({ error: updateStepError.message }, { status: 400 });
  }

  if (!completedStep) {
    return NextResponse.json({ already_completed: true });
  }

  const { data: profile, error: profileError } = await admin
    .from("users")
    .select("xp, coins")
    .eq("id", user.id)
    .single();

  if (profileError) {
    return NextResponse.json({ error: profileError.message }, { status: 400 });
  }

  const nextXp = (profile.xp ?? 0) + step.xp_reward;
  const nextCoins = (profile.coins ?? 0) + step.coins_reward;
  await admin
    .from("users")
    .update({
      xp: nextXp,
      coins: nextCoins,
      level: levelFromXp(nextXp)
    })
    .eq("id", user.id);

  const today = isoDate(new Date());
  const { data: existingActivity } = await admin
    .from("activity")
    .select("steps_completed, financial_actions")
    .eq("user_id", user.id)
    .eq("date", today)
    .maybeSingle();

  await admin.from("activity").upsert({
    user_id: user.id,
    date: today,
    steps_completed: (existingActivity?.steps_completed ?? 0) + 1,
    financial_actions: existingActivity?.financial_actions ?? 0
  }, { onConflict: "user_id,date" });

  const { data: activity } = await admin
    .from("activity")
    .select("date, steps_completed, financial_actions")
    .eq("user_id", user.id)
    .order("date", { ascending: false });

  const momentumScore = calcMomentum(activity ?? []);
  await admin
    .from("activity")
    .update({ momentum_score: momentumScore })
    .eq("user_id", user.id)
    .eq("date", today);

  const { count: remaining } = await admin
    .from("steps")
    .select("id", { count: "exact", head: true })
    .eq("quest_id", step.quest_id)
    .is("completed_at", null);

  if (remaining === 0) {
    await admin.from("quests").update({ status: "completed" }).eq("id", step.quest_id);
  }

  return NextResponse.json({
    xp_awarded: step.xp_reward,
    coins_awarded: step.coins_reward,
    momentum_score: momentumScore
  });
}
