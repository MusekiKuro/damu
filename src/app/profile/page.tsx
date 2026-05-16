import Link from "next/link";
import { Coins, Mountain, Sparkles, TrendingUp } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { requireCurrentUser } from "@/lib/auth";
import { getLatestQuestForUser, getProfileDashboard } from "@/lib/data";
import { levelProgress } from "@/lib/levels";

export default async function ProfilePage() {
  const user = await requireCurrentUser();
  const latestQuestId = await getLatestQuestForUser(user.id);
  const dashboard = await getProfileDashboard(user.id, user.email);
  const progress = levelProgress(dashboard.profile.xp);

  return (
    <AppShell>
      <section className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
            <div className="flex items-center gap-4">
              <div className="grid h-20 w-20 place-items-center rounded-lg bg-damu-mint text-4xl">🧗</div>
              <div>
                <p className="text-sm font-black uppercase tracking-wide text-damu-violet">Профиль</p>
                <h1 className="text-2xl font-black text-damu-ink">{dashboard.profile.name ?? "Студент DAMU"}</h1>
                <p className="text-sm text-slate-600">Персонаж: {dashboard.profile.avatar ?? "climber"}</p>
              </div>
            </div>
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-sm font-bold text-slate-600">
                <span>Уровень {progress.level}</span>
                <span>{dashboard.profile.xp}/{progress.next} XP</span>
              </div>
              <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-damu-violet" style={{ width: `${progress.progress}%` }} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Stat icon={<Sparkles size={18} />} label="XP" value={dashboard.profile.xp} />
            <Stat icon={<Coins size={18} />} label="Монеты" value={dashboard.profile.coins} />
            <Stat icon={<TrendingUp size={18} />} label="Momentum" value={`${dashboard.momentum}%`} />
          </div>

          {latestQuestId ? (
            <Link href={`/quest/${latestQuestId}`} className="focus-ring inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-damu-ink px-5 font-bold text-white">
              <Mountain size={18} />
              Вернуться к горе
            </Link>
          ) : (
            <Link href="/onboarding" className="focus-ring inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-damu-violet px-5 font-bold text-white">
              <Mountain size={18} />
              Создать первый квест
            </Link>
          )}
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="text-xl font-black text-damu-ink">История достижений</h2>
          <div className="mt-4 space-y-3">
            {dashboard.completedSteps.length ? (
              dashboard.completedSteps.map((step) => (
                <div key={step.id} className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <p className="font-bold text-damu-ink">{step.title}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    +{step.xp_reward} XP · +{step.coins_reward} монет
                  </p>
                </div>
              ))
            ) : (
              <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
                Здесь появятся выполненные шаги. Первые пять шагов — главный сигнал, что DAMU работает.
              </p>
            )}
          </div>
        </div>
      </section>
    </AppShell>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      <div className="mb-2 text-damu-violet">{icon}</div>
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="text-xl font-black text-damu-ink">{value}</p>
    </div>
  );
}
