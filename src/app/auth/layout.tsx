import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/brand/Logo";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-brand-navy px-4 py-10 font-body text-white">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-md flex-col justify-center">
        <Link href="/" className="mb-8 inline-flex" aria-label="OddJobs home">
          <Logo className="text-[22px]" />
        </Link>
        {children}
      </div>
    </div>
  );
}
