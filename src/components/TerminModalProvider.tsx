"use client";

import React, { createContext, useContext, useMemo, useState } from "react";

type TerminModalContextValue = {
  open: () => void;
  close: () => void;
  isOpen: boolean;
};

const TerminModalContext = createContext<TerminModalContextValue | null>(null);

export function useTerminModal() {
  const ctx = useContext(TerminModalContext);
  if (!ctx) {
    throw new Error("useTerminModal must be used within TerminModalProvider");
  }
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

  const value = useMemo<TerminModalContextValue>(
      () => ({
        isOpen,
        open: () => setIsOpen(true),
        close: () => setIsOpen(false),
      }),
      [isOpen]
  );

  return (
      <TerminModalContext.Provider value={value}>
        {children}
        {/* модалку рендерим один раз */}
        {React.isValidElement(modal)
            ? React.cloneElement(modal as React.ReactElement<any>, { isOpen })
            : null}
      </TerminModalContext.Provider>
  );
}
