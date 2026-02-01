"use client";

import { useTranslations } from "next-intl";
import { useTerminModal } from "./TerminModalProvider";

export default function TerminModalInline() {
  const { open } = useTerminModal();
  const t = useTranslations("nav");

  return (
      <button
          type="button"
          onClick={open}
          aria-haspopup="dialog"
          className="inline-flex items-center justify-center rounded-xl px-6 py-3 bg-gradient-to-r from-gold to-gold-light text-black text-sm uppercase tracking-widest shadow-gold hover:shadow-gold transition"
      >
        {t("cta")}
      </button>
  );
}