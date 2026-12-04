import Link from "next/link";
import { redirect } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { initials, relativeTime } from "@/lib/format";
import { getCurrentProfile } from "@/lib/queries";

export const dynamic = "force-dynamic";

type MessageSummary = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  read_at: string | null;
  created_at: string;
};

type ProfileSummary = {
  id: string;
  display_name: string;
  handle: string;
};

type JobSummary = {
  id: string;
  title: string;
};

export default async function MessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const { supabase, userId } = await getCurrentProfile();

  if (!userId) {
    redirect("/auth/sign-in?next=/messages");
  }

  const { data: memberships } = await supabase
    .from("conversation_participants")
    .select("conversation_id")
    .eq("profile_id", userId);

  const conversationIds = (memberships ?? []).map(
    (membership) => membership.conversation_id,
  );

  if (conversationIds.length === 0) {
    return (
      <div className="space-y-6">
        <header>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">
            Messages
          </h1>
          <p className="mt-1 text-sm text-white/60">
            Keep job conversations in one place.
          </p>
        </header>

        <div className="rounded-2xl border border-brand-lineLight bg-white/5 p-10 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-orange/15 text-brand-orange">
            <MessageCircle className="h-6 w-6" />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold">
            No conversations yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/60">
            Message a requester from a job or a profile. Once a job is accepted,
            the conversation stays attached to the agreement.
          </p>
          <Link
            href="/jobs"
            className="mt-5 inline-flex h-10 items-center rounded-xl bg-brand-orange px-4 text-sm font-semibold text-brand-navy"
          >
            Browse jobs
          </Link>
        </div>
      </div>
    );
  }

  const { data: conversations } = await supabase
    .from("conversations")
    .select("*")
    .in("id", conversationIds)
    .order("last_message_at", { ascending: false });

  const conversationRows = conversations ?? [];

  const { data: participantRows } = await supabase
    .from("conversation_participants")
    .select("conversation_id,profile_id")
    .in("conversation_id", conversationIds);

  const jobIds = [
    ...new Set(
      conversationRows
        .map((conversation) => conversation.job_id)
        .filter((id): id is string => Boolean(id)),
    ),
  ];
  const otherIds = [
    ...new Set(
      (participantRows ?? [])
        .filter((participant) => participant.profile_id !== userId)
        .map((participant) => participant.profile_id),
    ),
  ];

  let jobs: JobSummary[] = [];
  if (jobIds.length > 0) {
    const { data } = await supabase
      .from("jobs")
      .select("id,title")
      .in("id", jobIds);
    jobs = data ?? [];
  }

  let profiles: ProfileSummary[] = [];
  if (otherIds.length > 0) {
    const { data } = await supabase
      .from("profiles")
      .select("id,display_name,handle")
      .in("id", otherIds);
    profiles = data ?? [];
  }

  const { data: messageRows } = await supabase
    .from("messages")
    .select("id,conversation_id,sender_id,body,read_at,created_at")
    .in("conversation_id", conversationIds)
    .order("created_at", { ascending: false })
    .limit(100);

  const jobMap = new Map(jobs.map((job) => [job.id, job.title]));
  const profileMap = new Map(
    profiles.map((profile) => [profile.id, profile]),
  );

  const otherByConversation = new Map<string, ProfileSummary>();
  for (const participant of participantRows ?? []) {
    if (participant.profile_id === userId) continue;
    const profile = profileMap.get(participant.profile_id);
    if (profile) {
      otherByConversation.set(participant.conversation_id, profile);
    }
  }

  const lastMessage = new Map<string, MessageSummary>();
  const unread = new Map<string, number>();

  for (const message of (messageRows ?? []) as MessageSummary[]) {
    if (!lastMessage.has(message.conversation_id)) {
      lastMessage.set(message.conversation_id, message);
    }
    if (message.sender_id !== userId && !message.read_at) {
      unread.set(
        message.conversation_id,
        (unread.get(message.conversation_id) ?? 0) + 1,
      );
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">
          Messages
        </h1>
        <p className="mt-1 text-sm text-white/60">
          Keep job conversations in one place.
        </p>
      </header>

      {params.error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          Could not start the conversation. Try again from the job or profile.
        </div>
      ) : null}

      <div className="space-y-3">
        {conversationRows.map((conversation) => {
          const other = otherByConversation.get(conversation.id);
          const last = lastMessage.get(conversation.id);
          const unreadCount = unread.get(conversation.id) ?? 0;

          return (
            <Link
              key={conversation.id}
              href={`/messages/${conversation.id}`}
              className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy"
            >
              <Card className="flex items-start gap-4 transition-colors hover:border-brand-orange/60">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-orange text-sm font-bold text-brand-navy">
                  {initials(other?.display_name ?? "OddJobs")}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="truncate font-display font-bold">
                      {other?.display_name ?? "OddJobs member"}
                    </p>
                    {unreadCount > 0 ? (
                      <Badge tone="orange">
                        {unreadCount > 9 ? "9+" : unreadCount}
                      </Badge>
                    ) : null}
                  </div>
                  <p className="text-xs text-brand-muted">
                    {conversation.job_id
                      ? jobMap.get(conversation.job_id) ?? "Job conversation"
                      : "Direct message"}
                  </p>
                  <p className="mt-1 truncate text-sm text-brand-navy/70">
                    {last?.body ?? "No messages yet."}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-brand-muted">
                  {last
                    ? relativeTime(last.created_at)
                    : relativeTime(conversation.last_message_at)}
                </span>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
