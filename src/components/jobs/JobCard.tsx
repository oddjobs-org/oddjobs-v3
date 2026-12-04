import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { categoryLabel, formatBudget, relativeTime } from "@/lib/format";
import type { JobRow } from "@/lib/queries";

export function JobCard({
  job,
  requesterName,
}: {
  job: JobRow;
  requesterName?: string | null;
}) {
  return (
    <Card className="flex flex-col justify-between transition-colors hover:border-brand-orange/60">
      <div>
        <div className="flex items-start justify-between gap-3">
          <Badge tone="orange">{categoryLabel(job.category)}</Badge>
          <span className="text-xs text-brand-muted">
            {relativeTime(job.created_at)}
          </span>
        </div>

        <Link
          href={`/jobs/${job.id}`}
          className="mt-3 block font-display text-lg font-bold leading-snug hover:underline"
        >
          {job.title}
        </Link>

        <p className="mt-1 text-sm text-brand-muted">
          {requesterName ?? "Local requester"} · {job.barangay}
        </p>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-brand-navy/80">
          {job.description}
        </p>

        {job.skills.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {job.skills.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="rounded-md bg-brand-mist px-2 py-0.5 text-[11px] font-medium text-brand-navy"
              >
                {skill}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <div className="mt-4 flex items-end justify-between gap-3 border-t border-brand-line pt-4">
        <div>
          <p className="font-display text-lg font-extrabold">
            {formatBudget(job.budget, job.budget_unit)}
          </p>
          <p className="text-xs text-brand-muted">
            {job.applicant_count} applicant
            {job.applicant_count === 1 ? "" : "s"}
          </p>
        </div>
        <Link
          href={`/jobs/${job.id}`}
          className="inline-flex h-9 items-center rounded-xl bg-brand-mist px-3 text-xs font-semibold text-brand-navy transition-colors hover:bg-brand-orange"
        >
          View job
        </Link>
      </div>
    </Card>
  );
}
