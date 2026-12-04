"use client";

import { useActionState } from "react";
import type { Database } from "@/types/database";
import { updateProfile } from "@/lib/actions/profile";
import { BARANGAYS } from "@/lib/constants";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { Textarea } from "@/components/ui/Textarea";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, formAction] = useActionState(updateProfile, {});

  return (
    <Card className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-bold">Edit profile</h2>
        <p className="mt-1 text-sm text-brand-muted">
          Keep your skills and location current so nearby jobs find you.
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

        <Input
          label="Display name"
          name="display_name"
          defaultValue={profile.display_name}
          required
          error={state.fieldErrors?.display_name?.[0]}
        />
        <Textarea
          label="Bio"
          name="bio"
          rows={3}
          defaultValue={profile.bio ?? ""}
          placeholder="What do you do, and what kind of work are you looking for?"
          error={state.fieldErrors?.bio?.[0]}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="Barangay"
            name="barangay"
            defaultValue={profile.barangay}
            error={state.fieldErrors?.barangay?.[0]}
          >
            {BARANGAYS.map((barangay) => (
              <option key={barangay} value={barangay}>
                {barangay}
              </option>
            ))}
          </Select>
          <Input
            label="Avatar URL"
            name="avatar_url"
            type="url"
            defaultValue={profile.avatar_url ?? ""}
            placeholder="https://..."
            error={state.fieldErrors?.avatar_url?.[0]}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="University or organization"
            name="university"
            defaultValue={profile.university ?? ""}
            placeholder="e.g. MSU-IIT"
            error={state.fieldErrors?.university?.[0]}
          />
          <Input
            label="Course or trade"
            name="course"
            defaultValue={profile.course ?? ""}
            placeholder="e.g. BS Computer Applications"
            error={state.fieldErrors?.course?.[0]}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Year level"
            name="year_level"
            defaultValue={profile.year_level ?? ""}
            placeholder="e.g. 3rd Year"
            error={state.fieldErrors?.year_level?.[0]}
          />
          <Input
            label="Skills"
            name="skills"
            defaultValue={profile.skills.join(", ")}
            placeholder="e.g. Tutoring, Figma, Repairs"
            hint="Separate skills with commas."
            error={state.fieldErrors?.skills?.[0]}
          />
        </div>

        <SubmitButton className="w-full" pendingText="Saving...">
          Save profile
        </SubmitButton>
      </form>
    </Card>
  );
}
