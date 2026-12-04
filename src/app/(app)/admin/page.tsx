import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  AlertTriangle,
  BadgeCheck,
  ClipboardList,
  History,
  ShieldCheck,
} from "lucide-react";
import {
  approveVerification,
  rejectVerification,
  resolveDispute,
  resolveReport,
} from "@/lib/actions/admin";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import {
  ADMIN_AUDIT_ACTION_LABELS,
  DISPUTE_RESOLUTION_LABELS,
  DISPUTE_RESOLUTION_VALUES,
  REPORT_STATUS_LABELS,
  REPORT_STATUS_VALUES,
  REPORT_TARGET_LABELS,
  VERIFICATION_KIND_LABELS,
  type DisputeResolutionValue,
  type ReportStatusValue,
  type ReportTargetValue,
  type VerificationKindValue,
} from "@/lib/constants";
import { formatBudget, relativeTime } from "@/lib/format";
import { getCurrentProfile, type Supabase } from "@/lib/queries";

export const dynamic = "force-dynamic";

const tabs = [
  { key: "verifications", label: "Verifications" },
  { key: "disputes", label: "Disputes" },
  { key: "reports", label: "Reports" },
  { key: "audit", label: "Audit log" },
] as const;

type Tab = (typeof tabs)[number]["key"];

function isTab(value: string | undefined): value is Tab {
  return tabs.some((tab) => tab.key === value);
}

function detailText(details: unknown, key: string) {
  if (!details || typeof details !== "object" || Array.isArray(details)) {
    return null;
  }

  const value = (details as Record<string, unknown>)[key];
  return typeof value === "string" ? value : null;
}

function Metric({
  label,
  value,
  detail,
}: {
  label: string;
  value: number;
  detail: string;
}) {
  return (
    <div className="rounded-2xl border border-brand-lineLight bg-white/5 p-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
        {label}
      </p>
      <p className="mt-1 font-display text-3xl font-extrabold">{value}</p>
      <p className="mt-1 text-xs text-white/50">{detail}</p>
    </div>
  );
}

function EmptyQueue({ children }: { children: string }) {
  return (
    <Card>
      <p className="text-sm text-brand-muted">{children}</p>
    </Card>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{
    tab?: string;
    error?: string;
    success?: string;
  }>;
}) {
  const params = await searchParams;
  const tab: Tab = isTab(params.tab) ? params.tab : "verifications";
  const { supabase, profile, userId } = await getCurrentProfile();

  if (!userId || !profile) {
    redirect("/auth/sign-in?next=/admin");
  }

  if (!profile.is_admin) {
    notFound();
  }

  const [
    { count: verificationCount },
    { count: disputeCount },
    { count: reportCount },
  ] = await Promise.all([
    supabase
      .from("verification_requests")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("disputes")
      .select("*", { count: "exact", head: true })
      .eq("status", "open"),
    supabase
      .from("reports")
      .select("*", { count: "exact", head: true })
      .eq("status", "open"),
  ]);

  const counts: Record<Tab, number | null> = {
    verifications: verificationCount ?? 0,
    disputes: disputeCount ?? 0,
    reports: reportCount ?? 0,
    audit: null,
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-orange">
            Moderation
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight">
            Admin dashboard
          </h1>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-white/60">
            Review verification requests, settle disputes, and act on reported
            content. Every decision is recorded in the audit log.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-2xl border border-brand-lineLight bg-white/5 px-4 py-3 text-sm text-white/70">
          <ShieldCheck className="h-4 w-4 text-brand-orange" />
          Signed in as {profile.display_name}
        </div>
      </header>

      {params.error ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          {params.error}
        </div>
      ) : null}
      {params.success ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
          {params.success}
        </div>
      ) : null}

      <section className="grid gap-3 sm:grid-cols-3">
        <Metric
          label="Pending verifications"
          value={counts.verifications ?? 0}
          detail="Student IDs and business permits"
        />
        <Metric
          label="Open disputes"
          value={counts.disputes ?? 0}
          detail="Agreements waiting for a decision"
        />
        <Metric
          label="Open reports"
          value={counts.reports ?? 0}
          detail="Jobs, profiles, and messages"
        />
      </section>

      <nav
        aria-label="Moderation sections"
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {tabs.map((tabOption) => {
          const count = counts[tabOption.key];
          return (
            <Link
              key={tabOption.key}
              href={`/admin?tab=${tabOption.key}`}
              aria-current={tab === tabOption.key ? "page" : undefined}
              className={
                tab === tabOption.key
                  ? "inline-flex h-9 shrink-0 items-center gap-2 rounded-full bg-brand-orange px-3 text-sm font-semibold text-brand-navy"
                  : "inline-flex h-9 shrink-0 items-center gap-2 rounded-full border border-brand-lineLight px-3 text-sm font-medium text-white/70 hover:text-white"
              }
            >
              {tabOption.label}
              {count !== null && count > 0 ? (
                <span
                  className={
                    tab === tabOption.key
                      ? "rounded-full bg-brand-navy/10 px-1.5 text-[11px]"
                      : "rounded-full bg-white/10 px-1.5 text-[11px]"
                  }
                >
                  {count}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      {tab === "verifications" ? (
        <VerificationsQueue supabase={supabase} />
      ) : null}
      {tab === "disputes" ? <DisputesQueue supabase={supabase} /> : null}
      {tab === "reports" ? <ReportsQueue supabase={supabase} /> : null}
      {tab === "audit" ? <AuditLog supabase={supabase} /> : null}
    </div>
  );
}

async function VerificationsQueue({ supabase }: { supabase: Supabase }) {
  const { data: requests, error } = await supabase
    .from("verification_requests")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: true })
    .limit(25);

  if (error) {
    throw new Error(error.message);
  }

  if (!requests || requests.length === 0) {
    return <EmptyQueue>No verification requests are waiting.</EmptyQueue>;
  }

  const profileIds = [...new Set(requests.map((request) => request.profile_id))];
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id,display_name,handle,role,barangay,verification_status")
    .in("id", profileIds);

  const profileMap = new Map(
    (profiles ?? []).map((profile) => [profile.id, profile]),
  );
  const documentLinks = new Map<string, string>();

  await Promise.all(
    requests.map(async (request) => {
      if (!request.document_url) return;

      if (
        request.document_url.startsWith("https://") ||
        request.document_url.startsWith("http://")
      ) {
        documentLinks.set(request.id, request.document_url);
        return;
      }

      const { data } = await supabase.storage
        .from("verification-docs")
        .createSignedUrl(request.document_url, 60 * 60);
      if (data?.signedUrl) {
        documentLinks.set(request.id, data.signedUrl);
      }
    }),
  );

  return (
    <div className="space-y-4">
      {requests.map((request) => {
        const member = profileMap.get(request.profile_id);
        const documentLink = documentLinks.get(request.id);

        return (
          <Card key={request.id} className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-lg font-bold">
                  {member?.display_name ?? "Member"}
                </p>
                <p className="text-sm text-brand-muted">
                  {member?.handle ? `@${member.handle}` : "No handle"} ·{" "}
                  {member?.barangay ?? "Iligan City"} · submitted{" "}
                  {relativeTime(request.created_at)}
                </p>
              </div>
              <Badge tone="warning">Pending review</Badge>
            </div>

            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-medium text-brand-muted">
                  Document type
                </dt>
                <dd className="mt-0.5 font-semibold">
                  {VERIFICATION_KIND_LABELS[
                    request.kind as VerificationKindValue
                  ] ?? request.kind.replaceAll("_", " ")}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-brand-muted">
                  ID or permit number
                </dt>
                <dd className="mt-0.5 font-semibold">
                  {request.id_number ?? "Not provided"}
                </dd>
              </div>
            </dl>

            {documentLink ? (
              <a
                href={documentLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-brand-navy underline underline-offset-4"
              >
                <ClipboardList className="h-4 w-4" />
                Open submitted document
              </a>
            ) : (
              <p className="text-sm text-brand-muted">
                No document attached. Ask the member to resubmit if the ID
                number is not enough.
              </p>
            )}

            <div className="grid gap-3 border-t border-brand-line pt-4 md:grid-cols-2">
              <form action={approveVerification}>
                <input type="hidden" name="request_id" value={request.id} />
                <Button type="submit" className="w-full">
                  Approve verification
                </Button>
              </form>

              <details className="rounded-xl border border-brand-line bg-brand-mist/60 p-3">
                <summary className="cursor-pointer text-sm font-semibold">
                  Reject with notes
                </summary>
                <form action={rejectVerification} className="mt-3 space-y-3">
                  <input type="hidden" name="request_id" value={request.id} />
                  <Textarea
                    label="What should the member fix?"
                    name="notes"
                    rows={3}
                    required
                    minLength={3}
                    maxLength={1000}
                    placeholder="The document is blurred. Reupload a clear photo of the ID."
                  />
                  <Button type="submit" variant="secondary" className="w-full">
                    Reject request
                  </Button>
                </form>
              </details>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

async function DisputesQueue({ supabase }: { supabase: Supabase }) {
  const { data: disputes, error } = await supabase
    .from("disputes")
    .select("*")
    .eq("status", "open")
    .order("created_at", { ascending: true })
    .limit(25);

  if (error) {
    throw new Error(error.message);
  }

  if (!disputes || disputes.length === 0) {
    return <EmptyQueue>No disputes are open.</EmptyQueue>;
  }

  const agreementIds = [...new Set(disputes.map((dispute) => dispute.agreement_id))];
  const { data: agreements } = await supabase
    .from("agreements")
    .select(
      "id,job_id,requester_id,worker_id,agreed_price,status,payment_status",
    )
    .in("id", agreementIds);

  const agreementMap = new Map(
    (agreements ?? []).map((agreement) => [agreement.id, agreement]),
  );
  const jobIds = [
    ...new Set((agreements ?? []).map((agreement) => agreement.job_id)),
  ];
  const profileIds = [
    ...new Set([
      ...disputes.map((dispute) => dispute.opened_by),
      ...(agreements ?? []).flatMap((agreement) => [
        agreement.requester_id,
        agreement.worker_id,
      ]),
    ]),
  ];

  const [{ data: jobs }, { data: profiles }] = await Promise.all([
    jobIds.length > 0
      ? supabase.from("jobs").select("id,title,barangay").in("id", jobIds)
      : Promise.resolve({ data: [] }),
    supabase
      .from("profiles")
      .select("id,display_name,handle")
      .in("id", profileIds),
  ]);

  const jobMap = new Map((jobs ?? []).map((job) => [job.id, job]));
  const profileMap = new Map(
    (profiles ?? []).map((profile) => [profile.id, profile]),
  );

  return (
    <div className="space-y-4">
      {disputes.map((dispute) => {
        const agreement = agreementMap.get(dispute.agreement_id);
        const job = agreement ? jobMap.get(agreement.job_id) : undefined;
        const openedBy = profileMap.get(dispute.opened_by);
        const requester = agreement
          ? profileMap.get(agreement.requester_id)
          : undefined;
        const worker = agreement
          ? profileMap.get(agreement.worker_id)
          : undefined;

        return (
          <Card key={dispute.id} className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-lg font-bold">
                  {job?.title ?? "Agreement dispute"}
                </p>
                <p className="text-sm text-brand-muted">
                  Opened by {openedBy?.display_name ?? "a participant"} ·{" "}
                  {relativeTime(dispute.created_at)}
                </p>
              </div>
              <Badge tone="warning">Open dispute</Badge>
            </div>

            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-brand-muted">
                  Participants
                </p>
                <p className="mt-0.5 font-semibold">
                  {requester?.display_name ?? "Requester"} and{" "}
                  {worker?.display_name ?? "Worker"}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-brand-muted">
                  Agreed price
                </p>
                <p className="mt-0.5 font-semibold">
                  {agreement
                    ? formatBudget(agreement.agreed_price, "job")
                    : "Unknown"}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-brand-mist p-3">
              <p className="text-xs font-semibold text-brand-navy">Reason</p>
              <p className="mt-1 whitespace-pre-line text-sm leading-6 text-brand-navy/80">
                {dispute.reason}
              </p>
              {dispute.evidence ? (
                <>
                  <p className="mt-3 text-xs font-semibold text-brand-navy">
                    Evidence
                  </p>
                  <p className="mt-1 whitespace-pre-line text-sm leading-6 text-brand-navy/80">
                    {dispute.evidence}
                  </p>
                </>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-3">
              {agreement ? (
                <Link
                  href={`/agreements/${agreement.id}`}
                  className="inline-flex h-10 items-center rounded-xl border border-brand-line px-4 text-sm font-semibold text-brand-navy"
                >
                  Open agreement
                </Link>
              ) : null}
              {job ? (
                <Link
                  href={`/jobs/${job.id}`}
                  className="inline-flex h-10 items-center rounded-xl border border-brand-line px-4 text-sm font-semibold text-brand-navy"
                >
                  Open job
                </Link>
              ) : null}
            </div>

            <form
              action={resolveDispute}
              className="grid gap-3 border-t border-brand-line pt-4 sm:grid-cols-[1fr_auto] sm:items-end"
            >
              <input type="hidden" name="dispute_id" value={dispute.id} />
              <Select
                label="Resolution"
                name="resolution"
                required
                defaultValue=""
              >
                <option value="" disabled>
                  Choose an outcome
                </option>
                {DISPUTE_RESOLUTION_VALUES.map((resolution) => (
                  <option key={resolution} value={resolution}>
                    {DISPUTE_RESOLUTION_LABELS[
                      resolution as DisputeResolutionValue
                    ]}
                  </option>
                ))}
              </Select>
              <Button type="submit" className="h-11">
                Resolve dispute
              </Button>
            </form>
          </Card>
        );
      })}
    </div>
  );
}

async function ReportsQueue({ supabase }: { supabase: Supabase }) {
  const { data: reports, error } = await supabase
    .from("reports")
    .select("*")
    .eq("status", "open")
    .order("created_at", { ascending: true })
    .limit(25);

  if (error) {
    throw new Error(error.message);
  }

  if (!reports || reports.length === 0) {
    return <EmptyQueue>No reports are waiting.</EmptyQueue>;
  }

  const profileIds = [...new Set(reports.map((report) => report.reporter_id))];
  const jobIds = reports
    .filter((report) => report.target_type === "job")
    .map((report) => report.target_id);
  const messageIds = reports
    .filter((report) => report.target_type === "message")
    .map((report) => report.target_id);

  for (const report of reports) {
    if (report.target_type === "profile") {
      profileIds.push(report.target_id);
    }
  }

  const [{ data: profiles }, { data: jobs }, { data: messages }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("id,display_name,handle")
        .in("id", [...new Set(profileIds)]),
      jobIds.length > 0
        ? supabase.from("jobs").select("id,title").in("id", jobIds)
        : Promise.resolve({ data: [] }),
      messageIds.length > 0
        ? supabase
            .from("messages")
            .select("id,body,sender_id,created_at")
            .in("id", messageIds)
        : Promise.resolve({ data: [] }),
    ]);

  const profileMap = new Map(
    (profiles ?? []).map((profile) => [profile.id, profile]),
  );
  const jobMap = new Map((jobs ?? []).map((job) => [job.id, job]));
  const messageMap = new Map(
    (messages ?? []).map((message) => [message.id, message]),
  );

  return (
    <div className="space-y-4">
      {reports.map((report) => {
        const reporter = profileMap.get(report.reporter_id);
        const targetType = report.target_type as ReportTargetValue;
        const targetProfile =
          targetType === "profile"
            ? profileMap.get(report.target_id)
            : undefined;
        const targetJob =
          targetType === "job" ? jobMap.get(report.target_id) : undefined;
        const targetMessage =
          targetType === "message"
            ? messageMap.get(report.target_id)
            : undefined;

        let targetLabel = "Unavailable target";
        let targetHref: string | null = null;

        if (targetJob) {
          targetLabel = targetJob.title;
          targetHref = `/jobs/${targetJob.id}`;
        } else if (targetProfile) {
          targetLabel = targetProfile.display_name;
          targetHref = `/u/${targetProfile.handle}`;
        } else if (targetMessage) {
          const sender = profileMap.get(targetMessage.sender_id);
          targetLabel = `Message from ${sender?.display_name ?? "a member"}: ${targetMessage.body.slice(0, 140)}`;
        }

        return (
          <Card key={report.id} className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-display text-lg font-bold">
                  {REPORT_TARGET_LABELS[targetType] ?? "Content"} report
                </p>
                <p className="text-sm text-brand-muted">
                  Reported by {reporter?.display_name ?? "a member"} ·{" "}
                  {relativeTime(report.created_at)}
                </p>
              </div>
              <Badge tone="warning">Open report</Badge>
            </div>

            <div className="rounded-xl bg-brand-mist p-3">
              <p className="text-xs font-semibold text-brand-navy">Reason</p>
              <p className="mt-1 whitespace-pre-line text-sm leading-6 text-brand-navy/80">
                {report.reason}
              </p>
            </div>

            <div className="text-sm">
              <p className="text-xs font-medium text-brand-muted">Target</p>
              {targetHref ? (
                <Link
                  href={targetHref}
                  className="mt-0.5 inline-block font-semibold text-brand-navy underline underline-offset-4"
                >
                  {targetLabel}
                </Link>
              ) : (
                <p className="mt-0.5 break-words font-semibold text-brand-navy">
                  {targetLabel}
                </p>
              )}
            </div>

            <form
              action={resolveReport}
              className="grid gap-3 border-t border-brand-line pt-4 sm:grid-cols-[1fr_auto] sm:items-end"
            >
              <input type="hidden" name="report_id" value={report.id} />
              <Select label="Outcome" name="status" required defaultValue="">
                <option value="" disabled>
                  Choose an outcome
                </option>
                {REPORT_STATUS_VALUES.filter((status) => status !== "open").map(
                  (status) => (
                    <option key={status} value={status}>
                      {REPORT_STATUS_LABELS[status as ReportStatusValue]}
                    </option>
                  ),
                )}
              </Select>
              <Button type="submit" className="h-11">
                Save outcome
              </Button>
            </form>
          </Card>
        );
      })}
    </div>
  );
}

async function AuditLog({ supabase }: { supabase: Supabase }) {
  const { data: entries, error } = await supabase
    .from("admin_audit_log")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    if (error.message.includes("admin_audit_log")) {
      return (
        <EmptyQueue>
          The audit table is not in this database yet. Apply the latest
          migration, then reload this page.
        </EmptyQueue>
      );
    }
    throw new Error(error.message);
  }

  if (!entries || entries.length === 0) {
    return <EmptyQueue>No moderation actions recorded yet.</EmptyQueue>;
  }

  const actorIds = [
    ...new Set(
      entries
        .map((entry) => entry.actor_id)
        .filter((value): value is string => Boolean(value)),
    ),
  ];
  const { data: profiles } = await supabase
    .from("profiles")
    .select("id,display_name,handle")
    .in("id", actorIds);

  const profileMap = new Map(
    (profiles ?? []).map((profile) => [profile.id, profile]),
  );

  return (
    <div className="space-y-3">
      {entries.map((entry) => {
        const actor = entry.actor_id
          ? profileMap.get(entry.actor_id)
          : undefined;
        const status = detailText(entry.details, "status");
        const resolution = detailText(entry.details, "resolution");

        return (
          <Card
            key={entry.id}
            className="flex flex-wrap items-start justify-between gap-3"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-mist text-brand-orange">
                <History className="h-4 w-4" />
              </div>
              <div>
                <p className="font-semibold">
                  {ADMIN_AUDIT_ACTION_LABELS[entry.action] ??
                    entry.action.replaceAll("_", " ")}
                </p>
                <p className="text-sm text-brand-muted">
                  {actor?.display_name ?? "System"} ·{" "}
                  {entry.target_type.replaceAll("_", " ")} ·{" "}
                  {relativeTime(entry.created_at)}
                </p>
                <p className="mt-1 text-xs text-brand-muted">
                  Target {entry.target_id.slice(0, 8)}
                  {status ? ` · status ${status.replaceAll("_", " ")}` : ""}
                  {resolution
                    ? ` · ${resolution.replaceAll("_", " ")}`
                    : ""}
                </p>
              </div>
            </div>
            <Badge tone="neutral">
              {entry.action.includes("reject") ? (
                <AlertTriangle className="mr-1 h-3 w-3" />
              ) : (
                <BadgeCheck className="mr-1 h-3 w-3" />
              )}
              Recorded
            </Badge>
          </Card>
        );
      })}
    </div>
  );
}
