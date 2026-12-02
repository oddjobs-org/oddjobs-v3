import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export function Chip({
  selected = false,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex h-9 items-center rounded-full border px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange focus-visible:ring-offset-2 focus-visible:ring-offset-brand-navy",
        selected
          ? "border-brand-orange bg-brand-orange text-brand-navy"
          : "border-brand-lineLight bg-white/5 text-white/75 hover:border-brand-orange/60 hover:text-white",
        className,
      )}
      {...props}
    />
  );
}
