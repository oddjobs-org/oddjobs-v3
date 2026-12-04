export default function AppLoading() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-9 w-56 rounded-lg bg-white/10" />
      <div className="h-4 w-80 rounded bg-white/5" />
      <div className="h-12 rounded-xl bg-white/5" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="h-44 rounded-2xl bg-white/5" />
        <div className="h-44 rounded-2xl bg-white/5" />
        <div className="h-44 rounded-2xl bg-white/5" />
        <div className="h-44 rounded-2xl bg-white/5" />
      </div>
    </div>
  );
}
