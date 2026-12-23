import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function StatusScreen({
  title,
  action,
  className,
}: {
  title: string;
  action: ReactNode;
  className?: string;
}) {
  return (
    <main
      data-piece="status-screen"
      className={cn(
        "flex min-h-dvh items-center justify-center bg-background p-4 text-foreground sm:p-6",
        className,
      )}
    >
      <div className="w-full max-w-sm space-y-6 rounded-lg border border-border bg-card p-6 text-center shadow-sm motion-safe:animate-enter sm:p-8">
        <h1 className="text-lg font-semibold tracking-tight">{title}</h1>
        {action}
      </div>
    </main>
  );
}
