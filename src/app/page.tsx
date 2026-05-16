import Link from "next/link";
import { ArrowRight, Trophy, Zap } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SignInPanel } from "@/components/SignInPanel";
import { getCurrentUser } from "@/lib/auth";

export default async function HomePage() {
  const user = await getCurrentUser();

  return (
    <AppShell>
      <section className="grid flex-1 items-center gap-6 py-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-md border border-damu-mint/30 bg-white px-3 py-2 text-sm font-semibold text-damu-ink shadow-sm">
            <Zap size={16} className="text-damu-mint" />
            Цель превращается в квест за один вход
          </div>
          <div className="space-y-4">
            <h1 className="max-w-3xl text-4xl font-black leading-tight tracking-normal text-damu-ink sm:text-6xl">
              DAMU
            </h1>
            <p className="max-w-xl text-xl font-semibold text-slate-700 sm:text-2xl">
              RPG для твоей реальной жизни. Каждый шаг вверх по горе виден сразу.
            </p>
          </div>
          {user ? (
            <Link
              href="/onboarding"
              className="focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-md bg-damu-violet px-5 font-bold text-white shadow-soft"
            >
              Создать квест
              <ArrowRight size={18} />
            </Link>
          ) : (
            <SignInPanel />
          )}
        </div>

        <div className="relative min-h-[520px] overflow-hidden rounded-lg border border-slate-200 bg-white shadow-soft">
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-emerald-100 to-transparent" />
          <svg viewBox="0 0 420 520" className="absolute inset-0 h-full w-full" role="img" aria-label="Гора прогресса DAMU">
            <path d="M40 470 L182 120 L252 276 L318 170 L398 470 Z" fill="#e2e8f0" />
            <path d="M182 120 L216 194 L160 194 Z" fill="#ffffff" opacity="0.9" />
            <path d="M318 170 L342 222 L292 222 Z" fill="#ffffff" opacity="0.9" />
            <path d="M90 430 C132 390, 116 328, 178 304 C246 278, 218 214, 294 196" fill="none" stroke="#6d5dfc" strokeWidth="12" strokeLinecap="round" strokeDasharray="2 24" />
            {[0, 1, 2, 3, 4].map((item) => (
              <circle key={item} cx={92 + item * 50} cy={430 - item * 58} r="12" fill={item < 3 ? "#6d5dfc" : "#cbd5e1"} />
            ))}
            <circle cx="240" cy="256" r="22" fill="#20c997" />
            <path d="M230 288 L250 288 L258 350 L222 350 Z" fill="#172033" />
          </svg>
          <div className="absolute bottom-4 left-4 right-4 rounded-lg bg-white/90 p-4 shadow-sm backdrop-blur">
            <div className="flex items-center gap-3">
              <Trophy className="text-damu-amber" size={24} />
              <div>
                <p className="font-bold text-damu-ink">Пять шагов до первой проверки</p>
                <p className="text-sm text-slate-600">Главная метрика MVP встроена в продуктовый ритм.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
