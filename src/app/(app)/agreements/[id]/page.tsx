import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Circle,
  Star,
} from "lucide-react";
import {
  approveWork,
  openDispute,
  submitReview,
  submitWork,
} from "@/lib/actions/agreements";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import {
  formatBudget,
  formatDate,
  initials,
  relativeTime,
} from "@/lib/format";
import { getCurrentProfile } from "@/lib/queries";

export const dynamic = "force-dynamic";

const paymentMethodLabels: Record<string, string> = {
  gcash: "GCash (arranged directly)",
  cash: "Cash (arranged directly)",
  bank_transfer: "Bank transfer (arranged directly)",
  simulated: "Simulated payment tracking",
};

const paymentStatusLabels: Record<string, string> = {
  pending: "Pending",
  funded_simulated: "Funded (simulated)",
  released_simulated: "Released (simulated)",
  refunded_simulated: "Refunded (simulated)",
  disputed: "Disputed",
};

function starRow(rating: number) {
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

export default async function AgreementPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    submitted?: string;
    approved?: string;
    disputed?: string;
    reviewed?: string;
    error?: string;
  }>;
}) {
  const { id } = await params;
  const banners = await searchParams;
  const { supabase, userId } = await getCurrentProfile();

  if (!userId) {
    redirect(`/auth/sign-in?next=/agreements/${id}`);
  }

  const { data: agreement } = await supabase
    .from("agreements")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!agreement) {
    notFound();
  }

  const isRequester = userId === agreement.requester_id;
  const isWorker = userId === agreement.worker_id;
  const isParticipant = isRequester || isWorker;

  if (!isParticipant) {
    notFound();
  }

  const [{ data: job }, { data: profiles }, { data: reviews }, { data: dispute }] =
    await Promise.all([
      supabase
        .from("jobs")
        .select("id,title,category,barangay,deadline")
        .eq("id", agreement.job_id)
        .maybeSingle(),
      supabase
        .from("profiles")
        .select(
          "id,display_name,handle,role,barangay,verification_status,rating_avg,rating_count",
        )
        .in("id", [agreement.requester_id, agreement.worker_id]),
      supabase
        .from("reviews")
        .select("id,reviewer_id,reviewee_id,rating,comment,created_at")
        .eq("agreement_id", agreement.id)
        .order("created_at", { ascending: true }),
      supabase
        .from("disputes")
        .select("*")
        .eq("agreement_id", agreement.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

  const profileMap = new Map(
    (profiles ?? []).map((profile) => [profile.id, profile]),
  );
  const requester = profileMap.get(agreement.requester_id);
  const worker = profileMap.get(agreement.worker_id);
  const myReview = (reviews ?? []).find(
    (review) => review.reviewer_id === userId,
  );
  const status = agreement.status;
  const statusOrder: Record<string, number> = {
    active: 0,
    submitted: 1,
    completed: 2,
  };
  const currentStep = statusOrder[status] ?? -1;

  return (
    <div className="space-y-6">
      <Link
        href="/profile?tab=agreements"
        className="inline-flex items-center gap-2 text-sm text-white/60 transition-colors hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to agreements
      </Link>

      {banners.submitted ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          Work submitted. The requester can review it now.
        </div>
      ) : null}
      {banners.approved ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          Work approved. Payment is marked complete as a simulation.
        </div>
      ) : null}
      {banners.disputed ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          Dispute opened. A moderator will review the evidence.
        </div>
      ) : null}
      {banners.reviewed ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          Review submitted. Thank you for closing the loop.
        </div>
      ) : null}
      {banners.error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          {banners.error}
        </div>
      ) : null}

      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="orange">{agreement.status.replaceAll("_", " ")}</Badge>
            <Badge tone="neutral">
              {paymentStatusLabels[agreement.payment_status] ??
                agreement.payment_status.replaceAll("_", " ")}
            </Badge>
          </div>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight">
            {job?.title ?? "Job agreement"}
          </h1>
          <p className="mt-1 text-sm text-white/60">
            {requester?.display_name ?? "Requester"} and{" "}
            {worker?.display_name ?? "Worker"} ·{" "}
            {formatBudget(agreement.agreed_price, "job")}
          </p>
        </div>
        {job ? (
          <Link
            href={`/jobs/${job.id}`}
            className="inline-flex h-10 items-center rounded-xl border border-brand-lineLight px-4 text-sm font-semibold text-white"
          >
            View job
          </Link>
        ) : null}
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-5">
          <Card>
            <h2 className="font-display text-lg font-bold">Terms</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-brand-muted">
                  Agreed price
                </dt>
                <dd className="mt-0.5 font-display text-lg font-extrabold">
                  {formatBudget(agreement.agreed_price, "job")}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-brand-muted">
                  Deadline
                </dt>
                <dd className="mt-0.5 font-semibold">
                  {formatDate(agreement.deadline)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-brand-muted">
                  Payment method
                </dt>
                <dd className="mt-0.5 font-semibold">
                  {paymentMethodLabels[agreement.payment_method] ??
                    agreement.payment_method.replaceAll("_", " ")}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-brand-muted">
                  Revision terms
                </dt>
                <dd className="mt-0.5 text-sm leading-6 text-brand-navy/80">
                  {agreement.revision_terms}
                </dd>
              </div>
            </dl>

            <h3 className="mt-5 font-display text-sm font-bold">
              Deliverables
            </h3>
            {agreement.deliverables.length === 0 ? (
              <p className="mt-1 text-sm text-brand-muted">
                No deliverables listed. Use the messages thread to confirm the
                scope.
              </p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {agreement.deliverables.map((deliverable) => (
                  <li
                    key={deliverable}
                    className="flex items-start gap-2 text-sm leading-6 text-brand-navy/80"
                  >
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-brand-orange" />
                    {deliverable}
                  </li>
                ))}
              </ul>
            )}

            {agreement.submission_url ? (
              <div className="mt-5 rounded-xl bg-brand-mist p-3">
                <p className="text-xs font-semibold text-brand-navy">
                  Submitted work
                </p>
                <a
                  href={agreement.submission_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block break-all text-sm text-brand-navy underline underline-offset-4"
                >
                  {agreement.submission_url}
                </a>
                {agreement.submission_notes ? (
                  <p className="mt-1 text-sm text-brand-muted">
                    {agreement.submission_notes}
                  </p>
                ) : null}
              </div>
            ) : null}
          </Card>

          <Card>
            <h2 className="font-display text-lg font-bold">People</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {[requester, worker].map((person, index) =>
                person ? (
                  <div key={person.id} className="flex items-start gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-orange text-xs font-bold text-brand-navy">
                      {initials(person.display_name)}
                    </div>
                    <div>
                      <Link
                        href={`/u/${person.handle}`}
                        className="font-semibold underline-offset-4 hover:underline"
                      >
                        {person.display_name}
                      </Link>
                      <p className="text-xs text-brand-muted">
                        {index === 0 ? "Requester" : "Worker"} ·{" "}
                        {person.barangay}
                      </p>
                      <p className="mt-1 text-xs text-brand-muted">
                        {Number(person.rating_avg).toFixed(1)} / 5 ·{" "}
                        {person.rating_count} reviews
                      </p>
                    </div>
                  </div>
                ) : null,
              )}
            </div>
          </Card>

          <div className="rounded-2xl border border-brand-lineLight bg-white/5 p-5 text-sm leading-6 text-white/60">
            Payment tracking is a demo. OddJobs does not hold or move money.
            Agree on the payment method directly and keep the record here for
            clarity.
          </div>
        </div>

        <aside className="space-y-5">
          <Card>
            <h2 className="font-display text-lg font-bold">Progress</h2>
            <ol className="mt-4 space-y-3">
              {[
                { key: "active", label: "Agreement active" },
                { key: "submitted", label: "Work submitted" },
                { key: "completed", label: "Completed" },
              ].map((step, index) => {
                const done = currentStep >= index && status !== "disputed";
                return (
                  <li key={step.key} className="flex items-center gap-3">
                    {done ? (
                      <CheckCircle2 className="h-5 w-5 text-brand-orange" />
                    ) : (
                      <Circle className="h-5 w-5 text-brand-muted/50" />
                    )}
                    <span
                      className={
                        done
                          ? "text-sm font-semibold text-brand-navy"
                          : "text-sm text-brand-muted"
                      }
                    >
                      {step.label}
                    </span>
                  </li>
                );
              })}
            </ol>

            {status === "disputed" ? (
              <div className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-950">
                <p className="flex items-center gap-2 font-semibold">
                  <AlertTriangle className="h-4 w-4" />
                  Disputed
                </p>
                <p className="mt-1 text-xs leading-5">
                  {dispute?.reason ?? "The agreement is under review."}
                </p>
              </div>
            ) : null}
            {status === "cancelled" ? (
              <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">
                This agreement was cancelled.
              </div>
            ) : null}
          </Card>

          {isWorker && status === "active" ? (
            <Card>
              <h2 className="font-display text-lg font-bold">Submit work</h2>
              <p className="mt-1 text-sm text-brand-muted">
                Add a link to the finished work and a short note for the
                requester.
              </p>
              <form action={submitWork} className="mt-4 space-y-3">
                <input type="hidden" name="agreement_id" value={agreement.id} />
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium text-brand-navy">
                    Work URL
                  </span>
                  <input
                    name="submission_url"
                    type="url"
                    required
                    placeholder="https://..."
                    className="h-11 w-full rounded-xl border border-brand-line bg-white px-3 text-sm text-brand-navy focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/30"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium text-brand-navy">
                    Notes
                  </span>
                  <textarea
                    name="submission_notes"
                    rows={3}
                    placeholder="What should the requester check?"
                    className="w-full rounded-xl border border-brand-line bg-white px-3 py-2 text-sm text-brand-navy focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/30"
                  />
                </label>
                <button
                  type="submit"
                  className="h-11 w-full rounded-xl bg-brand-orange text-sm font-semibold text-brand-navy"
                >
                  Submit work
                </button>
              </form>
            </Card>
          ) : null}

          {isRequester && status === "submitted" ? (
            <Card>
              <h2 className="font-display text-lg font-bold">Review work</h2>
              <p className="mt-1 text-sm text-brand-muted">
                Check the submitted link and notes before approving.
              </p>
              <form action={approveWork} className="mt-4">
                <input type="hidden" name="agreement_id" value={agreement.id} />
                <button
                  type="submit"
                  className="h-11 w-full rounded-xl bg-brand-orange text-sm font-semibold text-brand-navy"
                >
                  Approve and mark payment complete
                </button>
              </form>
            </Card>
          ) : null}

          {status === "completed" ? (
            <Card>
              <h2 className="font-display text-lg font-bold">Reviews</h2>
              {(reviews ?? []).length === 0 ? (
                <p className="mt-2 text-sm text-brand-muted">
                  No reviews yet.
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {(reviews ?? []).map((review) => {
                    const reviewer = profileMap.get(review.reviewer_id);
                    return (
                      <div
                        key={review.id}
                        className="rounded-xl bg-brand-mist p-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold">
                            {reviewer?.display_name ?? "Member"}
                          </p>
                          {starRow(review.rating)}
                        </div>
                        {review.comment ? (
                          <p className="mt-1 text-sm leading-6 text-brand-navy/80">
                            {review.comment}
                          </p>
                        ) : null}
                        <p className="mt-1 text-[11px] text-brand-muted">
                          {relativeTime(review.created_at)}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {!myReview ? (
                <form action={submitReview} className="mt-4 space-y-3">
                  <input type="hidden" name="agreement_id" value={agreement.id} />
                  <label className="block space-y-1.5">
                    <span className="text-sm font-medium text-brand-navy">
                      Your rating
                    </span>
                    <select
                      name="rating"
                      defaultValue="5"
                      className="h-11 w-full rounded-xl border border-brand-line bg-white px-3 text-sm text-brand-navy focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/30"
                    >
                      {[5, 4, 3, 2, 1].map((value) => (
                        <option key={value} value={value}>
                          {value} star{value === 1 ? "" : "s"}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block space-y-1.5">
                    <span className="text-sm font-medium text-brand-navy">
                      Comment
                    </span>
                    <textarea
                      name="comment"
                      rows={3}
                      placeholder="How was the work and the handoff?"
                      className="w-full rounded-xl border border-brand-line bg-white px-3 py-2 text-sm text-brand-navy focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/30"
                    />
                  </label>
                  <button
                    type="submit"
                    className="h-11 w-full rounded-xl bg-brand-orange text-sm font-semibold text-brand-navy"
                  >
                    Submit review
                  </button>
                </form>
              ) : (
                <p className="mt-3 text-sm text-brand-muted">
                  You already reviewed this agreement.
                </p>
              )}
            </Card>
          ) : null}

          {["active", "submitted", "completed"].includes(status) ? (
            <details className="rounded-2xl border border-brand-lineLight bg-white/5 p-4">
              <summary className="cursor-pointer text-sm font-semibold text-white/80">
                Open a dispute
              </summary>
              <form action={openDispute} className="mt-3 space-y-3">
                <input type="hidden" name="agreement_id" value={agreement.id} />
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium text-white/70">
                    What went wrong?
                  </span>
                  <textarea
                    name="reason"
                    rows={3}
                    required
                    placeholder="Describe the issue with the deliverables, timeline, or specifications."
                    className="w-full rounded-xl border border-brand-lineLight bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/30"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-sm font-medium text-white/70">
                    Evidence
                  </span>
                  <textarea
                    name="evidence"
                    rows={2}
                    placeholder="Links, dates, or notes that help a moderator."
                    className="w-full rounded-xl border border-brand-lineLight bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/40 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/30"
                  />
                </label>
                <button
                  type="submit"
                  className="h-10 w-full rounded-xl border border-white/20 bg-white/10 text-sm font-semibold text-white"
                >
                  Submit dispute
                </button>
              </form>
            </details>
          ) : null}
        </aside>
      </div>
    </div>
  );
}
