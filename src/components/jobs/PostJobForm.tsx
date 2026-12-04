"use client";

import { useActionState } from "react";
import { createJob } from "@/lib/actions/jobs";
import {
  BARANGAYS,
  BUDGET_UNIT_LABELS,
  BUDGET_UNIT_VALUES,
  CATEGORIES,
  JOB_TYPE_LABELS,
  JOB_TYPE_VALUES,
} from "@/lib/constants";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Textarea } from "@/components/ui/Textarea";

export function PostJobForm() {
  const [state, formAction] = useActionState(createJob, {});

  return (
    <form action={formAction} className="space-y-5">
      {state.error ? (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {state.error}
        </p>
      ) : null}

      <Card className="space-y-4">
        <h2 className="font-display text-lg font-bold">What needs doing</h2>
        <Input
          label="Job title"
          name="title"
          placeholder="e.g. Math Tutor (Calculus 1)"
          required
          error={state.fieldErrors?.title?.[0]}
        />
        <Textarea
          label="Description"
          name="description"
          rows={5}
          required
          placeholder="Describe the work, the deliverables, and anything the worker should bring."
          error={state.fieldErrors?.description?.[0]}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Category"
            name="category"
            defaultValue="tutoring"
            error={state.fieldErrors?.category?.[0]}
          >
            {CATEGORIES.map((category) => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </Select>
          <Select
            label="Job type"
            name="job_type"
            defaultValue="gig"
            error={state.fieldErrors?.job_type?.[0]}
          >
            {JOB_TYPE_VALUES.map((type) => (
              <option key={type} value={type}>
                {JOB_TYPE_LABELS[type]}
              </option>
            ))}
          </Select>
        </div>
        <Input
          label="Skills"
          name="skills"
          placeholder="e.g. Calculus, Math, Tutoring"
          hint="Separate skills with commas."
          error={state.fieldErrors?.skills?.[0]}
        />
      </Card>

      <Card className="space-y-4">
        <h2 className="font-display text-lg font-bold">Where and when</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Barangay"
            name="barangay"
            defaultValue="Tibanga"
            error={state.fieldErrors?.barangay?.[0]}
          >
            {BARANGAYS.map((barangay) => (
              <option key={barangay} value={barangay}>
                {barangay}
              </option>
            ))}
          </Select>
          <Input
            label="Specific location"
            name="location_text"
            placeholder="e.g. MSU-IIT Library"
            error={state.fieldErrors?.location_text?.[0]}
          />
        </div>
        <label className="flex items-center gap-2 text-sm font-medium text-brand-navy">
          <input
            type="checkbox"
            name="is_remote"
            className="h-4 w-4 rounded border-brand-line text-brand-orange focus:ring-brand-orange"
          />
          This job can be done remotely
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Schedule"
            name="schedule"
            placeholder="e.g. Flexible, 2 hrs / session"
            error={state.fieldErrors?.schedule?.[0]}
          />
          <Input
            label="Deadline"
            name="deadline"
            type="date"
            error={state.fieldErrors?.deadline?.[0]}
          />
        </div>
      </Card>

      <Card className="space-y-4">
        <h2 className="font-display text-lg font-bold">Budget and photo</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Budget (PHP)"
            name="budget"
            type="number"
            min={0}
            step={50}
            defaultValue={300}
            required
            error={state.fieldErrors?.budget?.[0]}
          />
          <Select
            label="Budget unit"
            name="budget_unit"
            defaultValue="job"
            error={state.fieldErrors?.budget_unit?.[0]}
          >
            {BUDGET_UNIT_VALUES.map((unit) => (
              <option key={unit} value={unit}>
                {BUDGET_UNIT_LABELS[unit]}
              </option>
            ))}
          </Select>
        </div>
        <Input
          label="Image URL (optional)"
          name="image_url"
          type="url"
          placeholder="https://..."
          error={state.fieldErrors?.image_url?.[0]}
        />
        <p className="rounded-xl bg-brand-mist px-3 py-2 text-xs leading-5 text-brand-muted">
          Payments are arranged directly between you and the worker. OddJobs
          does not hold or move money.
        </p>
      </Card>

      <SubmitButton className="w-full" size="lg" pendingText="Publishing...">
        Publish job
      </SubmitButton>
    </form>
  );
}
