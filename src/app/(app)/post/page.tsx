import { PostJobForm } from "@/components/jobs/PostJobForm";

export default function PostJobPage() {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">
          Post a job
        </h1>
        <p className="mt-1 max-w-2xl text-sm leading-6 text-white/60">
          Tell nearby workers what you need. You can edit or cancel the job
          later.
        </p>
      </header>
      <PostJobForm />
    </div>
  );
}
