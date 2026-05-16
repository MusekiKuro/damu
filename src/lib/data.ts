import type { ActivityDay, QuestWithSteps, UserProfile } from "@/types/domain";
import { calcMomentum } from "@/lib/momentum";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function ensureUserProfile(userId: string, email?: string): Promise<UserProfile> {
  const admin = createSupabaseAdminClient();
  const { data: existing, error } = await admin.from("users").select("*").eq("id", userId).maybeSingle();

  if (error) {
    throw error;
  }

  if (existing) {
    return existing;
  }

  const { data, error: insertError } = await admin
    .from("users")
    .insert({
      id: userId,
      name: email?.split("@")[0] ?? "Студент DAMU",
      avatar: "climber",
      level: 1,
      xp: 0,
      coins: 0,
      finance_enabled: false
    })
    .select("*")
    .single();

  if (insertError) {
    throw insertError;
  }

  return data;
}

export async function getQuestForUser(userId: string, questId: string): Promise<QuestWithSteps | null> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("quests")
    .select("*, steps(*)")
    .eq("id", questId)
    .eq("user_id", userId)
    .single();

  if (error) {
    return null;
  }

  return {
    ...data,
    steps: [...(data.steps ?? [])].sort((a, b) => a.order_num - b.order_num)
  };
}

export async function getLatestQuestForUser(userId: string) {
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("quests")
    .select("id")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  return data?.id ?? null;
}

export async function getProfileDashboard(userId: string, email?: string) {
  const admin = createSupabaseAdminClient();
  const profile = await ensureUserProfile(userId, email);
  const { data: activity } = await admin
    .from("activity")
    .select("date, steps_completed, financial_actions")
    .eq("user_id", userId)
    .order("date", { ascending: false });
  const { data: steps } = await admin
    .from("steps")
    .select("id, title, completed_at, xp_reward, coins_reward, quests!inner(user_id)")
    .eq("quests.user_id", userId)
    .not("completed_at", "is", null)
    .order("completed_at", { ascending: false })
    .limit(12);

  return {
    profile,
    momentum: calcMomentum((activity ?? []) as ActivityDay[]),
    activity: (activity ?? []) as ActivityDay[],
    completedSteps: steps ?? []
  };
}
