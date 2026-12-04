"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/queries";
import { profileSchema, verificationSchema } from "@/lib/validation";
import type { FormState } from "./state";

const VERIFICATION_DOC_MAX_BYTES = 10 * 1024 * 1024;
const VERIFICATION_DOC_EXTENSIONS: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

export async function updateProfile(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const { supabase, userId } = await getCurrentProfile();

  if (!userId) {
    redirect("/auth/sign-in?next=/profile");
  }

  const parsed = profileSchema.safeParse({
    display_name: formData.get("display_name"),
    bio: formData.get("bio"),
    barangay: formData.get("barangay"),
    university: formData.get("university"),
    course: formData.get("course"),
    year_level: formData.get("year_level"),
    skills: formData.get("skills"),
    avatar_url: formData.get("avatar_url"),
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: parsed.data.display_name,
      bio: parsed.data.bio,
      barangay: parsed.data.barangay,
      university: parsed.data.university,
      course: parsed.data.course,
      year_level: parsed.data.year_level,
      skills: parsed.data.skills,
      avatar_url: parsed.data.avatar_url,
    })
    .eq("id", userId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/profile");
  return { success: true, message: "Profile updated." };
}

export async function requestVerification(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const { supabase, userId } = await getCurrentProfile();

  if (!userId) {
    redirect("/auth/sign-in?next=/profile");
  }

  const parsed = verificationSchema.safeParse({
    kind: formData.get("kind"),
    id_number: formData.get("id_number"),
    document_url: formData.get("document_url"),
  });

  if (!parsed.success) {
    return {
      error: "Please fix the highlighted fields.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const { data: pending } = await supabase
    .from("verification_requests")
    .select("id")
    .eq("profile_id", userId)
    .eq("status", "pending")
    .maybeSingle();

  if (pending) {
    return {
      error: "You already have a verification request waiting for review.",
    };
  }

  const file = formData.get("document");
  let documentUrl = parsed.data.document_url;
  let uploadedPath: string | null = null;

  if (file instanceof File && file.size > 0) {
    const extension = VERIFICATION_DOC_EXTENSIONS[file.type];

    if (!extension) {
      return { error: "Upload a PNG, JPEG, WebP, or PDF file." };
    }

    if (file.size > VERIFICATION_DOC_MAX_BYTES) {
      return { error: "Keep the document under 10 MB." };
    }

    uploadedPath = `${userId}/${crypto.randomUUID()}.${extension}`;
    const bytes = new Uint8Array(await file.arrayBuffer());
    const { error: uploadError } = await supabase.storage
      .from("verification-docs")
      .upload(uploadedPath, bytes, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return { error: uploadError.message };
    }

    documentUrl = uploadedPath;
  }

  if (!documentUrl) {
    return { error: "Upload a document or add a link for the reviewer." };
  }

  const { error } = await supabase.from("verification_requests").insert({
    profile_id: userId,
    kind: parsed.data.kind,
    id_number: parsed.data.id_number,
    document_url: documentUrl,
  });

  if (error) {
    if (uploadedPath) {
      await supabase.storage.from("verification-docs").remove([uploadedPath]);
    }
    return { error: error.message };
  }

  revalidatePath("/profile");
  revalidatePath("/admin");
  return { success: true, message: "Verification request submitted." };
}
