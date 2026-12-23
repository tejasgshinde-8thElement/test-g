'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const FADE_DURATION_MS = 150;

/**
 * Fades the main content in after link navigation between signed-in pages.
 * It does nothing on first mount, Back/Forward, reduced motion or browsers
 * without the Web Animations API. It never touches pointer events, focus or
 * scroll, so navigation is never delayed or blocked.
 */
export function ContentFade({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const elementRef = useRef<HTMLDivElement>(null);
  const previousPathRef = useRef(pathname);
  const skipNextRef = useRef(false);
  const currentUrlRef = useRef('');

  // Back/Forward: a capture listener flags popstate before Next handles it, so
  // the next pathname change is not faded. A hash-only Back does not change the
  // page and is ignored. A link click clears any leftover flag so it cannot
  // suppress the fade of a later link navigation.
  useEffect(() => {
    const pageUrl = () => window.location.pathname + window.location.search;
    currentUrlRef.current = pageUrl();
    const onPopState = () => {
      if (pageUrl() !== currentUrlRef.current) skipNextRef.current = true;
    };
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element | null)?.closest?.('a[href]')) {
        skipNextRef.current = false;
      }
    };
    window.addEventListener('popstate', onPopState, true);
    document.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('popstate', onPopState, true);
      document.removeEventListener('click', onClick, true);
    };
  }, []);

  useLayoutEffect(() => {
    // Only a real pathname change fades; first mount and refreshes do not.
    if (previousPathRef.current === pathname) return;
    previousPathRef.current = pathname;
    currentUrlRef.current = window.location.pathname + window.location.search;

    if (skipNextRef.current) {
      skipNextRef.current = false;
      return;
    }

    const element = elementRef.current;
    if (!element || typeof element.animate !== 'function') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    element.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: FADE_DURATION_MS,
      easing: 'ease-out',
    });
  }, [pathname]);

  return (
    <div ref={elementRef} className="min-w-0">
      {children}
    </div>
  );
}
