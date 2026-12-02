import { cn } from "@/lib/cn";

type MarkTone = "dark" | "light";

export function Mark({
  className,
  tone = "dark",
}: {
  className?: string;
  tone?: MarkTone;
}) {
  const houseFill = tone === "light" ? "#071B33" : "#FFFFFF";

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("text-brand-orange", className)}
    >
      <path
        d="M40 40L55 55"
        stroke="currentColor"
        strokeWidth="9"
        strokeLinecap="round"
      />
      <circle cx="27" cy="27" r="19" stroke="currentColor" strokeWidth="8" />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M27 13L42 26L39.5 28.5V41H15V28.5L12.5 26L27 13ZM24 33H30V41H24V33Z"
        fill={houseFill}
      />
      <path d="M34 16H39V23H34V16Z" fill={houseFill} />
      <path
        d="M35 24C30.6 24 27 27.6 27 32C27 37.5 35 45 35 45C35 45 43 37.5 43 32C43 27.6 39.4 24 35 24Z"
        fill="currentColor"
      />
      <circle cx="35" cy="32" r="2.8" fill="#FFFFFF" />
    </svg>
  );
}
