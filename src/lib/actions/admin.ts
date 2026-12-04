"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/queries";
import {
  rejectVerificationSchema,
  resolveDisputeSchema,
  resolveReportSchema,
} from "@/lib/validation";

const uuidSchema = z.uuid();

function adminRedirect(
  tab: "verifications" | "disputes" | "reports" | "audit",
  key: "error" | "success",
  message: string,
): never {
  const search = new URLSearchParams({ tab, [key]: message });
  redirect(`/admin?${search.toString()}`);
}

async function requireAdmin() {
  const { supabase, profile, userId } = await getCurrentProfile();

  if (!userId || !profile) {
    redirect("/auth/sign-in?next=/admin");
  }

  if (!profile.is_admin) {
    notFound();
  }

  return supabase;
}

export async function approveVerification(formData: FormData) {
  const requestId = uuidSchema.safeParse(formData.get("request_id"));

  if (!requestId.success) {
    adminRedirect("verifications", "error", "Missing verification request.");
  }

  const supabase = await requireAdmin();
  const { error } = await supabase.rpc("approve_verification", {
    p_request_id: requestId.data,
  });

  if (error) {
    adminRedirect("verifications", "error", error.message);
  }

  revalidatePath("/admin");
  revalidatePath("/profile");
  adminRedirect("verifications", "success", "Verification approved.");
}

export async function rejectVerification(formData: FormData) {
  const parsed = rejectVerificationSchema.safeParse({
    request_id: formData.get("request_id"),
    notes: formData.get("notes"),
  });

  if (!parsed.success) {
    adminRedirect(
      "verifications",
      "error",
      parsed.error.issues[0]?.message ?? "Add reviewer notes.",
    );
  }

  const supabase = await requireAdmin();
  const { error } = await supabase.rpc("reject_verification", {
    p_request_id: parsed.data.request_id,
    p_notes: parsed.data.notes,
  });

  if (error) {
    adminRedirect("verifications", "error", error.message);
  }

  revalidatePath("/admin");
  revalidatePath("/profile");
  adminRedirect("verifications", "success", "Verification rejected.");
}

export async function resolveDispute(formData: FormData) {
  const parsed = resolveDisputeSchema.safeParse({
    dispute_id: formData.get("dispute_id"),
    resolution: formData.get("resolution"),
  });

  if (!parsed.success) {
    adminRedirect("disputes", "error", "Choose a dispute resolution.");
  }

  const supabase = await requireAdmin();
  const { error } = await supabase.rpc("resolve_dispute", {
    p_dispute_id: parsed.data.dispute_id,
    p_resolution: parsed.data.resolution,
  });

  if (error) {
    adminRedirect("disputes", "error", error.message);
  }

  revalidatePath("/admin");
  revalidatePath("/profile");
  adminRedirect("disputes", "success", "Dispute resolved.");
}

export async function resolveReport(formData: FormData) {
  const parsed = resolveReportSchema.safeParse({
    report_id: formData.get("report_id"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    adminRedirect("reports", "error", "Choose a report outcome.");
  }

  const supabase = await requireAdmin();
  const { error } = await supabase.rpc("resolve_report", {
    p_report_id: parsed.data.report_id,
    p_status: parsed.data.status,
  });

  if (error) {
    adminRedirect("reports", "error", error.message);
  }

  revalidatePath("/admin");
  adminRedirect("reports", "success", "Report updated.");
}
