import * as React from "react";

import { cn } from "@/lib/utils";

// A neutral placeholder shape with a gentle pulse (no shimmer). The pulse only runs when the
// device has not asked for reduced motion.
export function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      aria-hidden="true"
      className={cn("rounded-control bg-foreground/10 motion-safe:animate-pulse", className)}
      {...props}
    />
  );
}

export type LoadingRegionProps = {
  label?: string;
  children: React.ReactNode;
  className?: string;
};

// Announces loading once for the whole area; the placeholder shapes inside are hidden from
// screen readers.
export function LoadingRegion({ label, children, className }: LoadingRegionProps) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={className}>
      <span className="sr-only">{label ?? "Loading…"}</span>
      <div aria-hidden="true">{children}</div>
    </div>
  );
}
