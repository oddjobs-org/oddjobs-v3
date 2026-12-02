import { cn } from "@/lib/cn";
import { Mark } from "./Mark";

type LogoTone = "dark" | "light";

export function Logo({
  className,
  showTagline = false,
  tone = "dark",
}: {
  className?: string;
  showTagline?: boolean;
  tone?: LogoTone;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2 leading-none", className)}>
      <Mark className="h-[1.6em] w-[1.6em] shrink-0" tone={tone} />
      <span className="flex flex-col">
        <span
          className={cn(
            "font-display text-[1.35em] font-extrabold tracking-[-0.04em]",
            tone === "light" ? "text-brand-navy" : "text-white",
          )}
        >
          Odd<span className="text-brand-orange">Jobs</span>
        </span>
        {showTagline ? (
          <span
            className={cn(
              "mt-1 font-display text-[0.3em] font-semibold tracking-[0.22em]",
              tone === "light" ? "text-brand-muted" : "text-white/70",
            )}
          >
            CONNECT · WORK · EARN
          </span>
        ) : null}
      </span>
    </span>
  );
}
