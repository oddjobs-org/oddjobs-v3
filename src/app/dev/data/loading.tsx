export default function DataDashboardLoading() {
  return (
    <div className="min-h-screen bg-brand-navy px-4 py-10 font-body text-white">
      <div className="mx-auto w-full max-w-5xl animate-pulse space-y-8">
        <div className="h-10 w-72 rounded-lg bg-white/10" />
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="h-24 rounded-2xl bg-white/5" />
          <div className="h-24 rounded-2xl bg-white/5" />
          <div className="h-24 rounded-2xl bg-white/5" />
        </div>
        <div className="h-20 rounded-2xl bg-white/5" />
        <div className="h-20 rounded-2xl bg-white/5" />
        <div className="h-20 rounded-2xl bg-white/5" />
      </div>
    </div>
  );
}
