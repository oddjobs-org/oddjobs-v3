"use client";

import { Button } from "@/components/ui/Button";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-brand-lineLight bg-white/5 p-8 text-center">
      <h1 className="font-display text-2xl font-bold">
        Something went wrong
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-white/60">
        {error.message}
      </p>
      <Button className="mt-5" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
