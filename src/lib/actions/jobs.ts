"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/queries";
import { applySchema, postJobSchema } from "@/lib/validation";
import type { FormState } from "./state";

export async function createJob(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const { supabase, userId } = await getCurrentProfile();

  if (!userId) {
    redirect("/auth/sign-in?next=/post");
  }

  const parsed = postJobSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    category: formData.get("category"),
    job_type: formData.get("job_type"),
    budget: formData.get("budget"),
    budget_unit: formData.get("budget_unit"),
    barangay: formData.get("barangay"),
    location_text: formData.get("location_text"),
    schedule: formData.get("schedule"),
    deadline: formData.get("deadline"),
    skills: formData.get("skills"),
    image_url: formData.get("image_url"),
    is_remote: formData.get("is_remote") === "on",
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const { data, error } = await supabase
    .from("jobs")
    .insert({
      requester_id: userId,
      title: parsed.data.title,
      description: parsed.data.description,
      category: parsed.data.category,
      job_type: parsed.data.job_type,
      budget: parsed.data.budget,
      budget_unit: parsed.data.budget_unit,
      barangay: parsed.data.barangay,
      location_text: parsed.data.location_text,
      is_remote: parsed.data.is_remote,
      schedule: parsed.data.schedule,
      deadline: parsed.data.deadline,
      skills: parsed.data.skills,
      image_url: parsed.data.image_url,
    })
    .select("id")
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/discover");
  revalidatePath("/jobs");
  redirect(`/jobs/${data.id}`);
}

export async function applyToJob(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const jobId = String(formData.get("job_id") ?? "");
  const { supabase, userId } = await getCurrentProfile();

  if (!jobId) {
    return { error: "Missing job." };
  }

  if (!userId) {
    redirect(`/auth/sign-in?next=/jobs/${jobId}`);
  }

  const parsed = applySchema.safeParse({
    proposal: formData.get("proposal"),
    proposed_price: formData.get("proposed_price"),
    estimated_time: formData.get("estimated_time"),
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const { error } = await supabase.from("applications").insert({
    job_id: jobId,
    applicant_id: userId,
    proposal: parsed.data.proposal,
    proposed_price: parsed.data.proposed_price,
    estimated_time: parsed.data.estimated_time,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "You already applied to this job." };
    }
    return { error: error.message };
  }

  revalidatePath(`/jobs/${jobId}`);
  redirect(`/jobs/${jobId}?applied=1`);
}
