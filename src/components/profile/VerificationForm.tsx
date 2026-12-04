"use client";

import { useActionState } from "react";
import { requestVerification } from "@/lib/actions/profile";
import {
  VERIFICATION_KIND_LABELS,
  VERIFICATION_KIND_VALUES,
} from "@/lib/constants";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function VerificationForm() {
  const [state, formAction] = useActionState(requestVerification, {});

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-bold">Request verification</h2>
        <p className="mt-1 text-sm text-brand-muted">
          Verification is reviewed by a moderator. Student IDs and business
          permits are checked manually in this demo.
        </p>
      </div>

      <form action={formAction} className="space-y-4">
        {state.error ? (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {state.error}
          </p>
        ) : null}
        {state.success ? (
          <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {state.message}
          </p>
        ) : null}

        <Select label="Document type" name="kind" defaultValue="student_id">
          {VERIFICATION_KIND_VALUES.map((kind) => (
            <option key={kind} value={kind}>
              {VERIFICATION_KIND_LABELS[kind]}
            </option>
          ))}
        </Select>
        <Input
          label="ID or permit number"
          name="id_number"
          placeholder="e.g. 2023-01824"
          required
          error={state.fieldErrors?.id_number?.[0]}
        />
        <Input
          label="Document URL (optional)"
          name="document_url"
          type="url"
          placeholder="https://..."
          error={state.fieldErrors?.document_url?.[0]}
        />

        <SubmitButton className="w-full" pendingText="Submitting...">
          Submit for review
        </SubmitButton>
      </form>
    </Card>
  );
}
