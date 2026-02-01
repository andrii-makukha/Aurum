"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";

type TerminModalContextValue = {
  isOpen: boolean;
  open: () => void;
  close: () => void;
};

const TerminModalContext = createContext<TerminModalContextValue | null>(null);

export function useTerminModal() {
  const ctx = useContext(TerminModalContext);
  if (!ctx) throw new Error("useTerminModal must be used within TerminModalProvider");
  return ctx;
}

export default function TerminModalProvider({
                                              children,
                                              modal,
                                            }: {
  children: React.ReactNode;
  modal: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);

  const pathname = usePathname();
  const locale = useLocale();

  const appRef = useRef<HTMLDivElement | null>(null);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  const value = useMemo(
      () => ({ isOpen, open, close }),
      [isOpen, open, close]
  );

  // Close on route or locale change (prevents "stuck" modal)
  useEffect(() => {
    setIsOpen(false);
  }, [pathname, locale]);

  // Close on ESC (single source of truth)
  useEffect(() => {
    if (!isOpen) return;

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  // Accessibility: make background inert while modal is open
  useEffect(() => {
    const el = appRef.current;
    if (!el) return;

    if (isOpen) {
      el.setAttribute("aria-hidden", "true");
      el.setAttribute("inert", "");
    } else {
      el.removeAttribute("aria-hidden");
      el.removeAttribute("inert");
    }
  }, [isOpen]);

  // Lock scroll when open (+ prevent layout shift)
  useEffect(() => {
    if (!isOpen) return;

    const body = document.body;
    const prevOverflow = body.style.overflow;
    const prevPaddingRight = body.style.paddingRight;

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = "hidden";
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;

    return () => {
      body.style.overflow = prevOverflow;
      body.style.paddingRight = prevPaddingRight;
    };
  }, [isOpen]);

  return (
      <TerminModalContext.Provider value={value}>
        <div ref={appRef}>{children}</div>
        {isOpen ? modal : null}
      </TerminModalContext.Provider>
  );
}