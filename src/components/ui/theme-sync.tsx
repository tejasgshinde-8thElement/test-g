"use client";

import { useLayoutEffect } from "react";

import { syncThemeFromStorage, THEME_STORAGE_KEY } from "@/lib/theme";

// Re-applies the saved Light or Dark choice when React rebuilds <html> in the browser (error and
// not-found pages), where the inline init script does not run again. Also follows other tabs.
export function ThemeSync() {
  useLayoutEffect(() => {
    syncThemeFromStorage();
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === THEME_STORAGE_KEY) syncThemeFromStorage();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  return null;
}
