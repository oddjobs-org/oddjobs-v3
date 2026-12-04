"use client";

import { useActionState } from "react";
import { submitReport } from "@/lib/actions/reports";
import type { ReportTargetValue } from "@/lib/constants";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Textarea } from "@/components/ui/Textarea";

export function ReportForm({
  targetType,
  targetId,
  label,
}: {
  targetType: ReportTargetValue;
  targetId: string;
  label: string;
}) {
  const [state, formAction] = useActionState(submitReport, {});

  return (
    <details className="rounded-2xl border border-brand-line bg-white p-4 text-brand-navy">
      <summary className="cursor-pointer text-sm font-semibold text-brand-muted">
        {label}
      </summary>

      {state.success ? (
        <p className="mt-3 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
          {state.message}
        </p>
      ) : (
        <form action={formAction} className="mt-3 space-y-3">
          <input type="hidden" name="target_type" value={targetType} />
          <input type="hidden" name="target_id" value={targetId} />
          <Textarea
            label="What is wrong?"
            name="reason"
            rows={3}
            required
            minLength={10}
            maxLength={1000}
            placeholder="Describe the misleading listing, unsafe request, or abusive behavior."
            error={state.fieldErrors?.reason?.[0]}
          />
          {state.error ? (
            <p role="alert" className="text-sm font-medium text-red-600">
              {state.error}
            </p>
          ) : null}
          <SubmitButton
            className="w-full"
            variant="secondary"
            size="sm"
            pendingText="Sending..."
          >
            Send report
          </SubmitButton>
        </form>
      )}
    </details>
  );
}
