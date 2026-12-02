"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function BrowserHealth() {
  const [status, setStatus] = useState("checking");
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function check() {
      try {
        const supabase = createClient();
        const { data, error } = await supabase.auth.getUser();

        if (!active) return;

        if (error && !/session missing/i.test(error.message)) {
          setStatus(`error: ${error.message}`);
          return;
        }

        setStatus("reachable");
        setEmail(data.user?.email ?? null);
      } catch (error) {
        if (active) {
          setStatus(error instanceof Error ? error.message : "unknown error");
        }
      }
    }

    void check();

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="rounded-xl border border-brand-lineLight bg-white/5 p-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
        Browser client
      </p>
      <p className="mt-1 text-sm font-medium text-white">{status}</p>
      {email ? <p className="mt-1 text-xs text-white/60">{email}</p> : null}
    </div>
  );
}
