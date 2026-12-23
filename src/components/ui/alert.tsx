import * as React from "react";

import { cn } from "@/lib/utils";

const variants = {
  default: "border-slate-200 bg-white text-slate-900",
  destructive: "border-red-300 bg-red-50 text-red-800",
} as const;

export function Alert({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & { variant?: keyof typeof variants }) {
  return (
    <div
      role="alert"
      className={cn("w-full rounded-md border px-4 py-3 text-sm", variants[variant], className)}
      {...props}
    />
  );
}
