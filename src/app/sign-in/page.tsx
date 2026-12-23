import { redirect } from "next/navigation";

import { ThemeSwitch } from "@/components/ui/theme-switch";
import { SignInForm, getSafeCallbackUrl } from "@/features/identity";
import { getSession } from "@/features/identity/server";
import { getEnv } from "@/lib/env";

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string | string[] }>;
}) {
  const { callbackUrl } = await searchParams;

  if (await getSession()) {
    redirect(getSafeCallbackUrl(callbackUrl, new URL(getEnv().NEXTAUTH_URL).origin));
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center bg-background p-4 text-foreground sm:p-6">
      <ThemeSwitch className="absolute right-4 top-4 sm:right-6 sm:top-6" />
      <div className="w-full max-w-sm space-y-6 rounded-lg border border-border bg-card p-6 shadow-sm motion-safe:animate-enter sm:p-8">
        <div className="space-y-1 text-center">
          <p className="text-sm font-semibold tracking-tight text-muted-foreground">test-g</p>
          <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
        </div>
        <SignInForm callbackUrl={typeof callbackUrl === "string" ? callbackUrl : null} />
      </div>
    </main>
  );
}
