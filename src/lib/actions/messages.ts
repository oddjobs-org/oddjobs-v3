"use server";

import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/queries";

export async function startConversation(formData: FormData) {
  const { supabase, userId } = await getCurrentProfile();
  const jobId = String(formData.get("job_id") ?? "");
  const otherProfileId = String(formData.get("other_profile_id") ?? "");

  if (!userId) {
    redirect("/auth/sign-in?next=/messages");
  }

  if (!otherProfileId) {
    redirect("/messages");
  }

  // The generated RPC type marks p_job_id as non-null even though the SQL
  // function accepts null for a direct message.
  const { data, error } = await supabase.rpc("create_conversation", {
    p_job_id: (jobId || null) as unknown as string,
    p_other_profile_id: otherProfileId,
  });

  if (error || !data) {
    redirect("/messages?error=1");
  }

  redirect(`/messages/${data}`);
}
