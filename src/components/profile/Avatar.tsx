"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { initials } from "@/lib/format";

export function Avatar({
  src,
  name,
  className,
}: {
  src: string | null;
  name: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  useEffect(() => {
    const image = imageRef.current;
    if (image && image.complete && image.naturalWidth === 0) {
      setFailed(true);
    }
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-full bg-brand-orange text-lg font-bold text-brand-navy",
          className,
        )}
        aria-hidden="true"
      >
        {initials(name)}
      </div>
    );
  }

  return (
    // User-provided avatar URLs can point at any host, so this stays a plain
    // image instead of the Next.js optimizer.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imageRef}
      src={src}
      alt=""
      onError={() => setFailed(true)}
      className={cn("rounded-full object-cover", className)}
    />
  );
}
