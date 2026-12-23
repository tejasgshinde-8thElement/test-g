"use client";

import "./globals.css";
import { StatusScreen } from "@/components/layout/status-screen";
import { Button } from "@/components/ui/button";
import { ThemeSync } from "@/components/ui/theme-sync";
import { GENERIC_ERROR_MESSAGE } from "@/lib/errors";
import { geist } from "@/lib/fonts";
import { themeInitScript } from "@/lib/theme";

// Replaces the root layout, so it renders its own html and body. Never shows error details.
export default function GlobalError({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={geist.variable}>
      <head>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <ThemeSync />
        <StatusScreen
          title={GENERIC_ERROR_MESSAGE}
          action={
            <Button type="button" onClick={() => retry()}>
              Try again
            </Button>
          }
        />
      </body>
    </html>
  );
}
