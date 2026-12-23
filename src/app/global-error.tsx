"use client";

import "./globals.css";
import { Button } from "@/components/ui/button";
import { GENERIC_ERROR_MESSAGE } from "@/lib/errors";

// Replaces the root layout, so it renders its own html and body. Never shows error details.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <main className="flex min-h-screen items-center justify-center p-6">
          <div className="space-y-4 text-center">
            <h1 className="text-lg font-semibold">{GENERIC_ERROR_MESSAGE}</h1>
            <Button type="button" variant="outline" onClick={() => retry()}>
              Try again
            </Button>
          </div>
        </main>
      </body>
    </html>
  );
}
