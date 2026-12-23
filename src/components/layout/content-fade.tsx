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
  const clickedPathRef = useRef<string | null>(null);

  // A link click records its target pathname. Back/Forward never click a link,
  // so they leave the ref empty and do not fade.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.('a[href]');
      clickedPathRef.current = link ? (link as HTMLAnchorElement).pathname : null;
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  useLayoutEffect(() => {
    // Only a real pathname change fades; first mount and refreshes do not.
    if (previousPathRef.current === pathname) return;
    previousPathRef.current = pathname;

    const expectedPath = clickedPathRef.current;
    clickedPathRef.current = null;
    if (expectedPath !== pathname) return;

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
