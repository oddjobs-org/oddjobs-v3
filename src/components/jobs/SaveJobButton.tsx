"use client";

import { useState, useTransition } from "react";
import { Bookmark } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/cn";

export function SaveJobButton({
  jobId,
  userId,
  initialSaved,
}: {
  jobId: string;
  userId: string;
  initialSaved: boolean;
}) {
  const [saved, setSaved] = useState(initialSaved);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  function toggle() {
    startTransition(async () => {
      const supabase = createClient();

      if (saved) {
        const { error } = await supabase
          .from("saved_jobs")
          .delete()
          .eq("profile_id", userId)
          .eq("job_id", jobId);

        if (error) {
          setMessage(error.message);
          return;
        }
      } else {
        const { error } = await supabase
          .from("saved_jobs")
          .insert({ profile_id: userId, job_id: jobId });

        if (error) {
          setMessage(error.message);
          return;
        }
      }

      setMessage(null);
      setSaved((current) => !current);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        aria-pressed={saved}
        className={cn(
          "inline-flex h-10 items-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange",
          saved
            ? "border-brand-orange bg-brand-orange/15 text-brand-navy"
            : "border-brand-line bg-white text-brand-navy hover:bg-brand-mist",
        )}
      >
        <Bookmark
          className="h-4 w-4"
          fill={saved ? "currentColor" : "none"}
        />
        {saved ? "Saved" : "Save job"}
      </button>
      {message ? (
        <span className="text-xs text-red-600">{message}</span>
      ) : null}
    </div>
  );
}
