"use client";

import * as React from "react";

import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";

export type CheckboxGroupOption = { value: string; label: string; disabled?: boolean };

export type CheckboxGroupProps = {
  legend: string;
  name: string;
  options: CheckboxGroupOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  disabled?: boolean;
  error?: string;
  description?: string;
  className?: string;
};

export function CheckboxGroup({
  legend,
  name,
  options,
  value,
  defaultValue,
  onValueChange,
  disabled,
  error,
  description,
  className,
}: CheckboxGroupProps) {
  const baseId = React.useId();
  const descriptionId = description ? `${baseId}-desc` : undefined;
  const errorId = error ? `${baseId}-error` : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;

  const [internal, setInternal] = React.useState<string[]>(defaultValue ?? []);
  const selected = value ?? internal;

  function toggle(optionValue: string, checked: boolean) {
    const without = selected.filter((v) => v !== optionValue);
    const next = checked ? [...without, optionValue] : without;
    if (value === undefined) {
      setInternal(next);
    }
    onValueChange?.(next);
  }

  return (
    <fieldset
      disabled={disabled}
      aria-describedby={describedBy}
      className={cn("min-w-0 space-y-3 disabled:opacity-50", className)}
    >
      <legend className="mb-3 text-sm font-medium leading-none text-foreground">{legend}</legend>
      {description ? (
        <p id={descriptionId} className="text-sm text-muted-foreground">
          {description}
        </p>
      ) : null}
      <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {options.map((option) => (
          <Checkbox
            key={option.value}
            name={name}
            value={option.value}
            label={option.label}
            checked={selected.includes(option.value)}
            disabled={option.disabled}
            invalid={Boolean(error)}
            onChange={(event) => toggle(option.value, event.target.checked)}
          />
        ))}
      </div>
      {error ? (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}
