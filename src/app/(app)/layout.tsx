import type { ReactNode } from "react";
import { AppHeader } from "@/components/app/AppHeader";
import { BottomNav } from "@/components/app/BottomNav";
import {
  getAgreementActionCount,
  getCurrentProfile,
  getUnreadMessageCount,
} from "@/lib/queries";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const { supabase, profile } = await getCurrentProfile();

  let unreadCount = 0;
  let actionCount = 0;

  if (profile) {
    [unreadCount, actionCount] = await Promise.all([
      getUnreadMessageCount(supabase, profile.id),
      getAgreementActionCount(supabase, profile.id),
    ]);
  }

  return (
    <div className="min-h-screen bg-brand-navy font-body text-white selection:bg-brand-orange selection:text-brand-navy">
      <AppHeader
        profile={
          profile
            ? {
                display_name: profile.display_name,
                is_admin: profile.is_admin,
              }
            : null
        }
      />
      <main className="mx-auto w-full max-w-5xl px-4 pb-28 pt-6">{children}</main>
      <BottomNav unreadCount={unreadCount} actionCount={actionCount} />
    </div>
  );
}
