import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Trophy } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { MountainMap } from "@/components/MountainMap";
import { StepList } from "@/components/StepList";
import { getQuestForUser } from "@/lib/data";
import { requireCurrentUser } from "@/lib/auth";

export default async function QuestPage({ params }: { params: { id: string } }) {
  const user = await requireCurrentUser();
  const quest = await getQuestForUser(user.id, params.id);

  if (!quest) {
    notFound();
  }

  const completed = quest.steps.filter((step) => step.completed_at).length;

  return (
    <AppShell>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link href="/onboarding" className="inline-flex items-center gap-2 rounded-md px-2 py-2 text-sm font-bold text-slate-600 hover:bg-white">
          <ArrowLeft size={17} />
          Новый квест
        </Link>
        <div className="inline-flex items-center gap-2 rounded-md bg-white px-3 py-2 text-sm font-bold text-damu-ink shadow-sm">
          <Trophy size={17} className="text-damu-amber" />
          {completed}/{quest.total_steps}
        </div>
      </div>
      <section className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-4">
          <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
            <p className="text-sm font-black uppercase tracking-wide text-damu-violet">Активный квест</p>
            <h1 className="mt-2 text-2xl font-black text-damu-ink">{quest.goal}</h1>
            <p className="mt-2 text-sm text-slate-600">Двигайся по одному шагу. Один пропуск не ломает прогресс.</p>
          </div>
          <MountainMap steps={quest.steps} />
        </div>
        <StepList steps={quest.steps} />
      </section>
    </AppShell>
  );
}
