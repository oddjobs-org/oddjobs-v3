"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUp } from "@/lib/actions/auth";
import {
  BARANGAYS,
  ROLE_LABELS,
  ROLE_VALUES,
} from "@/lib/constants";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function SignUpForm() {
  const [state, formAction] = useActionState(signUp, {});

  return (
    <Card className="space-y-5">
      <form action={formAction} className="space-y-4">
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
          label="Full name"
          name="name"
          autoComplete="name"
          placeholder="Juan Dela Cruz"
          required
        />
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
          autoComplete="new-password"
          placeholder="At least 6 characters"
          minLength={6}
          required
        />
        <Select label="I am a..." name="role" defaultValue="student">
          {ROLE_VALUES.map((role) => (
            <option key={role} value={role}>
              {ROLE_LABELS[role]}
            </option>
          ))}
        </Select>
        <Select label="Barangay" name="barangay" defaultValue="Tibanga">
          {BARANGAYS.map((barangay) => (
            <option key={barangay} value={barangay}>
              {barangay}
            </option>
          ))}
        </Select>

        <SubmitButton className="w-full" pendingText="Creating account...">
          Create account
        </SubmitButton>
      </form>

      <p className="text-center text-sm text-brand-muted">
        Already have an account?{" "}
        <Link
          href="/auth/sign-in"
          className="font-semibold text-brand-navy underline underline-offset-4"
        >
          Sign in
        </Link>
      </p>
    </Card>
  );
}
