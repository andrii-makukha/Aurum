"use client";

import Link from "next/link";
import { useLocale } from "next-intl";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

const LOCALES = ["de", "en", "ru"] as const;
type Locale = (typeof LOCALES)[number];

function isLocaleSegment(seg: string): seg is Locale {
  return (LOCALES as readonly string[]).includes(seg);
}

function switchLocalePath(pathname: string, nextLocale: Locale) {
  // pathname example: /de/galerie or /en or /ru/(legal)/cookies etc.
  const parts = pathname.split("/"); // ["", "de", "galerie"]
  const first = parts[1] ?? "";

  // If current path already contains a locale, replace it
  if (isLocaleSegment(first)) {
    parts[1] = nextLocale;
    const out = parts.join("/");
    return out === "" ? `/${nextLocale}` : out;
  }

  // Otherwise, prefix with locale (fallback safety)
  // Ensure single slash
  const clean = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return `/${nextLocale}${clean === "/" ? "" : clean}`;
}

function GlobeIcon() {
  return (
      <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          className="opacity-90"
      >
        <path
            d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z"
            stroke="rgba(212,175,55,0.95)"
            strokeWidth="1.5"
        />
        <path
            d="M3.5 12h17"
            stroke="rgba(212,175,55,0.6)"
            strokeWidth="1.5"
            strokeLinecap="round"
        />
        <path
            d="M12 3c2.6 2.6 4 5.9 4 9s-1.4 6.4-4 9c-2.6-2.6-4-5.9-4-9s1.4-6.4 4-9Z"
            stroke="rgba(212,175,55,0.6)"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
        />
        <path
            d="M6.5 7.8c1.6 1 3.5 1.6 5.5 1.6s3.9-.6 5.5-1.6"
            stroke="rgba(212,175,55,0.55)"
            strokeWidth="1.5"
            strokeLinecap="round"
        />
        <path
            d="M6.5 16.2c1.6-1 3.5-1.6 5.5-1.6s3.9.6 5.5 1.6"
            stroke="rgba(212,175,55,0.55)"
            strokeWidth="1.5"
            strokeLinecap="round"
        />
      </svg>
  );
}

export default function LanguageSwitcher() {
  const locale = useLocale() as Locale;
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();

  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const query = searchParams?.toString();
  const items = useMemo(() => {
    return LOCALES.filter((l) => l !== locale).map((l) => {
      const hrefBase = switchLocalePath(pathname, l);
      const href = query ? `${hrefBase}?${query}` : hrefBase;
      return { locale: l, href };
    });
  }, [locale, pathname, query]);

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!rootRef.current) return;
      if (!rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, []);

  return (
      <div ref={rootRef} className="relative">
        <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="
          inline-flex items-center gap-2
          rounded-xl border border-gold/25 bg-black/30
          px-3 py-2
          text-xs uppercase tracking-widest
          opacity-90 hover:opacity-100
          transition
        "
            aria-label="Language selector"
            aria-haspopup="menu"
            aria-expanded={open}
        >
        <span className="inline-flex items-center gap-2">
          <GlobeIcon />
          <span>{locale.toUpperCase()}</span>
        </span>
          <span className={`transition ${open ? "rotate-180" : ""}`}>▾</span>
        </button>

        {open && (
            <div
                role="menu"
                aria-label="Language menu"
                className="
            absolute right-0 mt-2 w-32
            rounded-2xl border border-gold/25
            bg-bg/95 backdrop-blur
            shadow-[0_18px_45px_rgba(0,0,0,0.6)]
            overflow-hidden
          "
            >
              {items.map((it) => (
                  <Link
                      key={it.locale}
                      href={it.href}
                      role="menuitem"
                      onClick={() => setOpen(false)}
                      className="
                flex items-center gap-2 px-4 py-3
                text-xs uppercase tracking-widest
                opacity-80 hover:opacity-100
                hover:bg-black/40
                transition
              "
                  >
              <span className="inline-flex items-center justify-center w-5">
                <GlobeIcon />
              </span>
                    <span>{it.locale.toUpperCase()}</span>
                  </Link>
              ))}
            </div>
        )}
      </div>
  );
}