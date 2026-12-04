import type { TextareaHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export function Textarea({
  label,
  error,
  hint,
  id,
  className,
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
  error?: string;
  hint?: string;
}) {
  const textareaId =
    id ?? `textarea-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  const describedBy = error
    ? `${textareaId}-error`
    : hint
      ? `${textareaId}-hint`
      : undefined;

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={textareaId}
        className="block text-sm font-medium text-brand-navy"
      >
        {label}
      </label>
      <textarea
        id={textareaId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          "w-full rounded-xl border border-brand-line bg-white px-3 py-2 text-sm text-brand-navy placeholder:text-brand-muted/70 focus:border-brand-orange focus:outline-none focus:ring-2 focus:ring-brand-orange/30",
          error && "border-red-500 focus:border-red-500 focus:ring-red-500/30",
          className,
        )}
        {...props}
      />
      {hint && !error ? (
        <p id={`${textareaId}-hint`} className="text-xs text-brand-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p
          id={`${textareaId}-error`}
          className="text-xs font-medium text-red-600"
        >
          {error}
        </p>
      ) : null}
    </div>
  );
}
