"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/queries";
import { httpUrl } from "@/lib/validation";

function errorRedirect(path: string, message: string) {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

export async function acceptApplication(formData: FormData) {
  const applicationId = String(formData.get("application_id") ?? "");
  const { supabase, userId } = await getCurrentProfile();

  if (!userId) {
    redirect("/auth/sign-in?next=/profile?tab=jobs");
  }

  if (!applicationId) {
    errorRedirect("/profile?tab=jobs", "Missing application.");
  }

  const { data, error } = await supabase.rpc("accept_application", {
    p_application_id: applicationId,
  });

  if (error || !data) {
    errorRedirect(
      "/profile?tab=jobs",
      error?.message ?? "Could not accept the application.",
    );
  }

  revalidatePath("/profile");
  revalidatePath("/messages");
  redirect(`/agreements/${data}`);
}

export async function submitWork(formData: FormData) {
  const agreementId = String(formData.get("agreement_id") ?? "");
  const submissionUrl = String(formData.get("submission_url") ?? "").trim();
  const submissionNotes = String(formData.get("submission_notes") ?? "").trim();
  const { supabase, userId } = await getCurrentProfile();

  if (!userId) {
    redirect(`/auth/sign-in?next=/agreements/${agreementId}`);
  }

  if (!agreementId || !submissionUrl) {
    errorRedirect(
      `/agreements/${agreementId}`,
      "Add a link to the completed work.",
    );
  }

  if (!httpUrl.safeParse(submissionUrl).success) {
    errorRedirect(
      `/agreements/${agreementId}`,
      "Use an http(s) link to the completed work.",
    );
  }

  if (submissionNotes.length > 2000) {
    errorRedirect(
      `/agreements/${agreementId}`,
      "Keep the submission note under 2000 characters.",
    );
  }

  const { error } = await supabase.rpc("submit_work", {
    p_agreement_id: agreementId,
    p_url: submissionUrl,
    p_notes: submissionNotes,
  });

  if (error) {
    errorRedirect(`/agreements/${agreementId}`, error.message);
  }

  revalidatePath(`/agreements/${agreementId}`);
  revalidatePath("/profile");
  redirect(`/agreements/${agreementId}?submitted=1`);
}

export async function approveWork(formData: FormData) {
  const agreementId = String(formData.get("agreement_id") ?? "");
  const { supabase, userId } = await getCurrentProfile();

  if (!userId) {
    redirect(`/auth/sign-in?next=/agreements/${agreementId}`);
  }

  const { error } = await supabase.rpc("approve_work", {
    p_agreement_id: agreementId,
  });

  if (error) {
    errorRedirect(`/agreements/${agreementId}`, error.message);
  }

  revalidatePath(`/agreements/${agreementId}`);
  revalidatePath("/profile");
  redirect(`/agreements/${agreementId}?approved=1`);
}

export async function openDispute(formData: FormData) {
  const agreementId = String(formData.get("agreement_id") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();
  const evidence = String(formData.get("evidence") ?? "").trim();
  const { supabase, userId } = await getCurrentProfile();

  if (!userId) {
    redirect(`/auth/sign-in?next=/agreements/${agreementId}`);
  }

  if (reason.length < 10) {
    errorRedirect(
      `/agreements/${agreementId}`,
      "Describe the issue in at least 10 characters.",
    );
  }

  const { error } = await supabase.rpc("open_dispute", {
    p_agreement_id: agreementId,
    p_reason: reason,
    p_evidence: evidence,
  });

  if (error) {
    errorRedirect(`/agreements/${agreementId}`, error.message);
  }

  revalidatePath(`/agreements/${agreementId}`);
  revalidatePath("/profile");
  redirect(`/agreements/${agreementId}?disputed=1`);
}

export async function submitReview(formData: FormData) {
  const agreementId = String(formData.get("agreement_id") ?? "");
  const rating = Number(formData.get("rating"));
  const comment = String(formData.get("comment") ?? "").trim();
  const { supabase, userId } = await getCurrentProfile();

  if (!userId) {
    redirect(`/auth/sign-in?next=/agreements/${agreementId}`);
  }

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errorRedirect(`/agreements/${agreementId}`, "Choose a rating from 1 to 5.");
  }

  // The generated RPC type marks p_comment as non-null even though the SQL
  // column is nullable.
  const { error } = await supabase.rpc("submit_review", {
    p_agreement_id: agreementId,
    p_rating: rating,
    p_comment: (comment || null) as unknown as string,
  });

  if (error) {
    errorRedirect(`/agreements/${agreementId}`, error.message);
  }

  revalidatePath(`/agreements/${agreementId}`);
  revalidatePath("/profile");
  redirect(`/agreements/${agreementId}?reviewed=1`);
}
