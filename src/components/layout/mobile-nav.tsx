'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { AnimationEvent, KeyboardEvent, MouseEvent, SyntheticEvent } from 'react';
import { usePathname } from 'next/navigation';
import { Menu } from 'lucide-react';

import { NavLinks } from '@/components/layout/nav-links';
import { Button } from '@/components/ui/button';

type PanelState = 'closed' | 'open' | 'closing';

const CLOSE_FALLBACK_MS = 200;
const DESKTOP_QUERY = '(min-width: 64rem)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const DIALOG_ID = 'mobile-nav-dialog';

export function MobileNav() {
  const pathname = usePathname();
  const [state, setStateValue] = useState<PanelState>('closed');
  const stateRef = useRef<PanelState>('closed');
  const dialogRef = useRef<HTMLDialogElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setState = useCallback((next: PanelState) => {
    stateRef.current = next;
    setStateValue(next);
  }, []);

  const clearCloseTimeout = useCallback(() => {
    if (timeoutRef.current !== null) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const finishClose = useCallback(() => {
    clearCloseTimeout();
    dialogRef.current?.close();
  }, [clearCloseTimeout]);

  const requestClose = useCallback(() => {
    if (stateRef.current !== 'open') return;
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) {
      finishClose();
      return;
    }
    setState('closing');
    clearCloseTimeout();
    timeoutRef.current = setTimeout(finishClose, CLOSE_FALLBACK_MS);
  }, [clearCloseTimeout, finishClose, setState]);

  const open = () => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    clearCloseTimeout();
    setState('open');
    dialog.showModal();
  };

  // Close when the route changes while the panel is open.
  // A pick from the panel is already closing it with animation; any other
  // navigation just closes it (the close event resets state and focus).
  useEffect(() => {
    if (stateRef.current === 'open') dialogRef.current?.close();
  }, [pathname]);

  // Close when the viewport grows to the desktop layout.
  useEffect(() => {
    const query = window.matchMedia(DESKTOP_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) requestClose();
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, [requestClose]);

  useEffect(() => clearCloseTimeout, [clearCloseTimeout]);

  const onKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      requestClose();
    }
  };

  // Fallback so the browser's own instant close never runs.
  const onCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    requestClose();
  };

  const onClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) requestClose();
  };

  const onAnimationEnd = (event: AnimationEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current && stateRef.current === 'closing') {
      finishClose();
    }
  };

  const onClose = () => {
    if (dialogRef.current?.open) return;
    clearCloseTimeout();
    setState('closed');
    menuButtonRef.current?.focus();
  };

  return (
    <div className="contents">
      <Button
        ref={menuButtonRef}
        type="button"
        variant="ghost"
        aria-label="Open navigation"
        aria-expanded={state === 'open'}
        aria-controls={DIALOG_ID}
        onClick={open}
        className="size-9 shrink-0 px-0 lg:hidden"
      >
        <Menu aria-hidden="true" className="size-5" />
      </Button>
      <dialog
        ref={dialogRef}
        id={DIALOG_ID}
        data-state={state}
        aria-label="Navigation"
        onKeyDown={onKeyDown}
        onCancel={onCancel}
        onClick={onClick}
        onClose={onClose}
        onAnimationEnd={onAnimationEnd}
        className="fixed inset-y-0 left-0 m-0 h-dvh max-h-none w-72 max-w-[85vw] border-0 border-r border-border bg-card p-0 text-foreground shadow-popover backdrop:bg-background/70 data-[state=closing]:animate-panel-out data-[state=closing]:backdrop:animate-backdrop-out data-[state=open]:animate-panel-in data-[state=open]:backdrop:animate-backdrop-in motion-reduce:animate-none motion-reduce:backdrop:animate-none"
      >
        <div className="h-full overflow-y-auto">
          <nav aria-label="Main" className="p-3">
            <NavLinks onNavigate={requestClose} />
          </nav>
        </div>
      </dialog>
    </div>
  );
}
