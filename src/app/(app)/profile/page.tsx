import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BadgeCheck,
  ClipboardList,
  ShieldCheck,
  Star,
} from "lucide-react";
import { acceptApplication } from "@/lib/actions/agreements";
import { signOut } from "@/lib/actions/auth";
import { Avatar } from "@/components/profile/Avatar";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { VerificationForm } from "@/components/profile/VerificationForm";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import {
  ROLE_LABELS,
  VERIFICATION_KIND_LABELS,
  type RoleValue,
  type VerificationKindValue,
} from "@/lib/constants";
import { formatBudget, relativeTime } from "@/lib/format";
import { getCurrentProfile, type Supabase } from "@/lib/queries";
import type { Database } from "@/types/database";

export const dynamic = "force-dynamic";

type Agreement = Database["public"]["Tables"]["agreements"]["Row"];
type Application = Database["public"]["Tables"]["applications"]["Row"];
type Job = Database["public"]["Tables"]["jobs"]["Row"];
type Person = {
  id: string;
  display_name: string;
  handle: string;
};

const tabs = [
  { key: "overview", label: "Overview" },
  { key: "reviews", label: "Reviews" },
  { key: "jobs", label: "Jobs" },
  { key: "agreements", label: "Agreements" },
] as const;

type TabKey = (typeof tabs)[number]["key"];

function isTab(value: string): value is TabKey {
  return tabs.some((tab) => tab.key === value);
}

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

function statusTone(status: string) {
  if (status === "completed" || status === "accepted" || status === "approved") {
    return "success" as const;
  }
  if (status === "disputed" || status === "rejected" || status === "cancelled") {
    return "warning" as const;
  }
  return "neutral" as const;
}

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; error?: string }>;
}) {
  const params = await searchParams;
  const tab: TabKey =
    params.tab && isTab(params.tab) ? params.tab : "overview";
  const { supabase, profile, userId, email } = await getCurrentProfile();

  if (!userId || !profile) {
    redirect("/auth/sign-in?next=/profile");
  }

  let verification: {
    kind: string;
    status: string;
    created_at: string;
    reviewed_at: string | null;
    notes: string | null;
  } | null = null;

  if (tab === "overview") {
    const { data } = await supabase
      .from("verification_requests")
      .select("kind,status,created_at,reviewed_at,notes")
      .eq("profile_id", userId)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    verification = data;
  }

  const roleLabel = ROLE_LABELS[profile.role as RoleValue] ?? profile.role;
  const verificationKind =
    VERIFICATION_KIND_LABELS[
      profile.verification_kind as VerificationKindValue
    ] ?? profile.verification_kind;
  const verificationLabel =
    profile.verification_status === "verified"
      ? "Verified"
      : profile.verification_status === "pending"
        ? "Pending review"
        : profile.verification_status === "rejected"
          ? "Not approved"
          : "Not verified";

  return (
    <div className="space-y-6">
      <Card className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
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
                {verificationLabel}
              </Badge>
              <span className="text-xs text-brand-muted">
                {Number(profile.rating_avg).toFixed(1)} / 5 ·{" "}
                {profile.rating_count} reviews
              </span>
            </div>
            {email ? (
              <p className="mt-1 text-xs text-brand-muted">
                Signed in as {email}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {profile.is_admin ? (
            <Link
              href="/admin"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-brand-line px-4 text-sm font-semibold text-brand-navy"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin dashboard
            </Link>
          ) : null}
          <Link
            href={`/u/${profile.handle}`}
            className="inline-flex h-10 items-center rounded-xl border border-brand-line px-4 text-sm font-semibold text-brand-navy"
          >
            View public profile
          </Link>
          <form action={signOut}>
            <Button type="submit" variant="secondary">
              Sign out
            </Button>
          </form>
        </div>
      </Card>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border border-brand-lineLight bg-white/5 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
            Completed jobs
          </p>
          <p className="mt-1 font-display text-3xl font-extrabold">
            {profile.completed_jobs}
          </p>
        </div>
        <div className="rounded-2xl border border-brand-lineLight bg-white/5 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
            Rating
          </p>
          <p className="mt-1 flex items-center gap-2 font-display text-3xl font-extrabold">
            {Number(profile.rating_avg).toFixed(1)}
            <Star className="h-5 w-5 text-brand-orange" />
          </p>
        </div>
        <div className="rounded-2xl border border-brand-lineLight bg-white/5 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
            Reviews
          </p>
          <p className="mt-1 font-display text-3xl font-extrabold">
            {profile.rating_count}
          </p>
        </div>
      </section>

      {params.error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {params.error}
        </div>
      ) : null}

      <nav
        aria-label="Profile sections"
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {tabs.map((tabOption) => (
          <Link
            key={tabOption.key}
            href={`/profile?tab=${tabOption.key}`}
            aria-current={tab === tabOption.key ? "page" : undefined}
            className={
              tab === tabOption.key
                ? "inline-flex h-9 shrink-0 items-center rounded-full bg-brand-orange px-3 text-sm font-semibold text-brand-navy"
                : "inline-flex h-9 shrink-0 items-center rounded-full border border-brand-lineLight px-3 text-sm font-medium text-white/70 hover:text-white"
            }
          >
            {tabOption.label}
          </Link>
        ))}
      </nav>

      {tab === "overview" ? (
        <>
          <ProfileForm profile={profile} />

          <Card className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-mist text-brand-orange">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold">Verification</h2>
                <p className="mt-1 text-sm text-brand-muted">
                  {profile.verification_status === "verified"
                    ? `Your ${verificationKind.toLowerCase()} is verified. The badge is visible on your proposals and profile.`
                    : profile.verification_status === "pending"
                      ? "Your latest request is waiting for a moderator."
                      : "Add a student ID or business permit request to earn a badge."}
                </p>
                {verification ? (
                  <p className="mt-2 text-xs text-brand-muted">
                    Latest request: {verification.kind.replaceAll("_", " ")} ·{" "}
                    {verification.status} ·{" "}
                    {relativeTime(verification.created_at)}
                  </p>
                ) : null}
                {verification?.notes ? (
                  <p className="mt-1 text-xs text-red-700">
                    Reviewer notes: {verification.notes}
                  </p>
                ) : null}
              </div>
            </div>

            {profile.verification_status === "unverified" ||
            profile.verification_status === "rejected" ? (
              <VerificationForm />
            ) : profile.verification_status === "verified" ? (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-900">
                <BadgeCheck className="h-4 w-4" />
                Verification active
              </div>
            ) : (
              <div className="flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm font-medium text-amber-950">
                <ClipboardList className="h-4 w-4" />
                Waiting for moderator review
              </div>
            )}
          </Card>

          <p className="text-sm text-white/50">
            Looking for work?{" "}
            <Link
              href="/jobs"
              className="font-semibold text-brand-orange underline-offset-4 hover:underline"
            >
              Browse open jobs
            </Link>
            .
          </p>
        </>
      ) : null}

      {tab === "reviews" ? (
        <ReviewsTab supabase={supabase} userId={userId} />
      ) : null}
      {tab === "jobs" ? <JobsTab supabase={supabase} userId={userId} /> : null}
      {tab === "agreements" ? (
        <AgreementsTab supabase={supabase} userId={userId} />
      ) : null}
    </div>
  );
}

async function ReviewsTab({
  supabase,
  userId,
}: {
  supabase: Supabase;
  userId: string;
}) {
  const [{ data: received }, { data: given }] = await Promise.all([
    supabase
      .from("reviews")
      .select("id,rating,comment,created_at,reviewer_id")
      .eq("reviewee_id", userId)
      .order("created_at", { ascending: false }),
    supabase
      .from("reviews")
      .select("id,rating,comment,created_at,reviewee_id")
      .eq("reviewer_id", userId)
      .order("created_at", { ascending: false }),
  ]);

  const personIds = [
    ...new Set([
      ...(received ?? []).map((review) => review.reviewer_id),
      ...(given ?? []).map((review) => review.reviewee_id),
    ]),
  ];

  let people: Person[] = [];
  if (personIds.length > 0) {
    const { data } = await supabase
      .from("profiles")
      .select("id,display_name,handle")
      .in("id", personIds);
    people = data ?? [];
  }

  const peopleMap = new Map(people.map((person) => [person.id, person]));

  const receivedRows = (received ?? []).map((review) => ({
    id: review.id,
    rating: review.rating,
    comment: review.comment,
    created_at: review.created_at,
    personId: review.reviewer_id,
  }));
  const givenRows = (given ?? []).map((review) => ({
    id: review.id,
    rating: review.rating,
    comment: review.comment,
    created_at: review.created_at,
    personId: review.reviewee_id,
  }));

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <ReviewList
        title="Reviews received"
        rows={receivedRows}
        people={peopleMap}
        empty="No reviews yet. Complete an agreement to collect one."
      />
      <ReviewList
        title="Reviews given"
        rows={givenRows}
        people={peopleMap}
        empty="You have not reviewed anyone yet."
      />
    </div>
  );
}

function ReviewList({
  title,
  rows,
  people,
  empty,
}: {
  title: string;
  rows: Array<{
    id: string;
    rating: number;
    comment: string | null;
    created_at: string;
    personId: string;
  }>;
  people: Map<string, Person>;
  empty: string;
}) {
  return (
    <Card>
      <h2 className="font-display text-lg font-bold">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-2 text-sm text-brand-muted">{empty}</p>
      ) : (
        <div className="mt-3 space-y-3">
          {rows.map((row) => {
            const person = people.get(row.personId);
            return (
              <div key={row.id} className="rounded-xl bg-brand-mist p-3">
                <div className="flex items-center justify-between gap-2">
                  {person ? (
                    <Link
                      href={`/u/${person.handle}`}
                      className="text-sm font-semibold underline-offset-4 hover:underline"
                    >
                      {person.display_name}
                    </Link>
                  ) : (
                    <span className="text-sm font-semibold">Member</span>
                  )}
                  <Stars rating={row.rating} />
                </div>
                {row.comment ? (
                  <p className="mt-1 text-sm leading-6 text-brand-navy/80">
                    {row.comment}
                  </p>
                ) : null}
                <p className="mt-1 text-[11px] text-brand-muted">
                  {relativeTime(row.created_at)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

async function JobsTab({
  supabase,
  userId,
}: {
  supabase: Supabase;
  userId: string;
}) {
  const { data: postedJobs } = await supabase
    .from("jobs")
    .select("*")
    .eq("requester_id", userId)
    .order("created_at", { ascending: false });

  const postedRows = postedJobs ?? [];
  const postedIds = postedRows.map((job) => job.id);

  let applications: Application[] = [];
  if (postedIds.length > 0) {
    const { data } = await supabase
      .from("applications")
      .select("*")
      .in("job_id", postedIds)
      .order("created_at", { ascending: false });
    applications = data ?? [];
  }

  const applicantIds = [
    ...new Set(applications.map((application) => application.applicant_id)),
  ];
  let applicants: Person[] = [];
  if (applicantIds.length > 0) {
    const { data } = await supabase
      .from("profiles")
      .select("id,display_name,handle")
      .in("id", applicantIds);
    applicants = data ?? [];
  }
  const applicantMap = new Map(
    applicants.map((person) => [person.id, person]),
  );

  let postedAgreements: Agreement[] = [];
  if (postedIds.length > 0) {
    const { data } = await supabase
      .from("agreements")
      .select("*")
      .in("job_id", postedIds);
    postedAgreements = data ?? [];
  }
  const agreementByJob = new Map(
    postedAgreements.map((agreement) => [agreement.job_id, agreement]),
  );

  const { data: myApplications } = await supabase
    .from("applications")
    .select("*")
    .eq("applicant_id", userId)
    .order("created_at", { ascending: false });

  const myApplicationRows = myApplications ?? [];
  const appliedJobIds = [
    ...new Set(myApplicationRows.map((application) => application.job_id)),
  ];

  let appliedJobs: Job[] = [];
  if (appliedJobIds.length > 0) {
    const { data } = await supabase
      .from("jobs")
      .select("*")
      .in("id", appliedJobIds);
    appliedJobs = data ?? [];
  }
  const appliedJobMap = new Map(appliedJobs.map((job) => [job.id, job]));

  let workerAgreements: Agreement[] = [];
  if (appliedJobIds.length > 0) {
    const { data } = await supabase
      .from("agreements")
      .select("*")
      .eq("worker_id", userId)
      .in("job_id", appliedJobIds);
    workerAgreements = data ?? [];
  }
  const workerAgreementByJob = new Map(
    workerAgreements.map((agreement) => [agreement.job_id, agreement]),
  );

  const applicationsByJob = new Map<string, Application[]>();
  for (const application of applications) {
    const list = applicationsByJob.get(application.job_id) ?? [];
    list.push(application);
    applicationsByJob.set(application.job_id, list);
  }

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold">Jobs you posted</h2>
        {postedRows.length === 0 ? (
          <Card>
            <p className="text-sm text-brand-muted">
              You have not posted a job yet.
            </p>
            <Link
              href="/post"
              className="mt-3 inline-flex h-10 items-center rounded-xl bg-brand-orange px-4 text-sm font-semibold text-brand-navy"
            >
              Post a job
            </Link>
          </Card>
        ) : (
          postedRows.map((job) => {
            const jobApplications = applicationsByJob.get(job.id) ?? [];
            const agreement = agreementByJob.get(job.id);
            return (
              <Card key={job.id} className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone={statusTone(job.status)}>{job.status}</Badge>
                      <span className="text-xs text-brand-muted">
                        {relativeTime(job.created_at)}
                      </span>
                    </div>
                    <Link
                      href={`/jobs/${job.id}`}
                      className="mt-2 block font-display text-lg font-bold underline-offset-4 hover:underline"
                    >
                      {job.title}
                    </Link>
                    <p className="mt-1 text-sm text-brand-muted">
                      {job.barangay} ·{" "}
                      {formatBudget(job.budget, job.budget_unit)} ·{" "}
                      {jobApplications.length} applicant
                      {jobApplications.length === 1 ? "" : "s"}
                    </p>
                  </div>
                  {agreement ? (
                    <Link
                      href={`/agreements/${agreement.id}`}
                      className="inline-flex h-9 items-center rounded-xl border border-brand-line px-3 text-xs font-semibold text-brand-navy"
                    >
                      Open agreement
                    </Link>
                  ) : null}
                </div>

                {jobApplications.length === 0 ? (
                  <p className="rounded-xl bg-brand-mist px-3 py-2 text-sm text-brand-muted">
                    No applications yet.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {jobApplications.map((application) => {
                      const applicant = applicantMap.get(
                        application.applicant_id,
                      );
                      return (
                        <div
                          key={application.id}
                          className="rounded-xl border border-brand-line p-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div>
                              {applicant ? (
                                <Link
                                  href={`/u/${applicant.handle}`}
                                  className="text-sm font-semibold underline-offset-4 hover:underline"
                                >
                                  {applicant.display_name}
                                </Link>
                              ) : (
                                <span className="text-sm font-semibold">
                                  Applicant
                                </span>
                              )}
                              <p className="mt-1 text-xs text-brand-muted">
                                Proposed ₱
                                {application.proposed_price.toLocaleString()} ·{" "}
                                {application.estimated_time ?? "Flexible"}
                              </p>
                            </div>
                            <Badge tone={statusTone(application.status)}>
                              {application.status}
                            </Badge>
                          </div>
                          <p className="mt-2 text-sm leading-6 text-brand-navy/80">
                            {application.proposal}
                          </p>
                          {application.status === "pending" &&
                          job.status === "open" ? (
                            <form action={acceptApplication} className="mt-3">
                              <input
                                type="hidden"
                                name="application_id"
                                value={application.id}
                              />
                              <button
                                type="submit"
                                className="inline-flex h-9 items-center rounded-xl bg-brand-orange px-3 text-xs font-semibold text-brand-navy"
                              >
                                Accept and create agreement
                              </button>
                            </form>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                )}
              </Card>
            );
          })
        )}
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold">Jobs you applied to</h2>
        {myApplicationRows.length === 0 ? (
          <Card>
            <p className="text-sm text-brand-muted">
              You have not applied to a job yet.
            </p>
            <Link
              href="/jobs"
              className="mt-3 inline-flex h-10 items-center rounded-xl bg-brand-orange px-4 text-sm font-semibold text-brand-navy"
            >
              Browse jobs
            </Link>
          </Card>
        ) : (
          <div className="space-y-2">
            {myApplicationRows.map((application) => {
              const job = appliedJobMap.get(application.job_id);
              const agreement = workerAgreementByJob.get(application.job_id);
              return (
                <Card
                  key={application.id}
                  className="flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    {job ? (
                      <Link
                        href={`/jobs/${job.id}`}
                        className="font-display font-bold underline-offset-4 hover:underline"
                      >
                        {job.title}
                      </Link>
                    ) : (
                      <span className="font-display font-bold">Job</span>
                    )}
                    <p className="mt-1 text-xs text-brand-muted">
                      Applied {relativeTime(application.created_at)} · ₱
                      {application.proposed_price.toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={statusTone(application.status)}>
                      {application.status}
                    </Badge>
                    {agreement ? (
                      <Link
                        href={`/agreements/${agreement.id}`}
                        className="inline-flex h-9 items-center rounded-xl border border-brand-line px-3 text-xs font-semibold text-brand-navy"
                      >
                        View agreement
                      </Link>
                    ) : null}
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

async function AgreementsTab({
  supabase,
  userId,
}: {
  supabase: Supabase;
  userId: string;
}) {
  const [{ data: asRequester }, { data: asWorker }] = await Promise.all([
    supabase
      .from("agreements")
      .select("*")
      .eq("requester_id", userId)
      .order("created_at", { ascending: false }),
    supabase
      .from("agreements")
      .select("*")
      .eq("worker_id", userId)
      .order("created_at", { ascending: false }),
  ]);

  const agreements = [...(asRequester ?? []), ...(asWorker ?? [])].sort(
    (a, b) => b.created_at.localeCompare(a.created_at),
  );

  if (agreements.length === 0) {
    return (
      <Card>
        <p className="text-sm text-brand-muted">
          No agreements yet. Accept an application or get hired to start one.
        </p>
        <Link
          href="/jobs"
          className="mt-3 inline-flex h-10 items-center rounded-xl bg-brand-orange px-4 text-sm font-semibold text-brand-navy"
        >
          Browse jobs
        </Link>
      </Card>
    );
  }

  const jobIds = [...new Set(agreements.map((agreement) => agreement.job_id))];
  const personIds = [
    ...new Set(
      agreements.flatMap((agreement) => [
        agreement.requester_id,
        agreement.worker_id,
      ]),
    ),
  ];

  const [{ data: jobs }, { data: people }] = await Promise.all([
    supabase.from("jobs").select("id,title").in("id", jobIds),
    supabase
      .from("profiles")
      .select("id,display_name,handle")
      .in("id", personIds),
  ]);

  const jobMap = new Map((jobs ?? []).map((job) => [job.id, job.title]));
  const personMap = new Map(
    (people ?? []).map((person) => [person.id, person]),
  );

  return (
    <div className="space-y-3">
      {agreements.map((agreement) => {
        const isRequester = agreement.requester_id === userId;
        const otherId = isRequester
          ? agreement.worker_id
          : agreement.requester_id;
        const other = personMap.get(otherId);

        return (
          <Link
            key={agreement.id}
            href={`/agreements/${agreement.id}`}
            className="block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy"
          >
            <Card className="flex flex-wrap items-center justify-between gap-3 transition-colors hover:border-brand-orange/60">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={statusTone(agreement.status)}>
                    {agreement.status}
                  </Badge>
                  <span className="text-xs text-brand-muted">
                    {isRequester ? "You hired" : "You worked"}{" "}
                    {other?.display_name ?? "a member"}
                  </span>
                </div>
                <p className="mt-2 font-display font-bold">
                  {jobMap.get(agreement.job_id) ?? "Job agreement"}
                </p>
                <p className="mt-1 text-xs text-brand-muted">
                  {formatBudget(agreement.agreed_price, "job")} ·{" "}
                  {agreement.payment_status.replaceAll("_", " ")}
                </p>
              </div>
              <span className="text-xs text-brand-muted">
                {relativeTime(agreement.created_at)}
              </span>
            </Card>
          </Link>
        );
      })}
    </div>
  );
}
