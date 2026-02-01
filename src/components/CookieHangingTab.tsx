"use client";

import { openCookieSettings, readConsent } from "@/lib/cookies/consent";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

export default function CookieHangingTab() {
  const t = useTranslations("cookie");
  const [visible, setVisible] = useState(false);

  // Show tab only after consent exists.
  // If no consent -> banner is responsible for the entry point.
  useEffect(() => {
    const c = readConsent();
    setVisible(Boolean(c));
  }, []);

  if (!visible) return null;

  return (
      <button
          type="button"
          aria-label={t("tab.aria")}
          title={t("tab.title")}
          aria-haspopup="dialog"
          onClick={() => openCookieSettings({ source: "tab" })}
          className="fixed z-[65] right-4 bottom-4 md:right-6 md:bottom-6 group"
      >
      <span
          className="
          inline-flex items-center justify-center
          h-12 w-12
          rounded-2xl
          border border-gold/35
          bg-bg/70 backdrop-blur
          shadow-[0_10px_26px_rgba(0,0,0,0.55)]
          transition-all duration-300
          group-hover:border-gold/70
          group-hover:shadow-[0_0_22px_rgba(212,175,55,0.18)]
          active:scale-[0.98]
        "
      >
        <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            className="opacity-90"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
        >
          <path
              d="M21 12.2C19.7 12 18.7 11 18.5 9.7C18.3 8.4 17.3 7.4 16 7.2C14.7 7 13.7 6 13.5 4.7C13.4 4.2 13.2 3.8 13 3.5C12.7 3.2 12.3 3 11.8 3C6.9 3 3 6.9 3 11.8C3 16.7 6.9 20.6 11.8 20.6C16.4 20.6 20.2 17.1 20.6 12.6C20.6 12.4 20.8 12.2 21 12.2Z"
              stroke="rgba(212,175,55,0.95)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
          />
          <circle cx="9" cy="12" r="1" fill="rgba(212,175,55,0.85)" />
          <circle cx="13" cy="14.5" r="1" fill="rgba(212,175,55,0.85)" />
          <circle cx="12" cy="10" r="1" fill="rgba(212,175,55,0.85)" />
        </svg>
      </span>
      </button>
  );
}