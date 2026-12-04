"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BriefcaseBusiness,
  Compass,
  MessageCircle,
  Plus,
  User,
} from "lucide-react";
import { cn } from "@/lib/cn";

const tabs = [
  { href: "/discover", label: "Discover", icon: Compass, primary: false },
  { href: "/jobs", label: "Jobs", icon: BriefcaseBusiness, primary: false },
  { href: "/post", label: "Post", icon: Plus, primary: true },
  { href: "/messages", label: "Messages", icon: MessageCircle, primary: false },
  { href: "/profile", label: "Profile", icon: User, primary: false },
] as const;

export function BottomNav({
  unreadCount = 0,
  actionCount = 0,
}: {
  unreadCount?: number;
  actionCount?: number;
}) {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-brand-lineLight bg-brand-navy"
    >
      <div className="mx-auto flex w-full max-w-lg items-end justify-between px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active =
            pathname === tab.href || pathname.startsWith(`${tab.href}/`);

          if (tab.primary) {
            return (
              <Link
                key={tab.href}
                href={tab.href}
                aria-label={tab.label}
                className="flex min-h-11 min-w-11 flex-col items-center gap-1 rounded-lg text-[11px] font-semibold text-white/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-orange text-brand-navy shadow-float">
                  <Icon className="h-5 w-5" strokeWidth={2.5} />
                </span>
                <span>{tab.label}</span>
              </Link>
            );
          }

          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={cn(
                "relative flex min-h-11 min-w-11 flex-col items-center justify-center gap-0.5 rounded-lg px-2 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy",
                active
                  ? "text-brand-orange"
                  : "text-white/60 hover:text-white",
              )}
            >
              <span className="relative">
                <Icon className="h-5 w-5" strokeWidth={active ? 2.5 : 2} />
                {tab.href === "/messages" && unreadCount > 0 ? (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-orange px-1 text-[9px] font-bold leading-none text-brand-navy">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                ) : null}
                {tab.href === "/profile" && actionCount > 0 ? (
                  <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-brand-orange px-1 text-[9px] font-bold leading-none text-brand-navy">
                    {actionCount > 9 ? "9+" : actionCount}
                  </span>
                ) : null}
              </span>
              <span>{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
