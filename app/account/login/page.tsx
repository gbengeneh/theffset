"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageSection, Panel } from "@/components/ui";
import { useAuth } from "@/lib/auth-context";

export default function LoginPage() {
  const { signIn } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    try {
      await signIn(String(form.get("email")), String(form.get("password")));
      router.replace("/account");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  return <PageSection className="section-space" containerClassName="max-w-xl">
    <p className="eyebrow">Customer account</p>
    <h1 className="display-font mt-2 text-4xl text-white">Welcome back</h1>
    <Panel className="mt-8">
      <form className="space-y-4" onSubmit={submit}>
        <input className="form-input" type="email" name="email" placeholder="Email address" autoComplete="email" required />
        <input className="form-input" type="password" name="password" placeholder="Password" autoComplete="current-password" required />
        {error ? <p className="text-sm text-red-300">{error}</p> : null}
        <button className="auto-button auto-button-primary w-full" disabled={busy}>{busy ? "Signing in..." : "Sign in"}</button>
      </form>
      <p className="mt-5 text-sm text-[var(--muted)]">New to FFSET Store? <Link className="text-[var(--accent-soft)]" href="/account/register">Create an account</Link></p>
      <p className="mt-2 text-xs text-[var(--muted)]">You can still shop and check out as a guest without an account.</p>
    </Panel>
  </PageSection>;
}
