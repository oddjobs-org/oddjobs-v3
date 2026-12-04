import Link from "next/link";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";
import { startConversation } from "@/lib/actions/messages";
import { Avatar } from "@/components/profile/Avatar";
import { JobCard } from "@/components/jobs/JobCard";
import { ReportForm } from "@/components/moderation/ReportForm";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ROLE_LABELS, type RoleValue } from "@/lib/constants";
import { relativeTime } from "@/lib/format";
import { getCurrentProfile, type JobRow } from "@/lib/queries";

export const dynamic = "force-dynamic";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className="h-4 w-4 text-brand-orange"
          fill={value <= rating ? "currentColor" : "none"}
        />
      ))}
    </span>
  );
}

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const { supabase, userId } = await getCurrentProfile();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("handle", handle)
    .maybeSingle();

  if (!profile) {
    notFound();
  }

  const isSelf = userId === profile.id;

  const [{ data: reviews }, { data: jobs }] = await Promise.all([
    supabase
      .from("reviews")
      .select("id,reviewer_id,rating,comment,created_at")
      .eq("reviewee_id", profile.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("jobs")
      .select("*")
      .eq("requester_id", profile.id)
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(6),
  ]);

  const reviewerIds = [...new Set((reviews ?? []).map((review) => review.reviewer_id))];
  let reviewers: Array<{ id: string; display_name: string; handle: string }> = [];
  if (reviewerIds.length > 0) {
    const { data } = await supabase
      .from("profiles")
      .select("id,display_name,handle")
      .in("id", reviewerIds);
    reviewers = data ?? [];
  }
  const reviewerMap = new Map(
    reviewers.map((reviewer) => [reviewer.id, reviewer]),
  );

  const roleLabel = ROLE_LABELS[profile.role as RoleValue] ?? profile.role;
  const openJobs = (jobs ?? []) as JobRow[];

  return (
    <div className="space-y-6">
      <Card className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-4">
          <Avatar
            src={profile.avatar_url}
            name={profile.display_name}
            className="h-16 w-16 shrink-0 ring-2 ring-brand-orange/30"
          />
          <div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight">
              {profile.display_name}
            </h1>
            <p className="text-sm text-brand-muted">
              @{profile.handle} · {roleLabel} · {profile.barangay}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <Badge
                tone={
                  profile.verification_status === "verified"
                    ? "success"
                    : profile.verification_status === "pending"
                      ? "warning"
                      : "neutral"
                }
              >
                {profile.verification_status}
              </Badge>
              <span className="text-xs text-brand-muted">
                {Number(profile.rating_avg).toFixed(1)} / 5 ·{" "}
                {profile.rating_count} reviews · {profile.completed_jobs}{" "}
                completed jobs
              </span>
            </div>
            {profile.bio ? (
              <p className="mt-3 max-w-2xl text-sm leading-6 text-brand-navy/80">
                {profile.bio}
              </p>
            ) : null}
            {profile.skills.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md bg-brand-mist px-2 py-1 text-xs font-medium text-brand-navy"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          {isSelf ? (
            <Link
              href="/profile"
              className="inline-flex h-10 items-center rounded-xl border border-brand-line px-4 text-sm font-semibold text-brand-navy"
            >
              Edit your profile
            </Link>
          ) : userId ? (
            <form action={startConversation}>
              <input
                type="hidden"
                name="other_profile_id"
                value={profile.id}
              />
              <Button type="submit" variant="secondary">
                Message
              </Button>
            </form>
          ) : (
            <Link
              href={`/auth/sign-in?next=/u/${profile.handle}`}
              className="inline-flex h-10 items-center rounded-xl bg-brand-orange px-4 text-sm font-semibold text-brand-navy"
            >
              Sign in to message
            </Link>
          )}
        </div>
      </Card>

      {!isSelf && userId ? (
        <ReportForm
          targetType="profile"
          targetId={profile.id}
          label="Report this member"
        />
      ) : null}

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold">Reviews</h2>
        {(reviews ?? []).length === 0 ? (
          <Card>
            <p className="text-sm text-brand-muted">
              No reviews yet. Complete a job with this member to leave one.
            </p>
          </Card>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {(reviews ?? []).map((review) => {
              const reviewer = reviewerMap.get(review.reviewer_id);
              return (
                <Card key={review.id}>
                  <div className="flex items-center justify-between gap-2">
                    {reviewer ? (
                      <Link
                        href={`/u/${reviewer.handle}`}
                        className="font-semibold underline-offset-4 hover:underline"
                      >
                        {reviewer.display_name}
                      </Link>
                    ) : (
                      <span className="font-semibold">Member</span>
                    )}
                    <Stars rating={review.rating} />
                  </div>
                  {review.comment ? (
                    <p className="mt-2 text-sm leading-6 text-brand-navy/80">
                      {review.comment}
                    </p>
                  ) : null}
                  <p className="mt-2 text-[11px] text-brand-muted">
                    {relativeTime(review.created_at)}
                  </p>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-bold">Open jobs</h2>
        {openJobs.length === 0 ? (
          <Card>
            <p className="text-sm text-brand-muted">
              No open jobs from this member right now.
            </p>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {openJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                requesterName={profile.display_name}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
