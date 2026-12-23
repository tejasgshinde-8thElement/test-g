export type ThemeChoice = "light" | "dark" | "system";

export const THEME_STORAGE_KEY = "test-g-theme";

/** Reads the choice currently applied on <html>. Anything other than light or dark means System. */
export function getThemeChoiceFromDocument(): ThemeChoice {
  const value = document.documentElement.dataset.theme;
  return value === "light" || value === "dark" ? value : "system";
}

/** Re-applies the saved Light or Dark choice to <html>; anything else, or blocked storage, is System. */
export function syncThemeFromStorage(): void {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    // Browser storage is blocked: fall back to System.
  }
  const root = document.documentElement;
  if (saved === "light" || saved === "dark") {
    root.setAttribute("data-theme", saved);
  } else {
    root.removeAttribute("data-theme");
  }
}

/** Applies the choice right away and remembers it on this device. System removes both. */
export function applyThemeChoice(choice: ThemeChoice): void {
  const root = document.documentElement;
  if (choice === "light" || choice === "dark") {
    root.setAttribute("data-theme", choice);
  } else {
    root.removeAttribute("data-theme");
  }
  try {
    if (choice === "system") {
      localStorage.removeItem(THEME_STORAGE_KEY);
    } else {
      localStorage.setItem(THEME_STORAGE_KEY, choice);
    }
  } catch {
    // Browser storage is blocked: the choice still applies for this page view.
  }
}

/**
 * Runs in <head> before first paint. Applies a saved Light or Dark choice (System leaves the
 * attribute off so CSS follows the device), copes with blocked storage, and re-applies when
 * another tab changes or clears the saved choice.
 */
export const themeInitScript: string = `(function(){var k=${JSON.stringify(THEME_STORAGE_KEY)},d=document.documentElement;function a(){var v=null;try{v=localStorage.getItem(k)}catch(e){}if(v==="light"||v==="dark"){d.setAttribute("data-theme",v)}else{d.removeAttribute("data-theme")}}a();window.addEventListener("storage",function(e){if(e.key===null||e.key===k){a()}})})();`;
