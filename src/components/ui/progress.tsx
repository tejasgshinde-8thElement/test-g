import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Shows how far a task has got. Pass `value` for a known amount, or leave it out (or pass null)
 * for "in progress, amount unknown". Give it an `aria-label` or `aria-labelledby` so screen
 * readers know what is progressing.
 */
export function Progress({
  className,
  value,
  max = 100,
  ...props
}: React.ComponentProps<"div"> & { value?: number | null; max?: number }) {
  const determinate = typeof value === "number" && Number.isFinite(value) && max > 0;
  const clamped = determinate ? Math.min(Math.max(value, 0), max) : undefined;
  const percent = clamped === undefined ? 0 : (clamped / max) * 100;

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={clamped}
      data-state={determinate ? "determinate" : "indeterminate"}
      className={cn("relative h-2 w-full overflow-hidden rounded-full bg-muted", className)}
      {...props}
    >
      {determinate ? (
        <div
          className="h-full w-full rounded-full bg-primary transition-transform duration-300 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${100 - percent}%)` }}
        />
      ) : (
        <div className="animate-progress-indeterminate h-full w-1/3 rounded-full bg-primary" />
      )}
    </div>
  );
}
