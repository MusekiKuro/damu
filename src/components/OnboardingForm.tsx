"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bot, Check, Loader2 } from "lucide-react";
import type { AvatarType } from "@/types/domain";

const avatars: Array<{ id: AvatarType; title: string; description: string }> = [
  { id: "hacker", title: "Хакер", description: "Системный, быстрый, любит понятные метрики." },
  { id: "climber", title: "Скалолаз", description: "Спокойно идёт вверх, шаг за шагом." },
  { id: "mage", title: "Маг", description: "Держит фокус и превращает хаос в план." },
  { id: "ninja", title: "Ниндзя", description: "Минимум шума, максимум движения." }
];

export function OnboardingForm({ defaultName }: { defaultName: string }) {
  const router = useRouter();
  const [name, setName] = useState(defaultName);
  const [goal, setGoal] = useState("");
  const [dailyTime, setDailyTime] = useState("30 минут в день");
  const [deadline, setDeadline] = useState("");
  const [context, setContext] = useState("");
  const [avatar, setAvatar] = useState<AvatarType>("climber");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    const response = await fetch("/api/generate-quest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, goal, dailyTime, deadline, context, avatar })
    });
    const data = await response.json();
    setIsLoading(false);

    if (!response.ok) {
      setError(data.error ?? "Не удалось создать квест. Проверь OpenRouter и Supabase настройки.");
      return;
    }

    router.push(`/quest/${data.quest_id}`);
    router.refresh();
  }

  return (
    <form onSubmit={submit} className="grid gap-5 lg:grid-cols-[1fr_0.86fr]">
      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-4 shadow-soft sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-damu-violet text-white">
            <Bot size={21} />
          </span>
          <div>
            <h1 className="text-2xl font-black text-damu-ink">Соберём первый квест</h1>
            <p className="text-sm text-slate-600">Ответь коротко. AI разложит цель на шаги, которые реально выполнить.</p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">Имя</span>
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
              className="focus-ring h-12 w-full rounded-md border border-slate-200 px-3"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">Сколько времени в день?</span>
            <input
              value={dailyTime}
              onChange={(event) => setDailyTime(event.target.value)}
              required
              className="focus-ring h-12 w-full rounded-md border border-slate-200 px-3"
            />
          </label>
        </div>

        <label className="block">
          <span className="mb-1 block text-sm font-semibold text-slate-700">Цель</span>
          <textarea
            value={goal}
            onChange={(event) => setGoal(event.target.value)}
            required
            minLength={5}
            rows={4}
            placeholder="Например: подготовиться к IELTS, собрать портфолио, запустить первый проект"
            className="focus-ring w-full resize-none rounded-md border border-slate-200 px-3 py-3"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">Дедлайн</span>
            <input
              value={deadline}
              onChange={(event) => setDeadline(event.target.value)}
              placeholder="Например: до конца месяца"
              className="focus-ring h-12 w-full rounded-md border border-slate-200 px-3"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-semibold text-slate-700">Контекст</span>
            <input
              value={context}
              onChange={(event) => setContext(event.target.value)}
              placeholder="Что уже пробовал?"
              className="focus-ring h-12 w-full rounded-md border border-slate-200 px-3"
            />
          </label>
        </div>
      </section>

      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-4 shadow-soft sm:p-6">
        <div>
          <h2 className="text-lg font-black text-damu-ink">Выбери персонажа</h2>
          <p className="text-sm text-slate-600">Он будет подниматься по горе вместе с твоими шагами.</p>
        </div>
        <div className="grid gap-3">
          {avatars.map((item) => {
            const selected = avatar === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setAvatar(item.id)}
                className={`focus-ring rounded-lg border p-3 text-left transition ${
                  selected ? "border-damu-violet bg-violet-50" : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-damu-ink">{item.title}</p>
                    <p className="text-sm text-slate-600">{item.description}</p>
                  </div>
                  {selected ? <Check className="text-damu-violet" size={20} /> : null}
                </div>
              </button>
            );
          })}
        </div>

        {error ? <p className="rounded-md bg-red-50 p-3 text-sm font-semibold text-red-700">{error}</p> : null}
        <button
          type="submit"
          disabled={isLoading}
          className="focus-ring inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-damu-violet px-5 font-bold text-white disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isLoading ? <Loader2 className="animate-spin" size={18} /> : <Bot size={18} />}
          {isLoading ? "AI строит маршрут..." : "Создать квест"}
        </button>
      </section>
    </form>
  );
}
