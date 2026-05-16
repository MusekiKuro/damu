import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/auth";
import { ensureUserProfile } from "@/lib/data";
import { levelFromXp } from "@/lib/levels";

const profilePatchSchema = z.object({
  name: z.string().min(1).max(80).optional(),
  avatar: z.enum(["hacker", "climber", "mage", "ninja"]).optional()
});

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Нужно войти в аккаунт." }, { status: 401 });
  }

  const profile = await ensureUserProfile(user.id, user.email);
  return NextResponse.json({ profile });
}

export async function PATCH(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Нужно войти в аккаунт." }, { status: 401 });
  }

  const input = profilePatchSchema.parse(await request.json());
  const admin = createSupabaseAdminClient();
  await ensureUserProfile(user.id, user.email);

  const { data, error } = await admin
    .from("users")
    .update(input)
    .eq("id", user.id)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const level = levelFromXp(data.xp);

  if (level !== data.level) {
    await admin.from("users").update({ level }).eq("id", user.id);
    data.level = level;
  }

  return NextResponse.json({ profile: data });
}
