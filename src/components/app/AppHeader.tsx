import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { initials } from "@/lib/format";

type HeaderProfile = {
  display_name: string;
  is_admin: boolean;
};

export function AppHeader({ profile }: { profile: HeaderProfile | null }) {
  return (
    <header className="border-b border-brand-lineLight bg-brand-navy">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-3 px-4">
        <Link
          href="/"
          aria-label="OddJobs home"
          className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy"
        >
          <Logo className="text-[17px]" />
        </Link>

        <div className="flex items-center gap-2">
          <span className="hidden rounded-full border border-brand-lineLight px-3 py-1 text-xs font-medium text-white/70 sm:inline">
            Iligan City
          </span>

          {profile?.is_admin ? (
            <Link
              href="/admin"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-brand-lineLight px-3 text-xs font-semibold text-white/70 transition-colors hover:border-brand-orange/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          ) : null}

          {profile ? (
            <Link
              href="/profile"
              className="flex items-center gap-2 rounded-full border border-brand-lineLight bg-white/5 py-1 pl-1 pr-2.5 text-sm font-medium text-white/80 transition-colors hover:border-brand-orange/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-orange text-[11px] font-bold text-brand-navy">
                {initials(profile.display_name)}
              </span>
              <span className="hidden max-w-[120px] truncate sm:inline">
                {profile.display_name}
              </span>
            </Link>
          ) : (
            <Link
              href="/auth/sign-in?next=/discover"
              className="inline-flex h-9 items-center rounded-xl bg-brand-orange px-4 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-orangeSoft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
