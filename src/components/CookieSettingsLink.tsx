"use client";

import { openCookieSettings } from "@/lib/cookies/consent";
import { useTranslations } from "next-intl";

export default function CookieSettingsLink() {
  const t = useTranslations("cookie");

  return (
      <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => openCookieSettings({ source: "footer" })}
          className="opacity-80 hover:opacity-100 transition underline underline-offset-4"
      >
        {t("footerLink")}
      </button>
  );
}