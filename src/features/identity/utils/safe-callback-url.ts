// Reduces a callbackUrl to a path on this app, so a sign-in can never redirect
// to another site. Pure and browser-safe: used by the sign-in form and page.
export function getSafeCallbackUrl(
  raw: string | string[] | null | undefined,
  appOrigin: string,
): string {
  if (typeof raw !== 'string' || raw === '') return '/';

  let parsed: URL;
  let appUrl: URL;
  try {
    appUrl = new URL(appOrigin);
    parsed = new URL(raw, appOrigin);
  } catch {
    return '/';
  }

  if (parsed.origin !== appUrl.origin) return '/';

  const path = parsed.pathname + parsed.search + parsed.hash;
  if (!path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) return '/';
  return path;
}
