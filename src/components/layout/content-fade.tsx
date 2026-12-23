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

  // Back/Forward fires popstate before the new page renders: remember it so
  // the next pathname change is not faded.
  useEffect(() => {
    const onPopState = () => {
      skipNextRef.current = true;
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useLayoutEffect(() => {
    // Only a real pathname change fades; first mount and refreshes do not.
    if (previousPathRef.current === pathname) return;
    previousPathRef.current = pathname;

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
