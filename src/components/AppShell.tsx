import Link from "next/link";
import { Mountain, UserRound } from "lucide-react";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-4 sm:px-6 lg:px-8">
      <nav className="mb-4 flex items-center justify-between rounded-lg border border-slate-200 bg-white/80 px-3 py-3 shadow-sm backdrop-blur">
        <Link href="/" className="flex items-center gap-2 font-bold text-damu-ink">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-damu-violet text-white">
            <Mountain size={20} />
          </span>
          DAMU
        </Link>
        <div className="flex items-center gap-2">
          <Link className="rounded-md px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100" href="/onboarding">
            Квест
          </Link>
          <Link className="rounded-md px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100" href="/profile" aria-label="Профиль">
            <UserRound size={19} />
          </Link>
        </div>
      </nav>
      {children}
    </main>
  );
}
