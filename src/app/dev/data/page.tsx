import { notFound } from "next/navigation";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export default async function DataDashboardPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const supabase = await createClient();

  const [
    jobsResult,
    profilesResult,
    reviewsCount,
    jobsCount,
    profilesCount,
  ] = await Promise.all([
    supabase
      .from("jobs")
      .select(
        "id,title,category,budget,budget_unit,barangay,status,applicant_count,created_at",
      )
      .order("created_at", { ascending: false })
      .limit(8),
    supabase
      .from("profiles")
      .select(
        "handle,display_name,role,barangay,verification_status,rating_avg,rating_count",
      )
      .order("display_name")
      .limit(8),
    supabase
      .from("reviews")
      .select("*", { count: "exact", head: true }),
    supabase.from("jobs").select("*", { count: "exact", head: true }),
    supabase.from("profiles").select("*", { count: "exact", head: true }),
  ]);

  if (jobsResult.error) {
    throw new Error(jobsResult.error.message);
  }

  const jobs = jobsResult.data ?? [];
  const profiles = profilesResult.data ?? [];

  return (
    <div className="min-h-screen bg-brand-navy px-4 py-10 font-body text-white">
      <div className="mx-auto w-full max-w-5xl space-y-8">
        <header className="space-y-3">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <Link
              href="/dev/design"
              className="text-white/60 underline-offset-4 hover:text-white hover:underline"
            >
              Design system
            </Link>
            <Link
              href="/dev/health"
              className="text-white/60 underline-offset-4 hover:text-white hover:underline"
            >
              Supabase health
            </Link>
          </div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight">
            Local data dashboard
          </h1>
          <p className="max-w-2xl text-sm leading-6 text-white/70">
            Live reads from the v3 Supabase project through the anon client and
            RLS. Public marketplace data only; private tables need a signed-in
            session.
          </p>
        </header>

        <section className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-brand-lineLight bg-white/5 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
              Public jobs
            </p>
            <p className="mt-1 font-display text-3xl font-extrabold">
              {jobsCount.count ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-brand-lineLight bg-white/5 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
              Public profiles
            </p>
            <p className="mt-1 font-display text-3xl font-extrabold">
              {profilesCount.count ?? 0}
            </p>
          </div>
          <div className="rounded-2xl border border-brand-lineLight bg-white/5 p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
              Reviews
            </p>
            <p className="mt-1 font-display text-3xl font-extrabold">
              {reviewsCount.count ?? 0}
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-bold">Recent jobs</h2>
            <span className="text-sm font-medium text-brand-orange">
              Jobs route ships in Phase 2
            </span>
          </div>

          {jobs.length === 0 ? (
            <div className="rounded-2xl border border-brand-lineLight bg-white/5 p-6 text-sm text-white/70">
              No public jobs yet. Run <code>npm run seed</code>.
            </div>
          ) : (
            <div className="grid gap-3">
              {jobs.map((job) => (
                <Card key={job.id} className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="orange">{job.category.replaceAll("_", " ")}</Badge>
                      <Badge tone={job.status === "open" ? "success" : "neutral"}>
                        {job.status.replaceAll("_", " ")}
                      </Badge>
                    </div>
                    <h3 className="mt-2 font-display text-lg font-bold">
                      {job.title}
                    </h3>
                    <p className="mt-1 text-sm text-brand-muted">
                      {job.barangay} · posted {formatDate(job.created_at)} ·{" "}
                      {job.applicant_count} applicant
                      {job.applicant_count === 1 ? "" : "s"}
                    </p>
                  </div>
                  <p className="font-display text-lg font-extrabold">
                    ₱{job.budget.toLocaleString()}{" "}
                    <span className="text-xs font-medium text-brand-muted">
                      / {job.budget_unit}
                    </span>
                  </p>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold">Profiles</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {profiles.map((profile) => (
              <Card key={profile.handle}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold">
                      {profile.display_name}
                    </h3>
                    <p className="text-sm text-brand-muted">
                      @{profile.handle} · {profile.role.replaceAll("_", " ")}
                    </p>
                  </div>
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
                </div>
                <p className="mt-2 text-sm text-brand-muted">
                  {profile.barangay} · {profile.rating_count} review
                  {profile.rating_count === 1 ? "" : "s"} ·{" "}
                  {Number(profile.rating_avg).toFixed(1)} / 5
                </p>
              </Card>
            ))}
          </div>
        </section>

        <p className="text-xs leading-5 text-white/50">
          Private tables (applications, agreements, conversations, messages,
          verification requests, disputes, reports) are protected by RLS. Their
          seeded counts are visible in the Supabase Table Editor.
        </p>
      </div>
    </div>
  );
}
