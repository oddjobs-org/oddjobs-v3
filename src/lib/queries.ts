import { cache } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";
import { createClient } from "@/lib/supabase/server";

export type JobRow = Database["public"]["Tables"]["jobs"]["Row"];
export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
export type Supabase = SupabaseClient<Database>;

export const getCurrentProfile = cache(async () => {
  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub ?? null;
  const email = claimsData?.claims?.email ?? null;

  if (!userId) {
    return { supabase, profile: null, userId: null, email: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  return { supabase, profile, userId, email };
});

export async function getUnreadMessageCount(
  supabase: Supabase,
  userId: string,
) {
  const { data: memberships } = await supabase
    .from("conversation_participants")
    .select("conversation_id")
    .eq("profile_id", userId);

  const conversationIds = (memberships ?? []).map(
    (membership) => membership.conversation_id,
  );

  if (conversationIds.length === 0) return 0;

  const { count } = await supabase
    .from("messages")
    .select("*", { count: "exact", head: true })
    .in("conversation_id", conversationIds)
    .neq("sender_id", userId)
    .is("read_at", null);

  return count ?? 0;
}

export async function getAgreementActionCount(
  supabase: Supabase,
  userId: string,
) {
  const [{ count: workerCount }, { count: requesterCount }] = await Promise.all([
    supabase
      .from("agreements")
      .select("*", { count: "exact", head: true })
      .eq("worker_id", userId)
      .eq("status", "active"),
    supabase
      .from("agreements")
      .select("*", { count: "exact", head: true })
      .eq("requester_id", userId)
      .eq("status", "submitted"),
  ]);

  return (workerCount ?? 0) + (requesterCount ?? 0);
}

export async function getRequesterNames(
  supabase: Supabase,
  jobs: JobRow[],
) {
  const ids = [...new Set(jobs.map((job) => job.requester_id))];

  if (ids.length === 0) {
    return new Map<string, string>();
  }

  const { data } = await supabase
    .from("profiles")
    .select("id,display_name")
    .in("id", ids);

  return new Map(
    (data ?? []).map((profile) => [profile.id, profile.display_name]),
  );
}
