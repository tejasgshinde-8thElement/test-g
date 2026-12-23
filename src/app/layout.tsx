import type { Metadata } from "next";
import type { ReactNode } from "react";

import { ThemeSync } from "@/components/ui/theme-sync";
import { geist } from "@/lib/fonts";
import { themeInitScript } from "@/lib/theme";

import "./globals.css";

export const metadata: Metadata = {
  title: "test-g",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={geist.variable}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ThemeSync />
        {children}
      </body>
    </html>
  );
}
