import {
  GraduationCap,
  Home,
  MapPin,
  Search,
  Sparkles,
  Wrench,
} from "lucide-react";
import { categoryLabel, formatBudget } from "@/lib/format";
import { Badge } from "@/components/ui/Badge";

export type PreviewJob = {
  id: string;
  title: string;
  category: string;
  budget: number;
  budget_unit: string;
  barangay: string;
};

const categories = [
  { label: "Tutoring", icon: GraduationCap },
  { label: "Home Help", icon: Home },
  { label: "Cleaning", icon: Sparkles },
  { label: "Tech Support", icon: Wrench },
];

export function PhonePreview({ jobs }: { jobs: PreviewJob[] }) {
  return (
    <div className="mx-auto w-full max-w-[320px] rounded-[2.6rem] border-[10px] border-brand-navy2 bg-brand-navy2 p-1.5 shadow-[0_28px_70px_rgba(0,0,0,0.42)]">
      <div className="overflow-hidden rounded-[2rem] bg-white text-brand-navy">
        <div className="bg-brand-navy px-4 pb-4 pt-5 text-white">
          <div className="flex items-center justify-between text-[10px] font-medium text-white/70">
            <span className="font-display text-sm font-extrabold tracking-tight text-white">
              OddJobs
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3 text-brand-orange" />
              Tibanga
            </span>
          </div>
          <p className="mt-4 font-display text-xl font-extrabold leading-tight">
            Find nearby jobs
          </p>
          <div className="mt-3 flex items-center gap-2 rounded-xl bg-white px-3 py-2 text-brand-navy">
            <Search className="h-3.5 w-3.5 text-brand-muted" />
            <span className="text-[10px] text-brand-muted">
              Search skills or tasks
            </span>
          </div>
        </div>

        <div className="px-4 py-4">
          <div className="grid grid-cols-4 gap-2">
            {categories.map((category) => {
              const Icon = category.icon;
              return (
                <div
                  key={category.label}
                  className="rounded-xl bg-brand-mist px-1 py-2 text-center"
                >
                  <Icon className="mx-auto h-4 w-4 text-brand-orange" />
                  <p className="mt-1 text-[8px] font-semibold leading-tight text-brand-navy">
                    {category.label}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between">
            <p className="font-display text-sm font-bold">Nearby jobs</p>
            <span className="text-[10px] font-semibold text-brand-orange">
              See all
            </span>
          </div>

          <div className="mt-2 space-y-2">
            {jobs.length === 0 ? (
              <p className="rounded-xl border border-brand-line p-3 text-[10px] text-brand-muted">
                New jobs appear here as they are posted.
              </p>
            ) : (
              jobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-xl border border-brand-line p-3"
                >
                  <Badge tone="orange" className="text-[9px]">
                    {categoryLabel(job.category)}
                  </Badge>
                  <p className="mt-1.5 line-clamp-1 text-[11px] font-bold">
                    {job.title}
                  </p>
                  <div className="mt-1 flex items-center justify-between text-[9px] text-brand-muted">
                    <span>{job.barangay}</span>
                    <span className="font-display text-[11px] font-extrabold text-brand-navy">
                      {formatBudget(job.budget, job.budget_unit)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="mt-3 rounded-xl bg-brand-orange px-3 py-2 text-center text-[10px] font-bold text-brand-navy">
            Find nearby jobs
          </div>
        </div>

        <div className="flex justify-around border-t border-brand-line px-4 py-2 text-[8px] text-brand-muted">
          <span className="font-semibold text-brand-orange">Home</span>
          <span>Jobs</span>
          <span>Post</span>
          <span>Messages</span>
          <span>Profile</span>
        </div>
      </div>
    </div>
  );
}
