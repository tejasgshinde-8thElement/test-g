import { redirect } from "next/navigation";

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
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm space-y-6 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <div className="space-y-1 text-center">
          <p className="text-xl font-semibold">test-g</p>
          <h1 className="text-sm text-slate-500">Sign in</h1>
        </div>
        <SignInForm callbackUrl={typeof callbackUrl === "string" ? callbackUrl : null} />
      </div>
    </main>
  );
}
