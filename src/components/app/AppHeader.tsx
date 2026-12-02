import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export function AppHeader() {
  return (
    <header className="border-b border-brand-lineLight bg-brand-navy">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4">
        <Link
          href="/"
          aria-label="OddJobs home"
          className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy"
        >
          <Logo className="text-[17px]" />
        </Link>
        <span className="rounded-full border border-brand-lineLight px-3 py-1 text-xs font-medium text-white/70">
          Iligan City
        </span>
      </div>
    </header>
  );
}
