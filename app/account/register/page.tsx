"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PageSection, Panel } from "@/components/ui";
import { useAuth } from "@/lib/auth-context";

export default function RegisterPage() {
  const { signUp } = useAuth();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    const confirmation = String(form.get("password_confirmation"));
    if (password !== confirmation) {
      setError("Passwords do not match.");
      setBusy(false);
      return;
    }
    try {
      await signUp({
        name: String(form.get("name")),
        email: String(form.get("email")),
        phone: String(form.get("phone")),
        password,
        password_confirmation: confirmation,
      });
      router.replace("/account");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not create your account.");
    } finally {
      setBusy(false);
    }
  }

  return <PageSection className="section-space" containerClassName="max-w-xl">
    <p className="eyebrow">Customer account</p>
    <h1 className="display-font mt-2 text-4xl text-white">Create your profile</h1>
    <p className="mt-3 text-sm text-[var(--muted)]">Save your details and monitor every order without relying on email.</p>
    <Panel className="mt-8">
      <form className="space-y-4" onSubmit={submit}>
        <input className="form-input" name="name" placeholder="Full name" autoComplete="name" required />
        <input className="form-input" type="email" name="email" placeholder="Email address" autoComplete="email" required />
        <input className="form-input" name="phone" placeholder="Phone number" autoComplete="tel" required />
        <input className="form-input" type="password" name="password" placeholder="Password (minimum 8 characters)" minLength={8} autoComplete="new-password" required />
        <input className="form-input" type="password" name="password_confirmation" placeholder="Confirm password" minLength={8} autoComplete="new-password" required />
        {error ? <p className="text-sm text-red-300">{error}</p> : null}
        <button className="auto-button auto-button-primary w-full" disabled={busy}>{busy ? "Creating account..." : "Create account"}</button>
      </form>
      <p className="mt-5 text-sm text-[var(--muted)]">Already registered? <Link className="text-[var(--accent-soft)]" href="/account/login">Sign in</Link></p>
    </Panel>
  </PageSection>;
}
