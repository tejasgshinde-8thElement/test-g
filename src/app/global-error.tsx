"use client";

import "./globals.css";
import { Button } from "@/components/ui/button";
import { GENERIC_ERROR_MESSAGE } from "@/lib/errors";
import { ThemeSync } from "@/components/ui/theme-sync";
import { geist } from "@/lib/fonts";
import { themeInitScript } from "@/lib/theme";

// Replaces the root layout, so it renders its own html and body. Never shows error details.
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" suppressHydrationWarning className={geist.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ThemeSync />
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
