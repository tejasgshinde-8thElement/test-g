import * as React from "react";

import { cn } from "@/lib/utils";

const variants = {
  default: "border-border bg-card text-foreground",
  destructive: "border-danger/40 bg-danger-subtle text-danger",
  success: "border-success/40 bg-success-subtle text-success",
  warning: "border-warning/40 bg-warning-subtle text-warning",
  info: "border-info/40 bg-info-subtle text-info",
} as const;

export function Alert({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & { variant?: keyof typeof variants }) {
  return (
    <div
      role="alert"
      className={cn("w-full rounded-control border px-4 py-3 text-sm", variants[variant], className)}
      {...props}
    />
  );
}
