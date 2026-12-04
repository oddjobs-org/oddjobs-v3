import Link from "next/link";
import {
  ArrowRight,
  GraduationCap,
  Home,
  Search,
  Sparkles,
  Wrench,
} from "lucide-react";
import { JobCard } from "@/components/jobs/JobCard";
import { getCurrentProfile, getRequesterNames } from "@/lib/queries";

export const dynamic = "force-dynamic";

const categoryTiles = [
  { value: "tutoring", label: "Tutoring", icon: GraduationCap },
  { value: "home_help", label: "Home Help", icon: Home },
  { value: "cleaning", label: "Cleaning", icon: Sparkles },
  { value: "tech_support", label: "Tech Support", icon: Wrench },
];

export default async function DiscoverPage() {
  const { supabase, profile } = await getCurrentProfile();

  const { data } = await supabase
    .from("jobs")
    .select("*")
    .eq("status", "open")
    .order("created_at", { ascending: false })
    .limit(8);

  const jobs = data ?? [];
  const requesterNames = await getRequesterNames(supabase, jobs);

  const ordered = profile
    ? [...jobs].sort(
        (a, b) =>
          Number(b.barangay === profile.barangay) -
          Number(a.barangay === profile.barangay),
      )
    : jobs;

  const nearby = ordered.slice(0, 6);
  const recommended =
    profile && profile.skills.length > 0
      ? jobs
          .filter((job) =>
            job.skills.some((skill) => profile.skills.includes(skill)),
          )
          .slice(0, 3)
      : [];

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">
            Discover
          </h1>
          <p className="mt-1 text-sm text-white/60">
            {profile
              ? `Work near ${profile.barangay}, Iligan City.`
              : "Find work across Iligan City."}
          </p>
        </div>
        {profile ? (
          <span className="text-sm text-white/50">
            Signed in as {profile.display_name}
          </span>
        ) : (
          <Link
            href="/auth/sign-in?next=/discover"
            className="text-sm font-semibold text-brand-orange underline-offset-4 hover:underline"
          >
            Sign in for a personalized feed
          </Link>
        )}
      </header>

      <form action="/jobs" className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
        <input
          name="q"
          placeholder="Search skills or tasks"
          className="h-12 w-full rounded-xl border border-brand-line bg-white pl-11 pr-4 text-sm text-brand-navy placeholder:text-brand-muted/70 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/30"
        />
      </form>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {categoryTiles.map((category) => {
          const Icon = category.icon;
          return (
            <Link
              key={category.value}
              href={`/jobs?category=${category.value}`}
              className="flex flex-col gap-2 rounded-2xl border border-brand-line bg-white p-4 text-brand-navy transition-colors hover:border-brand-orange"
            >
              <Icon className="h-5 w-5 text-brand-orange" />
              <span className="font-display text-sm font-bold">
                {category.label}
              </span>
            </Link>
          );
        })}
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl font-bold">Nearby jobs</h2>
          <Link
            href="/jobs"
            className="inline-flex items-center gap-1 text-sm font-semibold text-brand-orange underline-offset-4 hover:underline"
          >
            See all jobs
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {nearby.length === 0 ? (
          <div className="rounded-2xl border border-brand-lineLight bg-white/5 p-8 text-center">
            <p className="font-display text-lg font-bold">No open jobs yet.</p>
            <p className="mt-1 text-sm text-white/60">
              Post the first job, or check back after the next batch.
            </p>
            <Link
              href="/post"
              className="mt-4 inline-flex h-10 items-center rounded-xl bg-brand-orange px-4 text-sm font-semibold text-brand-navy"
            >
              Post a job
            </Link>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {nearby.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                requesterName={requesterNames.get(job.requester_id)}
              />
            ))}
          </div>
        )}
      </section>

      {recommended.length > 0 ? (
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold">
            Matches your skills
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {recommended.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                requesterName={requesterNames.get(job.requester_id)}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
