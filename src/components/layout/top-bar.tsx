import type { ReactNode } from "react";

import { ThemeSwitch } from "@/components/ui/theme-switch";

export function TopBar({ accountMenu }: { accountMenu: ReactNode }) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-4">
      <span className="shrink-0 text-base font-semibold">test-g</span>
      <div className="flex min-w-0 items-center gap-2">
        <ThemeSwitch />
        {accountMenu}
      </div>
    </header>
  );
}
