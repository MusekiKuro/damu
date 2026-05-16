"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2, Clock, Coins, Loader2, Sparkles } from "lucide-react";
import type { Step } from "@/types/domain";

export function StepList({ steps }: { steps: Step[] }) {
  const router = useRouter();
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [award, setAward] = useState<{ xp: number; coins: number } | null>(null);

  async function completeStep(stepId: string) {
    setLoadingId(stepId);
    setAward(null);
    const response = await fetch("/api/complete-step", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stepId })
    });
    const data = await response.json();
    setLoadingId(null);

    if (response.ok && !data.already_completed) {
      setAward({ xp: data.xp_awarded, coins: data.coins_awarded });
    }

    router.refresh();
  }

  return (
    <section className="space-y-3">
      {award ? (
        <div className="flex items-center gap-2 rounded-lg border border-damu-mint/30 bg-emerald-50 p-3 font-bold text-emerald-800">
          <Sparkles size={18} />
          +{award.xp} XP · +{award.coins} монет
        </div>
      ) : null}
      {steps.map((step) => {
        const done = Boolean(step.completed_at);
        return (
          <article key={step.id} className={`rounded-lg border p-4 shadow-sm ${done ? "border-violet-100 bg-violet-50" : "border-slate-200 bg-white"}`}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-black text-damu-violet">Шаг {step.order_num}</p>
                <h2 className="mt-1 text-lg font-black text-damu-ink">{step.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-600">{step.description}</p>
              </div>
              {done ? <CheckCircle2 className="shrink-0 text-damu-violet" size={24} /> : null}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-600">
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1">
                <Clock size={14} />
                {step.duration_min} мин
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1">
                <Sparkles size={14} />
                {step.xp_reward} XP
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1">
                <Coins size={14} />
                {step.coins_reward}
              </span>
            </div>
            {!done ? (
              <button
                type="button"
                onClick={() => completeStep(step.id)}
                disabled={loadingId === step.id}
                className="focus-ring mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-damu-ink px-4 font-bold text-white disabled:opacity-70 sm:w-auto"
              >
                {loadingId === step.id ? <Loader2 className="animate-spin" size={17} /> : <CheckCircle2 size={17} />}
                Отметить выполненным
              </button>
            ) : null}
          </article>
        );
      })}
    </section>
  );
}
