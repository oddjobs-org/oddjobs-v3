import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export function IconTile({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-orange/15 text-brand-orange",
        className,
      )}
      {...props}
    />
  );
}
