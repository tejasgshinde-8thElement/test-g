import * as React from "react";

import { cn } from "@/lib/utils";

const variants = {
  neutral: "border-border bg-muted text-foreground",
  accent: "border-info/40 bg-info-subtle text-primary",
  success: "border-success/40 bg-success-subtle text-success",
  warning: "border-warning/40 bg-warning-subtle text-warning",
  danger: "border-danger/40 bg-danger-subtle text-danger",
} as const;

export function Badge({
  className,
  variant = "neutral",
  ...props
}: React.ComponentProps<"span"> & { variant?: keyof typeof variants }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-control border px-2 py-0.5 text-xs font-medium tabular-nums",
        variants[variant],
        className,
      )}
      {...props}
    />
  );
}
