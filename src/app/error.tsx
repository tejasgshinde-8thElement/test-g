"use client";

import { Button } from "@/components/ui/button";
import { GENERIC_ERROR_MESSAGE } from "@/lib/errors";

// Shows only the friendly message: never the error text or digest.
export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="space-y-4 text-center">
        <h1 className="text-lg font-semibold">{GENERIC_ERROR_MESSAGE}</h1>
        <Button type="button" variant="outline" onClick={() => retry()}>
          Try again
        </Button>
      </div>
    </main>
  );
}
