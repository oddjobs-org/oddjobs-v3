import type { ReactNode } from "react";
import { AppHeader } from "@/components/app/AppHeader";
import { BottomNav } from "@/components/app/BottomNav";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-brand-navy font-body text-white selection:bg-brand-orange selection:text-brand-navy">
      <AppHeader />
      <main className="mx-auto w-full max-w-5xl px-4 pb-28 pt-6">{children}</main>
      <BottomNav />
    </div>
  );
}
