"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn } from "@/lib/actions/auth";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/lib/constants";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function SignInForm({ next }: { next?: string }) {
  const [state, formAction] = useActionState(signIn, {});

  return (
    <Card className="space-y-5">
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="next" value={next ?? ""} />

        {state.error ? (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {state.error}
          </p>
        ) : null}
        {state.message ? (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {state.message}
          </p>
        ) : null}

        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
        />
        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          required
        />
        <SubmitButton className="w-full" pendingText="Signing in...">
          Sign in
        </SubmitButton>
      </form>

      <div className="border-t border-brand-line pt-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
          Demo accounts
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {DEMO_ACCOUNTS.map((account) => (
            <form action={formAction} key={account.key}>
              <input type="hidden" name="next" value={next ?? ""} />
              <button
                type="submit"
                name="demo"
                value={account.key}
                className="h-9 w-full rounded-xl border border-brand-line bg-brand-mist px-2 text-xs font-semibold text-brand-navy transition-colors hover:bg-brand-orange/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
              >
                {account.label}
              </button>
            </form>
          ))}
        </div>
        <p className="mt-2 text-xs text-brand-muted">
          Demo password: <code className="font-mono">{DEMO_PASSWORD}</code>
        </p>
      </div>

      <p className="text-center text-sm text-brand-muted">
        New to OddJobs?{" "}
        <Link
          href="/auth/sign-up"
          className="font-semibold text-brand-navy underline underline-offset-4"
        >
          Create an account
        </Link>
      </p>
    </Card>
  );
}
