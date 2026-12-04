import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { MessageThread } from "@/components/messages/MessageThread";
import { Card } from "@/components/ui/Card";
import { getCurrentProfile } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function MessageThreadPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, userId } = await getCurrentProfile();

  if (!userId) {
    redirect(`/auth/sign-in?next=/messages/${id}`);
  }

  const { data: conversation } = await supabase
    .from("conversations")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!conversation) {
    notFound();
  }

  const { data: participants } = await supabase
    .from("conversation_participants")
    .select("profile_id")
    .eq("conversation_id", id);

  const participantIds = (participants ?? []).map(
    (participant) => participant.profile_id,
  );

  if (!participantIds.includes(userId)) {
    notFound();
  }

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id,display_name,handle")
    .in("id", participantIds);

  const names = Object.fromEntries(
    (profiles ?? []).map((profile) => [profile.id, profile.display_name]),
  );
  const other = (profiles ?? []).find((profile) => profile.id !== userId);

  let job: { id: string; title: string } | null = null;
  if (conversation.job_id) {
    const { data } = await supabase
      .from("jobs")
      .select("id,title")
      .eq("id", conversation.job_id)
      .maybeSingle();
    job = data;
  }

  const { data: messages } = await supabase
    .from("messages")
    .select("*")
    .eq("conversation_id", id)
    .order("created_at", { ascending: true });

  return (
    <div className="space-y-5">
      <Link
        href="/messages"
        className="inline-flex items-center gap-2 text-sm text-white/60 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        All messages
      </Link>

      <header>
        <h1 className="font-display text-2xl font-extrabold tracking-tight">
          {other?.display_name ?? "Conversation"}
        </h1>
        {job ? (
          <p className="mt-1 text-sm text-white/60">
            About{" "}
            <Link
              href={`/jobs/${job.id}`}
              className="text-brand-orange underline-offset-4 hover:underline"
            >
              {job.title}
            </Link>
          </p>
        ) : (
          <p className="mt-1 text-sm text-white/60">Direct message</p>
        )}
      </header>

      <Card className="overflow-hidden p-0">
        <MessageThread
          conversationId={id}
          currentUserId={userId}
          initialMessages={messages ?? []}
          names={names}
        />
      </Card>
    </div>
  );
}
