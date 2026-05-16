import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { calcMomentum } from "@/lib/momentum";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Нужно войти в аккаунт." }, { status: 401 });
  }

  const admin = createSupabaseAdminClient();
  const since = new Date();
  since.setUTCDate(since.getUTCDate() - 13);

  const { data, error } = await admin
    .from("activity")
    .select("date, steps_completed, financial_actions")
    .eq("user_id", user.id)
    .gte("date", since.toISOString().split("T")[0])
    .order("date", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const score = calcMomentum(data ?? []);
  return NextResponse.json({ score, activity: data ?? [] });
}
