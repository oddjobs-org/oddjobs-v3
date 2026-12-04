import Link from "next/link";
import { Search } from "lucide-react";
import { JobCard } from "@/components/jobs/JobCard";
import { Card } from "@/components/ui/Card";
import { cn } from "@/lib/cn";
import {
  BARANGAYS,
  CATEGORIES,
  CATEGORY_VALUES,
  type BarangayValue,
  type CategoryValue,
} from "@/lib/constants";
import { getRequesterNames, getCurrentProfile } from "@/lib/queries";

export const dynamic = "force-dynamic";

const pageSize = 12;
const sortValues = ["newest", "budget_high", "budget_low"] as const;
type SortValue = (typeof sortValues)[number];

function isCategory(value: string): value is CategoryValue {
  return (CATEGORY_VALUES as readonly string[]).includes(value);
}

function isBarangay(value: string): value is BarangayValue {
  return (BARANGAYS as readonly string[]).includes(value);
}

function isSort(value: string): value is SortValue {
  return (sortValues as readonly string[]).includes(value);
}

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim() : "";
  const rawCategory =
    typeof params.category === "string" ? params.category : "";
  const rawBarangay =
    typeof params.barangay === "string" ? params.barangay : "";
  const rawSort = typeof params.sort === "string" ? params.sort : "newest";
  const rawPage = typeof params.page === "string" ? params.page : "1";

  const category = rawCategory && isCategory(rawCategory) ? rawCategory : "all";
  const barangay =
    rawBarangay && isBarangay(rawBarangay) ? rawBarangay : "all";
  const sort = isSort(rawSort) ? rawSort : "newest";
  const page = Math.max(1, Number.parseInt(rawPage, 10) || 1);
  const from = (page - 1) * pageSize;

  const { supabase } = await getCurrentProfile();

  let query = supabase
    .from("jobs")
    .select("*", { count: "exact" })
    .eq("status", "open");

  if (q) {
    query = query.textSearch("search_vector", q, {
      type: "websearch",
      config: "english",
    });
  }

  if (category !== "all") {
    query = query.eq("category", category);
  }

  if (barangay !== "all") {
    query = query.eq("barangay", barangay);
  }

  const ordered =
    sort === "budget_high"
      ? query.order("budget", { ascending: false })
      : sort === "budget_low"
        ? query.order("budget", { ascending: true })
        : query.order("created_at", { ascending: false });

  const { data, count, error } = await ordered.range(
    from,
    from + pageSize - 1,
  );

  if (error) {
    throw new Error(error.message);
  }

  const jobs = data ?? [];
  const total = count ?? 0;
  const requesterNames = await getRequesterNames(supabase, jobs);

  function href(overrides: Record<string, string | undefined>) {
    const values: Record<string, string | undefined> = {
      q,
      category: category === "all" ? undefined : category,
      barangay: barangay === "all" ? undefined : barangay,
      sort: sort === "newest" ? undefined : sort,
      page: page === 1 ? undefined : String(page),
      ...overrides,
    };
    const search = new URLSearchParams();
    Object.entries(values).forEach(([key, value]) => {
      if (value) search.set(key, value);
    });
    const queryString = search.toString();
    return queryString ? `/jobs?${queryString}` : "/jobs";
  }

  const hasActiveFilters =
    Boolean(q) || category !== "all" || barangay !== "all" || sort !== "newest";

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">
            Jobs
          </h1>
          <p className="mt-1 text-sm text-white/60">
            Find nearby work in Iligan City.
          </p>
        </div>
        <Link
          href="/post"
          className="inline-flex h-10 items-center rounded-xl bg-brand-orange px-4 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-orangeSoft"
        >
          Post a job
        </Link>
      </header>

      <form action="/jobs" className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-muted" />
        <input
          name="q"
          defaultValue={q}
          placeholder="Search skills, jobs, or barangays"
          className="h-12 w-full rounded-xl border border-brand-line bg-white pl-11 pr-4 text-sm text-brand-navy placeholder:text-brand-muted/70 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/30"
        />
        {category !== "all" ? (
          <input type="hidden" name="category" value={category} />
        ) : null}
        {barangay !== "all" ? (
          <input type="hidden" name="barangay" value={barangay} />
        ) : null}
        {sort !== "newest" ? (
          <input type="hidden" name="sort" value={sort} />
        ) : null}
      </form>

      <div className="flex gap-2 overflow-x-auto pb-1">
        <Link
          href={href({ category: undefined, page: undefined })}
          className={cn(
            "inline-flex h-9 shrink-0 items-center rounded-full border px-3 text-sm font-medium transition-colors",
            category === "all"
              ? "border-brand-orange bg-brand-orange text-brand-navy"
              : "border-brand-lineLight text-white/70 hover:text-white",
          )}
        >
          All
        </Link>
        {CATEGORIES.map((categoryOption) => (
          <Link
            key={categoryOption.value}
            href={href({
              category: categoryOption.value,
              page: undefined,
            })}
            className={cn(
              "inline-flex h-9 shrink-0 items-center rounded-full border px-3 text-sm font-medium transition-colors",
              category === categoryOption.value
                ? "border-brand-orange bg-brand-orange text-brand-navy"
                : "border-brand-lineLight text-white/70 hover:text-white",
            )}
          >
            {categoryOption.label}
          </Link>
        ))}
      </div>

      <Card className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <form
          action="/jobs"
          className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-end"
        >
          {q ? <input type="hidden" name="q" value={q} /> : null}
          {category !== "all" ? (
            <input type="hidden" name="category" value={category} />
          ) : null}
          <label className="flex-1 space-y-1.5">
            <span className="block text-sm font-medium text-brand-navy">
              Barangay
            </span>
            <select
              name="barangay"
              defaultValue={barangay}
              className="h-11 w-full rounded-xl border border-brand-line bg-white px-3 text-sm text-brand-navy focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/30"
            >
              <option value="all">All barangays</option>
              {BARANGAYS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label className="flex-1 space-y-1.5">
            <span className="block text-sm font-medium text-brand-navy">
              Sort
            </span>
            <select
              name="sort"
              defaultValue={sort}
              className="h-11 w-full rounded-xl border border-brand-line bg-white px-3 text-sm text-brand-navy focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/30"
            >
              <option value="newest">Newest</option>
              <option value="budget_high">Budget: high to low</option>
              <option value="budget_low">Budget: low to high</option>
            </select>
          </label>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center rounded-xl bg-brand-navy px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-navy2"
          >
            Apply filters
          </button>
        </form>
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-white/50">
        <p>
          Showing <strong className="text-white">{jobs.length}</strong> of{" "}
          <strong className="text-white">{total}</strong> open jobs
        </p>
        {hasActiveFilters ? (
          <Link
            href="/jobs"
            className="font-semibold text-brand-orange underline-offset-4 hover:underline"
          >
            Clear filters
          </Link>
        ) : null}
      </div>

      {jobs.length === 0 ? (
        <div className="rounded-2xl border border-brand-lineLight bg-white/5 p-8 text-center">
          <p className="font-display text-lg font-bold">No jobs match.</p>
          <p className="mt-1 text-sm text-white/60">
            Try another barangay, clear the filters, or post the first job.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link
              href="/jobs"
              className="inline-flex h-10 items-center rounded-xl border border-brand-lineLight px-4 text-sm font-semibold text-white"
            >
              Clear filters
            </Link>
            <Link
              href="/post"
              className="inline-flex h-10 items-center rounded-xl bg-brand-orange px-4 text-sm font-semibold text-brand-navy"
            >
              Post a job
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              requesterName={requesterNames.get(job.requester_id)}
            />
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        {page > 1 ? (
          <Link
            href={href({ page: String(page - 1) })}
            className="inline-flex h-10 items-center rounded-xl border border-brand-lineLight px-4 text-sm font-semibold text-white"
          >
            Previous
          </Link>
        ) : (
          <span />
        )}
        {from + jobs.length < total ? (
          <Link
            href={href({ page: String(page + 1) })}
            className="inline-flex h-10 items-center rounded-xl bg-brand-orange px-4 text-sm font-semibold text-brand-navy"
          >
            Next page
          </Link>
        ) : null}
      </div>
    </div>
  );
}
