"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { openCookieSettings } from "@/lib/cookies/consent";

export default function Footer() {
  const t = useTranslations("footer");
  const locale = useLocale();
  const base = `/${locale}`;

  return (
      <footer className="border-t border-gold/20 mt-32">
        <div className="max-w-7xl mx-auto px-6 py-16 text-center">
          <div className="mb-10 flex justify-center">
            <Image
                src="/logo.png"
                alt="AURUM Logo"
                width={80}
                height={80}
                className="opacity-90"
            />
          </div>

          <p className="text-sm opacity-70 mb-10">
            {t("emailOnly")}
            <br />
            <a
                href="mailto:info@aurum-cleaning.de"
                aria-label="Email: info@aurum-cleaning.de"
                className="underline underline-offset-4 hover:text-gold transition"
            >
              info@aurum-cleaning.de
            </a>
          </p>

          <nav
              aria-label="Footer links"
              className="flex flex-wrap justify-center gap-6 text-xs uppercase tracking-widest opacity-50"
          >
            <Link href={`${base}/impressum`} className="hover:opacity-100 transition">
              {t("impressum")}
            </Link>
            <Link href={`${base}/datenschutz`} className="hover:opacity-100 transition">
              {t("datenschutz")}
            </Link>
            <Link href={`${base}/cookies`} className="hover:opacity-100 transition">
              {t("cookies")}
            </Link>

            {/* Cookie settings (opens modal) */}
            <button
                type="button"
                onClick={() => openCookieSettings({ source: "footer" })}
                className="hover:opacity-100 transition"
            >
              {t("cookieSettings")}
            </button>
          </nav>

          <div className="mt-10 text-xs opacity-40">
            <span className="tracking-widest">AURUM</span>{" "}
            <span className="opacity-70">— Der Goldstandard der Sauberkeit</span>
          </div>
        </div>
      </footer>
  );
}