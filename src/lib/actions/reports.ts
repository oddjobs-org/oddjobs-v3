"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentProfile, type Supabase } from "@/lib/queries";
import { reportSchema } from "@/lib/validation";
import type { FormState } from "./state";

async function targetExists(
  supabase: Supabase,
  targetType: "job" | "profile" | "message",
  targetId: string,
) {
  if (targetType === "job") {
    const { data } = await supabase
      .from("jobs")
      .select("id")
      .eq("id", targetId)
      .maybeSingle();
    return Boolean(data);
  }

  if (targetType === "profile") {
    const { data } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", targetId)
      .maybeSingle();
    return Boolean(data);
  }

  const { data } = await supabase
    .from("messages")
    .select("id")
    .eq("id", targetId)
    .maybeSingle();
  return Boolean(data);
}

export async function submitReport(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const { supabase, userId } = await getCurrentProfile();

  if (!userId) {
    redirect("/auth/sign-in");
  }

  const parsed = reportSchema.safeParse({
    target_type: formData.get("target_type"),
    target_id: formData.get("target_id"),
    reason: formData.get("reason"),
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const exists = await targetExists(
    supabase,
    parsed.data.target_type,
    parsed.data.target_id,
  );

  if (!exists) {
    return { error: "That item is no longer available to report." };
  }

  const { error } = await supabase.from("reports").insert({
    reporter_id: userId,
    target_type: parsed.data.target_type,
    target_id: parsed.data.target_id,
    reason: parsed.data.reason,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return {
    success: true,
    message: "Report sent. A moderator will review it.",
  };
}
