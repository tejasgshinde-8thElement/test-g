import type { ReactNode } from "react";

import { MobileNav } from "@/components/layout/mobile-nav";
import { ThemeSwitch } from "@/components/ui/theme-switch";

export function TopBar({ accountMenu }: { accountMenu: ReactNode }) {
  return (
    <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-2 border-b border-border bg-card px-2 sm:px-4">
      <div className="flex min-w-0 items-center gap-1">
        <MobileNav />
        <span className="truncate text-base font-semibold">test-g</span>
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
        <ThemeSwitch />
        {accountMenu}
      </div>
    </header>
  );
}
