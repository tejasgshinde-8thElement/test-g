import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

const variants = {
  default: "bg-primary text-primary-foreground hover:bg-primary-hover active:bg-primary-active",
  outline: "border border-input bg-card text-foreground hover:bg-muted active:bg-muted",
  ghost: "text-foreground hover:bg-muted active:bg-muted",
  destructive:
    "bg-destructive text-destructive-foreground hover:bg-destructive-hover active:bg-destructive-active",
} as const;

type ButtonProps = React.ComponentProps<"button"> & {
  variant?: keyof typeof variants;
  asChild?: boolean;
  loading?: boolean;
};

export function Button({
  className,
  variant = "default",
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(
    "inline-flex h-9 items-center justify-center gap-2 rounded-control px-4 text-sm font-medium transition-[color,background-color,border-color,scale] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-safe:active:scale-[0.97] motion-reduce:transition-none disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    variants[variant],
    className,
  );

  if (asChild) {
    const unavailable = loading || disabled;
    return (
      <Slot
        className={classes}
        aria-busy={loading || undefined}
        aria-disabled={unavailable || undefined}
        {...props}
        {...(unavailable
          ? {
              tabIndex: -1,
              onClick: (event: React.MouseEvent<HTMLElement>) => event.preventDefault(),
            }
          : {})}
      >
        {children}
      </Slot>
    );
  }

  return (
    <button
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? (
        <Loader2 aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
      ) : null}
      {children}
    </button>
  );
}
