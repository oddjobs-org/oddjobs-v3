import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-brand-line bg-white p-5 text-brand-navy shadow-card",
        className,
      )}
      {...props}
    />
  );
}
