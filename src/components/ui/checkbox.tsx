"use client";

import * as React from "react";
import { Check, Minus } from "lucide-react";

import { cn } from "@/lib/utils";

export type CheckboxProps = Omit<React.ComponentProps<"input">, "type"> & {
  indeterminate?: boolean;
  invalid?: boolean;
  label?: React.ReactNode;
};

export function Checkbox({
  className,
  indeterminate = false,
  invalid = false,
  label,
  ref,
  onChange,
  "aria-invalid": ariaInvalid,
  ...props
}: CheckboxProps) {
  const innerRef = React.useRef<HTMLInputElement | null>(null);
  const hasLabel = label !== undefined && label !== null && label !== false;

  const setRef = React.useCallback(
    (el: HTMLInputElement | null) => {
      innerRef.current = el;
      if (typeof ref === "function") {
        ref(el);
      } else if (ref) {
        ref.current = el;
      }
    },
    [ref],
  );

  // Runs after every render: a click clears the DOM property even when the prop stays true.
  React.useEffect(() => {
    if (innerRef.current) {
      innerRef.current.indeterminate = indeterminate;
    }
  });

  const box = (
    <span
      className={cn(
        "relative inline-flex size-4 shrink-0",
        !hasLabel && "has-[:disabled]:opacity-50",
      )}
    >
      <input
        type="checkbox"
        ref={setRef}
        aria-invalid={invalid ? true : ariaInvalid}
        className={cn(
          "peer size-4 shrink-0 appearance-none rounded-sm border border-input bg-card transition-colors duration-150 motion-reduce:transition-none enabled:hover:border-muted-foreground checked:border-primary checked:bg-primary indeterminate:border-primary indeterminate:bg-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring aria-invalid:border-danger focus-visible:aria-invalid:outline-danger disabled:cursor-not-allowed",
          !hasLabel && className,
        )}
        {...props}
        onChange={(event) => {
          onChange?.(event);
          // A click clears the DOM property; put it back now. A re-render with a new prop value
          // re-syncs it through the effect above.
          event.currentTarget.indeterminate = indeterminate;
        }}
      />
      <Check
        aria-hidden="true"
        strokeWidth={3}
        className="pointer-events-none absolute inset-0 m-auto hidden size-3 text-primary-foreground peer-checked:block peer-indeterminate:hidden"
      />
      <Minus
        aria-hidden="true"
        strokeWidth={3}
        className="pointer-events-none absolute inset-0 m-auto hidden size-3 text-primary-foreground peer-indeterminate:block"
      />
    </span>
  );

  if (!hasLabel) {
    return box;
  }

  return (
    <label
      className={cn(
        "inline-flex items-center gap-2 text-sm text-foreground has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50",
        className,
      )}
    >
      {box}
      <span>{label}</span>
    </label>
  );
}
