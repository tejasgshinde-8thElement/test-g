import type { ReactNode } from "react";

import { AppShell } from "@/components/layout/app-shell";
import { AccountMenu } from "@/features/identity";
import { requireSession } from "@/features/identity/server";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await requireSession();

  return (
    <AppShell accountMenu={<AccountMenu email={session.user.email} />}>{children}</AppShell>
  );
}
