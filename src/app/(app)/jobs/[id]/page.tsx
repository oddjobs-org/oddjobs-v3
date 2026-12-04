import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock, MapPin, Users } from "lucide-react";
import { startConversation } from "@/lib/actions/messages";
import { ApplyForm } from "@/components/jobs/ApplyForm";
import { SaveJobButton } from "@/components/jobs/SaveJobButton";
import { ReportForm } from "@/components/moderation/ReportForm";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import {
  categoryLabel,
  formatBudget,
  formatDate,
  initials,
  relativeTime,
} from "@/lib/format";
import { getCurrentProfile } from "@/lib/queries";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data: job } = await supabase
    .from("jobs")
    .select("title,description")
    .eq("id", id)
    .maybeSingle();

  if (!job) {
    return { title: "Job not found · OddJobs" };
  }

  return {
    title: `${job.title} · OddJobs`,
    description: job.description.slice(0, 160),
    openGraph: {
      title: `${job.title} · OddJobs`,
      description: job.description.slice(0, 160),
      type: "website",
    },
  };
}

export default async function JobDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ applied?: string }>;
}) {
  const { id } = await params;
  const { applied } = await searchParams;
  const { supabase, userId } = await getCurrentProfile();

  const { data: job } = await supabase
    .from("jobs")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!job) {
    notFound();
  }

  const { data: requester } = await supabase
    .from("profiles")
    .select(
      "display_name,handle,role,verification_status,rating_avg,rating_count,barangay,bio",
    )
    .eq("id", job.requester_id)
    .maybeSingle();

  const isOwner = userId === job.requester_id;

  let saved = false;
  let application: { id: string; status: string } | null = null;

  if (userId && !isOwner) {
    const [{ data: savedRow }, { data: applicationRow }] = await Promise.all([
      supabase
        .from("saved_jobs")
        .select("job_id")
        .eq("profile_id", userId)
        .eq("job_id", job.id)
        .maybeSingle(),
      supabase
        .from("applications")
        .select("id,status")
        .eq("job_id", job.id)
        .eq("applicant_id", userId)
        .maybeSingle(),
    ]);

    saved = Boolean(savedRow);
    application = applicationRow;
  }

  const salaryUnit =
    job.budget_unit === "hour"
      ? "HOUR"
      : job.budget_unit === "day"
        ? "DAY"
        : null;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: job.title,
    description: job.description,
    datePosted: job.created_at,
    ...(job.deadline ? { validThrough: `${job.deadline}T23:59:59+08:00` } : {}),
    employmentType:
      job.job_type === "part_time" ? "PART_TIME" : "CONTRACTOR",
    hiringOrganization: {
      "@type": "Organization",
      name: requester?.display_name ?? "OddJobs",
    },
    jobLocation: {
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        streetAddress: job.barangay,
        addressLocality: "Iligan City",
        addressRegion: "Lanao del Norte",
        addressCountry: "PH",
      },
    },
    ...(job.budget > 0
      ? {
          baseSalary: {
            "@type": "MonetaryAmount",
            currency: "PHP",
            value: {
              "@type": "QuantitativeValue",
              value: job.budget,
              ...(salaryUnit ? { unitText: salaryUnit } : {}),
            },
          },
        }
      : {}),
  };

  return (
    <div className="space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Link
        href="/jobs"
        className="inline-flex items-center gap-2 text-sm text-white/60 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to jobs
      </Link>

      {applied === "1" ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          <p className="font-semibold">Application submitted.</p>
          <p className="mt-1">
            The requester can review your proposal in their job activity.
          </p>
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-5">
          <Card>
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="orange">{categoryLabel(job.category)}</Badge>
              {job.status !== "open" ? (
                <Badge tone="neutral">
                  {job.status.replaceAll("_", " ")}
                </Badge>
              ) : null}
              {job.is_remote ? <Badge tone="success">Remote</Badge> : null}
            </div>

            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight">
              {job.title}
            </h1>
            <p className="mt-2 text-sm text-brand-muted">
              {requester?.display_name ?? "Local requester"} · {job.barangay} ·
              posted {relativeTime(job.created_at)}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-4 border-y border-brand-line py-4 text-sm sm:grid-cols-4">
              <div>
                <p className="text-xs text-brand-muted">Budget</p>
                <p className="mt-0.5 font-display font-extrabold">
                  {formatBudget(job.budget, job.budget_unit)}
                </p>
              </div>
              <div>
                <p className="text-xs text-brand-muted">Schedule</p>
                <p className="mt-0.5 flex items-center gap-1 font-medium">
                  <Clock className="h-3.5 w-3.5 text-brand-muted" />
                  {job.schedule ?? "Flexible"}
                </p>
              </div>
              <div>
                <p className="text-xs text-brand-muted">Deadline</p>
                <p className="mt-0.5 flex items-center gap-1 font-medium">
                  <CalendarDays className="h-3.5 w-3.5 text-brand-muted" />
                  {formatDate(job.deadline)}
                </p>
              </div>
              <div>
                <p className="text-xs text-brand-muted">Applicants</p>
                <p className="mt-0.5 flex items-center gap-1 font-medium">
                  <Users className="h-3.5 w-3.5 text-brand-muted" />
                  {job.applicant_count}
                </p>
              </div>
            </div>

            <h2 className="mt-5 font-display text-lg font-bold">
              About this job
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-7 text-brand-navy/80">
              {job.description}
            </p>

            {job.skills.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {job.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-md bg-brand-mist px-2 py-1 text-xs font-medium text-brand-navy"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : null}

            {job.location_text ? (
              <p className="mt-4 flex items-center gap-1.5 text-sm text-brand-muted">
                <MapPin className="h-4 w-4" />
                {job.location_text}
              </p>
            ) : null}
          </Card>

          <Card>
            <h2 className="font-display text-lg font-bold">Requester</h2>
            <div className="mt-3 flex items-start gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand-orange text-sm font-bold text-brand-navy">
                {initials(requester?.display_name ?? "OddJobs")}
              </div>
              <div>
                {requester?.handle ? (
                  <Link
                    href={`/u/${requester.handle}`}
                    className="font-semibold underline-offset-4 hover:underline"
                  >
                    {requester.display_name}
                  </Link>
                ) : (
                  <p className="font-semibold">
                    {requester?.display_name ?? "Local requester"}
                  </p>
                )}
                <p className="text-sm text-brand-muted">
                  {requester?.role.replaceAll("_", " ") ?? "Requester"} ·{" "}
                  {requester?.barangay ?? job.barangay}
                </p>
                {requester ? (
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <Badge
                      tone={
                        requester.verification_status === "verified"
                          ? "success"
                          : requester.verification_status === "pending"
                            ? "warning"
                            : "neutral"
                      }
                    >
                      {requester.verification_status}
                    </Badge>
                    <span className="text-xs text-brand-muted">
                      {Number(requester.rating_avg).toFixed(1)} / 5 ·{" "}
                      {requester.rating_count} reviews
                    </span>
                  </div>
                ) : null}
                {requester?.bio ? (
                  <p className="mt-2 text-sm leading-6 text-brand-navy/70">
                    {requester.bio}
                  </p>
                ) : null}
              </div>
            </div>
          </Card>

          <div className="rounded-2xl border border-brand-lineLight bg-white/5 p-5 text-sm leading-6 text-white/60">
            Keep communication and agreements in OddJobs. Payments are arranged
            directly between you and the other person; OddJobs does not hold or
            move money.
          </div>
        </div>

        <aside className="space-y-4">
          {applied === "1" ? (
            <Card>
              <p className="font-display text-lg font-bold">
                Your proposal is in.
              </p>
              <p className="mt-2 text-sm leading-6 text-brand-muted">
                The requester will review it against the other applications.
                You can keep browsing while you wait.
              </p>
              <Link
                href="/jobs"
                className="mt-4 inline-flex h-10 items-center rounded-xl bg-brand-navy px-4 text-sm font-semibold text-white"
              >
                Browse more jobs
              </Link>
            </Card>
          ) : application ? (
            <Card>
              <p className="font-display text-lg font-bold">
                You already applied.
              </p>
              <p className="mt-2 text-sm text-brand-muted">
                Status:{" "}
                <span className="font-semibold text-brand-navy">
                  {application.status}
                </span>
              </p>
              <Link
                href="/jobs"
                className="mt-4 inline-flex h-10 items-center rounded-xl border border-brand-line px-4 text-sm font-semibold text-brand-navy"
              >
                Browse more jobs
              </Link>
            </Card>
          ) : isOwner ? (
            <Card>
              <p className="font-display text-lg font-bold">
                This is your job.
              </p>
              <p className="mt-2 text-sm leading-6 text-brand-muted">
                Applications and messages are reviewed from your profile
                activity.
              </p>
              <Link
                href="/profile"
                className="mt-4 inline-flex h-10 items-center rounded-xl bg-brand-navy px-4 text-sm font-semibold text-white"
              >
                Open profile
              </Link>
            </Card>
          ) : !userId ? (
            <Card>
              <p className="font-display text-lg font-bold">
                Sign in to apply.
              </p>
              <p className="mt-2 text-sm leading-6 text-brand-muted">
                Create an account or use a demo account to send a proposal.
              </p>
              <Link
                href={`/auth/sign-in?next=/jobs/${job.id}`}
                className="mt-4 inline-flex h-10 items-center rounded-xl bg-brand-orange px-4 text-sm font-semibold text-brand-navy"
              >
                Sign in
              </Link>
            </Card>
          ) : (
            <ApplyForm jobId={job.id} defaultPrice={job.budget} />
          )}

          {userId && !isOwner ? (
            <>
              <form action={startConversation}>
                <input type="hidden" name="job_id" value={job.id} />
                <input
                  type="hidden"
                  name="other_profile_id"
                  value={job.requester_id}
                />
                <Button type="submit" variant="secondary" className="w-full">
                  Message requester
                </Button>
              </form>
              <SaveJobButton
                jobId={job.id}
                userId={userId}
                initialSaved={saved}
              />
              <ReportForm
                targetType="job"
                targetId={job.id}
                label="Report this job"
              />
            </>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
