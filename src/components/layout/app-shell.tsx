import type { ReactNode } from "react";

import { ContentFade } from "@/components/layout/content-fade";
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
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <TopBar accountMenu={accountMenu} />
      <div className="flex flex-1">
        <SideNav />
        <main tabIndex={-1} className="min-w-0 flex-1 p-4 outline-none sm:p-6">
          <ContentFade>{children}</ContentFade>
        </main>
      </div>
    </div>
  );
}
