import type { ReactNode } from "react";

import { SideNav } from "@/components/layout/side-nav";
import { TopBar } from "@/components/layout/top-bar";

export function AppShell({
  accountMenu,
  children,
}: {
  accountMenu: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <TopBar accountMenu={accountMenu} />
      <div className="flex flex-1">
        <SideNav />
        <main className="flex-1 p-6 outline-none" tabIndex={-1}>{children}</main>
      </div>
    </div>
  );
}
