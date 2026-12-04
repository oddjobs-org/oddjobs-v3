"use client";

import { useActionState } from "react";
import { applyToJob } from "@/lib/actions/jobs";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Textarea } from "@/components/ui/Textarea";

export function ApplyForm({
  jobId,
  defaultPrice,
}: {
  jobId: string;
  defaultPrice: number;
}) {
  const [state, formAction] = useActionState(applyToJob, {});

  return (
    <Card className="space-y-4">
      <h2 className="font-display text-xl font-bold">Apply for this job</h2>

      <form action={formAction} className="space-y-4">
        <input type="hidden" name="job_id" value={jobId} />

        {state.error ? (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {state.error}
          </p>
        ) : null}

        <Textarea
          label="Proposal"
          name="proposal"
          rows={4}
          required
          placeholder="Tell the requester what you can do, your relevant experience, and when you can start."
          error={state.fieldErrors?.proposal?.[0]}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Your price (PHP)"
            name="proposed_price"
            type="number"
            min={0}
            step={50}
            defaultValue={defaultPrice}
            required
            error={state.fieldErrors?.proposed_price?.[0]}
          />
          <Input
            label="Estimated time"
            name="estimated_time"
            placeholder="e.g. 2 days"
            error={state.fieldErrors?.estimated_time?.[0]}
          />
        </div>

        <SubmitButton className="w-full" pendingText="Submitting...">
          Submit proposal
        </SubmitButton>
      </form>
    </Card>
  );
}
