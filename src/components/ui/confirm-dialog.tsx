"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: React.ReactNode;
  onConfirm: () => void | Promise<void>;
  confirmLabel?: string;
  cancelLabel?: string;
  // Shown when onConfirm throws or rejects. The error's own message is never shown.
  errorMessage?: string;
  // Where focus goes after closing if the button that opened the dialog is gone.
  fallbackFocusRef?: React.RefObject<HTMLElement | null>;
  className?: string;
};

const FOCUSABLE = 'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])';

function isUsable(element: HTMLElement | null | undefined): element is HTMLElement {
  if (!element || !element.isConnected) return false;
  if ("disabled" in element && (element as HTMLButtonElement).disabled) return false;
  return element.getAttribute("aria-disabled") !== "true";
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  errorMessage = "Something went wrong. Please try again.",
  fallbackFocusRef,
  className,
}: ConfirmDialogProps) {
  const titleId = React.useId();
  const descriptionId = React.useId();
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const cancelRef = React.useRef<HTMLButtonElement>(null);
  const openerRef = React.useRef<HTMLElement | null>(null);
  const pendingRef = React.useRef(false);
  const pointerDownOnBackdropRef = React.useRef(false);
  const frameRef = React.useRef<number | null>(null);
  const shownRef = React.useRef(false);
  const fallbackRef = React.useRef(fallbackFocusRef);
  React.useEffect(() => {
    fallbackRef.current = fallbackFocusRef;
  });

  function restoreFocus() {
    const opener = openerRef.current;
    openerRef.current = null;
    const fallback = fallbackRef.current?.current;
    const target = isUsable(opener)
      ? opener
      : isUsable(fallback)
        ? fallback
        : document.querySelector<HTMLElement>("main");
    target?.focus();
  }

  const [pending, setPending] = React.useState(false);
  const [failed, setFailed] = React.useState(false);
  const [prevOpen, setPrevOpen] = React.useState(open);

  // A new opening starts without the old error.
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) setFailed(false);
  }

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      if (!dialog.open) {
        const active = document.activeElement;
        openerRef.current = active instanceof HTMLElement ? active : null;
        dialog.showModal();
        shownRef.current = true;
        cancelRef.current?.focus();
      } else if (!shownRef.current) {
        // Effects re-run in development Strict Mode: the dialog is still open.
        shownRef.current = true;
        cancelRef.current?.focus();
      }
      return;
    }

    if (dialog.open) {
      dialog.close();
      shownRef.current = false;
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = null;
        restoreFocus();
      });
    }
  }, [open]);

  // Unmounting while open or mid-close: the parent removed the opener and dialog together.
  React.useEffect(
    () => () => {
      const wasPending = frameRef.current !== null;
      if (wasPending) cancelAnimationFrame(frameRef.current!);
      if (shownRef.current || wasPending) {
        shownRef.current = false;
        restoreFocus();
      }
    },
    [],
  );

  function handleKeyDown(event: React.KeyboardEvent<HTMLDialogElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      if (!pendingRef.current) onOpenChange(false);
      return;
    }
    if (event.key !== "Tab") return;

    const dialog = dialogRef.current;
    if (!dialog) return;
    const items = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
      (item) => !item.hasAttribute("disabled"),
    );
    if (items.length === 0) {
      event.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === dialog)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function handleCancel() {
    if (pendingRef.current) return;
    onOpenChange(false);
  }

  async function handleConfirm() {
    if (pendingRef.current) return;
    pendingRef.current = true;
    setPending(true);
    setFailed(false);
    try {
      await onConfirm();
      pendingRef.current = false;
      setPending(false);
      onOpenChange(false);
    } catch {
      pendingRef.current = false;
      setPending(false);
      setFailed(true);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onKeyDown={handleKeyDown}
      onCancel={(event) => {
        // The browser fires this on Escape even when focus is outside the dialog.
        event.preventDefault();
        if (!pendingRef.current) onOpenChange(false);
      }}
      onPointerDown={(event) => {
        pointerDownOnBackdropRef.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        const onBackdrop = pointerDownOnBackdropRef.current && event.target === event.currentTarget;
        pointerDownOnBackdropRef.current = false;
        if (onBackdrop && !pendingRef.current) onOpenChange(false);
      }}
      className={cn(
        "m-auto w-[calc(100%-2rem)] max-w-md rounded-card border border-border bg-card p-0 text-foreground shadow-popover",
        "scale-95 opacity-0 transition-[opacity,scale,overlay,display] transition-discrete duration-150 ease-out",
        "open:scale-100 open:opacity-100 starting:open:scale-95 starting:open:opacity-0",
        "backdrop:bg-overlay backdrop:opacity-0 backdrop:transition-[opacity,overlay,display] backdrop:transition-discrete backdrop:duration-150",
        "open:backdrop:opacity-100 starting:open:backdrop:opacity-0",
        "motion-reduce:transition-none motion-reduce:backdrop:transition-none",
        className,
      )}
    >
      <div className="flex flex-col gap-4 p-6">
        <div className="flex flex-col gap-2">
          <h2 id={titleId} className="text-base font-semibold text-foreground">
            {title}
          </h2>
          <div id={descriptionId} className="text-sm text-muted-foreground">
            {description}
          </div>
        </div>
        {failed ? <Alert variant="destructive">{errorMessage}</Alert> : null}
        <div className="flex justify-end gap-2">
          <Button
            ref={cancelRef}
            type="button"
            variant="outline"
            aria-disabled={pending || undefined}
            onClick={handleCancel}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            aria-disabled={pending || undefined}
            aria-busy={pending || undefined}
            onClick={handleConfirm}
          >
            {pending ? (
              <Loader2 aria-hidden="true" className="size-4 motion-safe:animate-spin" />
            ) : null}
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
