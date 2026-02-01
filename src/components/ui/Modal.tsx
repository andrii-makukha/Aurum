"use client";

import * as React from "react";

function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

/**
 * Single global event name. Parent (state owner) should listen to this and set open=false.
 */
export const MODAL_CLOSE_EVENT = "aurum:modal:close";

export type ModalCloseDetail = {
  source?: "esc" | "backdrop" | "button" | string;
  id?: string; // optional if you have multiple modals
};

export function requestModalClose(detail?: ModalCloseDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<ModalCloseDetail>(MODAL_CLOSE_EVENT, { detail }));
}

type ModalProps = {
  open: boolean;

  /** Optional id if you have multiple modals and want to close a specific one */
  id?: string;

  /** Accessible label if you don't render a visible title */
  ariaLabel?: string;

  /** If true — close on backdrop click (default true) */
  closeOnBackdrop?: boolean;

  /** If true — close on Escape (default true) */
  closeOnEsc?: boolean;

  /** Lock body scroll while open (default true) */
  lockScroll?: boolean;

  children: React.ReactNode;
};

export function Modal({
                        open,
                        id,
                        ariaLabel,
                        closeOnBackdrop = true,
                        closeOnEsc = true,
                        lockScroll = true,
                        children,
                      }: ModalProps) {
  const overlayRef = React.useRef<HTMLDivElement | null>(null);
  const lastActiveRef = React.useRef<HTMLElement | null>(null);

  const close = React.useCallback(
      (source: ModalCloseDetail["source"]) => {
        requestModalClose({ source, id });
      },
      [id]
  );

  // remember last focused element before open
  React.useEffect(() => {
    if (!open) return;
    lastActiveRef.current = document.activeElement as HTMLElement | null;
  }, [open]);

  // ESC handler
  React.useEffect(() => {
    if (!open || !closeOnEsc) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close("esc");
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, closeOnEsc, close]);

  // scroll lock
  React.useEffect(() => {
    if (!open || !lockScroll) return;

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prev;
    };
  }, [open, lockScroll]);

  // focus overlay when opened + restore focus when closed
  React.useEffect(() => {
    if (!open) {
      const el = lastActiveRef.current;
      if (el && typeof el.focus === "function") {
        queueMicrotask(() => el.focus());
      }
      return;
    }

    const t = window.setTimeout(() => overlayRef.current?.focus(), 0);
    return () => window.clearTimeout(t);
  }, [open]);

  if (!open) return null;

  return (
      <div
          ref={overlayRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel}
          className={cn(
              "fixed inset-0 z-[70] flex items-center justify-center px-6",
              "outline-none"
          )}
      >
        {/* Backdrop */}
        <button
            type="button"
            aria-label="Close modal"
            className="absolute inset-0 bg-black/70"
            onClick={closeOnBackdrop ? () => close("backdrop") : undefined}
        />

        {/* Content */}
        <div className="relative w-full max-w-2xl">{children}</div>
      </div>
  );
}

type ModalPanelProps = {
  className?: string;
  children: React.ReactNode;
};

export function ModalPanel({ className, children }: ModalPanelProps) {
  return (
      <div
          className={cn(
              "relative rounded-3xl border border-gold/25 bg-bg/95 backdrop-blur",
              "p-6 md:p-8",
              "shadow-[0_30px_80px_rgba(0,0,0,0.7)]",
              className
          )}
      >
        {children}
      </div>
  );
}

type ModalHeaderProps = {
  kicker?: string;
  title?: string;
  subtitle?: string;
  right?: React.ReactNode;
  className?: string;
};

export function ModalHeader({
                              kicker,
                              title,
                              subtitle,
                              right,
                              className,
                            }: ModalHeaderProps) {
  return (
      <div className={cn("flex items-start justify-between gap-4", className)}>
        <div>
          {kicker ? (
              <p className="text-xs uppercase tracking-[0.35em] opacity-60">
                {kicker}
              </p>
          ) : null}

          {title ? (
              <h2 className="mt-2 font-serif text-2xl md:text-3xl tracking-wide">
                {title}
              </h2>
          ) : null}

          {subtitle ? (
              <p className="mt-3 text-sm md:text-base opacity-70 leading-relaxed">
                {subtitle}
              </p>
          ) : null}
        </div>

        {right ? <div className="shrink-0">{right}</div> : null}
      </div>
  );
}

export function ModalBody({
                            className,
                            children,
                          }: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn("mt-6", className)}>{children}</div>;
}

export function ModalFooter({
                              className,
                              children,
                            }: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
      <div
          className={cn(
              "mt-6 pt-2 flex flex-col sm:flex-row gap-3 justify-end",
              className
          )}
      >
        {children}
      </div>
  );
}