"use client";

import { useTerminModal } from "./TerminModalProvider";

export default function TerminModalInline() {
  const { open } = useTerminModal();

  return (
      <button
          onClick={open}
          className="inline-flex items-center justify-center rounded-xl px-6 py-3 bg-gradient-to-r from-gold to-gold-light text-black font-medium shadow-gold hover:shadow-gold transition"
      >
        Termin anfragen
      </button>
  );
}
