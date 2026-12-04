"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from "@/lib/constants";
import { signInSchema, signUpSchema } from "@/lib/validation";
import type { AuthState } from "./state";

function safeNext(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "/discover";
  if (!value.startsWith("/") || value.startsWith("//")) return "/discover";
  return value;
}

export async function signIn(
  _previous: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const demoKey = formData.get("demo");
  const demo =
    typeof demoKey === "string"
      ? DEMO_ACCOUNTS.find((account) => account.key === demoKey)
      : undefined;

  const parsed = signInSchema.safeParse({
    email: demo?.email ?? formData.get("email"),
    password: demo ? DEMO_PASSWORD : formData.get("password"),
    next: typeof formData.get("next") === "string"
      ? formData.get("next")
      : undefined,
  });

  if (!parsed.success) {
    return {
      error:
        parsed.error.issues[0]?.message ?? "Check your email and password.",
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return { error: error.message };
  }

  redirect(safeNext(parsed.data.next ?? null));
}

export async function signUp(
  _previous: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const parsed = signUpSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    role: formData.get("role"),
    barangay: formData.get("barangay"),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Check the form and try again.",
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        display_name: parsed.data.name,
        role: parsed.data.role,
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  if (data.session && data.user) {
    await supabase
      .from("profiles")
      .update({ barangay: parsed.data.barangay })
      .eq("id", data.user.id);

    redirect("/discover");
  }

  return {
    message:
      "Check your email to confirm your account, then sign in with your new password.",
  };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
