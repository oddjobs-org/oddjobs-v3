import { notFound } from "next/navigation";
import { BrowserHealth } from "@/components/dev/BrowserHealth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function HealthPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const configured = isSupabaseConfigured();
  let serverStatus = configured ? "checking" : "not configured";
  let serverEmail: string | null = null;
  let serverError: string | null = null;

  if (configured) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.getUser();

      if (error && !/session missing/i.test(error.message)) {
        serverStatus = "error";
        serverError = error.message;
      } else {
        serverStatus = "reachable";
        serverEmail = data.user?.email ?? null;
      }
    } catch (error) {
      serverStatus = "error";
      serverError = error instanceof Error ? error.message : "unknown error";
    }
  }

  let projectHost = "not set";
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    try {
      projectHost = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).host;
    } catch {
      projectHost = "invalid URL";
    }
  }

  return (
    <div className="min-h-screen bg-brand-navy px-4 py-10 font-body text-white">
      <div className="mx-auto w-full max-w-2xl space-y-6">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">
            Supabase health
          </h1>
          <p className="mt-2 text-sm text-white/70">
            Development-only check for the v3 Supabase client wiring.
          </p>
        </div>

        <div className="space-y-3 rounded-2xl border border-brand-lineLight bg-white/5 p-5">
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-white/60">Project host</span>
            <span className="text-sm font-medium">{projectHost}</span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-white/60">Environment</span>
            <span className="text-sm font-medium">
              {configured ? "configured" : "missing"}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4">
            <span className="text-sm text-white/60">Server client</span>
            <span className="text-sm font-medium">{serverStatus}</span>
          </div>
          {serverEmail ? (
            <div className="flex items-center justify-between gap-4">
              <span className="text-sm text-white/60">Signed in as</span>
              <span className="text-sm font-medium">{serverEmail}</span>
            </div>
          ) : null}
          {serverError ? (
            <p className="rounded-lg bg-red-500/10 px-3 py-2 text-xs text-red-200">
              {serverError}
            </p>
          ) : null}
        </div>

        <BrowserHealth />

        <p className="text-sm">
          <a
            href="/dev/data"
            className="font-medium text-brand-orange underline-offset-4 hover:underline"
          >
            Open the local data dashboard
          </a>
        </p>

        <p className="text-xs leading-5 text-white/50">
          Open this page in development only. It is disabled in production
          builds.
        </p>
      </div>
    </div>
  );
}
