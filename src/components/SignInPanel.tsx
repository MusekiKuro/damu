"use client";

import { useState } from "react";
import { ArrowRight, Loader2, Mail } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browser";

function getRedirectOrigin() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (configuredUrl) {
    return configuredUrl.replace(/\/$/, "");
  }

  return window.location.origin;
}

export function SignInPanel() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setMessage("");

    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      setIsLoading(false);
      setMessage("Добавь NEXT_PUBLIC_SUPABASE_URL и NEXT_PUBLIC_SUPABASE_ANON_KEY в .env.local, затем перезапусти dev server.");
      return;
    }

    const supabase = createSupabaseBrowserClient();
    const redirectOrigin = getRedirectOrigin();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${redirectOrigin}/auth/callback?next=/onboarding`
      }
    });

    setIsLoading(false);
    setMessage(error ? error.message : "Ссылка отправлена. Открой почту и вернись в DAMU.");
  }

  return (
    <form onSubmit={signIn} className="rounded-lg border border-slate-200 bg-white p-3 shadow-soft">
      <label className="mb-2 block text-sm font-semibold text-slate-700" htmlFor="email">
        Войти по email
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@example.com"
            className="focus-ring h-12 w-full rounded-md border border-slate-200 pl-10 pr-3 text-base"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="focus-ring inline-flex h-12 items-center justify-center gap-2 rounded-md bg-damu-ink px-5 font-bold text-white disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isLoading ? <Loader2 className="animate-spin" size={18} /> : <ArrowRight size={18} />}
          Начать
        </button>
      </div>
      {message ? <p className="mt-3 text-sm text-slate-600">{message}</p> : null}
    </form>
  );
}
