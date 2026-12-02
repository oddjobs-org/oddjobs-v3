"use client";

import { Button } from "@/components/ui/Button";

export default function DataDashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-navy px-4 font-body text-white">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-brand-lineLight bg-white/5 p-6">
        <h1 className="font-display text-2xl font-bold">
          Could not load the data dashboard
        </h1>
        <p className="text-sm text-white/70">{error.message}</p>
        <Button onClick={reset}>Try again</Button>
      </div>
    </div>
  );
}
