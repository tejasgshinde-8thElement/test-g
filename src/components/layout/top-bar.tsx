import type { ReactNode } from "react";

export function TopBar({ accountMenu }: { accountMenu: ReactNode }) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4">
      <span className="text-base font-semibold">test-g</span>
      {accountMenu}
    </header>
  );
}
