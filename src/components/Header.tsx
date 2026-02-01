"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import LanguageSwitcher from "./LanguageSwitcher";
import { useTerminModal } from "./TerminModalProvider";

function cx(...classes: Array<string | false | undefined | null>) {
  return classes.filter(Boolean).join(" ");
}

function BurgerIcon({ open }: { open: boolean }) {
  return (
      <span className="relative block h-5 w-6" aria-hidden="true">
      <span
          className={cx(
              "absolute left-0 top-0 block h-[2px] w-6 rounded-full bg-gold/90 transition-transform duration-200",
              open && "translate-y-[9px] rotate-45"
          )}
      />
      <span
          className={cx(
              "absolute left-0 top-[9px] block h-[2px] w-6 rounded-full bg-gold/90 transition-opacity duration-200",
              open ? "opacity-0" : "opacity-100"
          )}
      />
      <span
          className={cx(
              "absolute left-0 top-[18px] block h-[2px] w-6 rounded-full bg-gold/90 transition-transform duration-200",
              open && "translate-y-[-9px] -rotate-45"
          )}
      />
    </span>
  );
}

export default function Header() {
  const { open: openTermin } = useTerminModal();
  const tNav = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();

  // Routing:
  // pages are: /{locale}/site/...
  // locale root is: /{locale}
  const localeBase = `/${locale}`;
  const base = `/${locale}/site`;

  const links = useMemo(
      () => [
        { href: `${base}/dienstleistungen`, label: tNav("services") },
        { href: `${base}/galerie`, label: tNav("gallery") },
        { href: `${base}/ueber-mich`, label: tNav("about") },
        { href: `${base}/kontakt`, label: tNav("contact") },
      ],
      [base, tNav]
  );

  const [mobileOpen, setMobileOpen] = useState(false);

  function isActive(href: string) {
    return pathname === href || pathname?.startsWith(href + "/");
  }

  // Close mobile menu on route change (safety)
  useEffect(() => {
    setMobileOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  // ESC closes mobile menu
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (!mobileOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  return (
      <header className="fixed top-0 left-0 right-0 z-40 bg-bg/80 backdrop-blur border-b border-gold/20">
        <div className="max-w-[90rem] mx-auto px-6 md:px-8 h-16 flex items-center justify-between">
          {/* Logo */}
          <Link
              href={localeBase}
              className="flex items-center gap-3"
              aria-label="AURUM Home"
          >
            <Image
                src="/logo.png"
                alt="AURUM"
                width={34}
                height={34}
                className="opacity-95"
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8 text-sm uppercase tracking-widest">
            {links.map((l) => (
                <Link
                    key={l.href}
                    href={l.href}
                    className={cx(
                        "transition",
                        isActive(l.href)
                            ? "text-gold opacity-100"
                            : "opacity-80 hover:opacity-100"
                    )}
                    aria-current={isActive(l.href) ? "page" : undefined}
                >
                  {l.label}
                </Link>
            ))}
          </nav>

          {/* Right side (Desktop) */}
          <div className="hidden md:flex items-center gap-4">
            <LanguageSwitcher />
          </div>

          {/* Mobile controls */}
          <div className="md:hidden flex items-center gap-3">
            <LanguageSwitcher />

            <button
                type="button"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label={mobileOpen ? tNav("menuClose") : tNav("menuOpen")}
                aria-expanded={mobileOpen}
                aria-controls="mobile-nav"
                className={cx(
                    "h-11 w-11 rounded-2xl",
                    "border border-gold/40 bg-bg/70 backdrop-blur",
                    "shadow-[0_12px_30px_rgba(0,0,0,0.55)]",
                    "flex items-center justify-center",
                    "hover:border-gold/80 transition",
                    // must sit above overlay+panel
                    "relative z-[90]"
                )}
            >
              <BurgerIcon open={mobileOpen} />
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
            <div className="md:hidden">
              {/* Overlay */}
              <div
                  className={cx(
                      "fixed inset-0 z-[60]",
                      "bg-black/55",
                      "supports-[backdrop-filter]:bg-black/22",
                      "supports-[backdrop-filter]:backdrop-blur-2xl",
                      "supports-[backdrop-filter]:backdrop-saturate-150",
                      "before:content-[''] before:absolute before:inset-0",
                      "before:bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.15),rgba(0,0,0,0.75))]"
                  )}
                  onClick={() => setMobileOpen(false)}
                  aria-hidden="true"
              />

              {/* Panel */}
              <div
                  id="mobile-nav"
                  className={cx(
                      "fixed top-16 left-0 right-0 z-[70]",
                      "border-t border-gold/15",
                      "bg-black/72 supports-[backdrop-filter]:bg-bg/70",
                      "supports-[backdrop-filter]:backdrop-blur-xl",
                      "shadow-[0_30px_80px_rgba(0,0,0,0.65)]",
                      "relative"
                  )}
              >
                <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-black/25 via-black/10 to-black/35" />

                <div className="relative max-w-[90rem] mx-auto px-6 md:px-8 py-5 flex flex-col gap-2">
                  {links.map((l) => (
                      <Link
                          key={l.href}
                          href={l.href}
                          onClick={() => setMobileOpen(false)}
                          className={cx(
                              "py-3 px-3 rounded-xl",
                              "text-sm uppercase tracking-widest transition",
                              isActive(l.href)
                                  ? "text-gold bg-white/5 ring-1 ring-gold/25"
                                  : "text-white/90 hover:text-white hover:bg-white/5 hover:ring-1 hover:ring-gold/15"
                          )}
                      >
                        {l.label}
                      </Link>
                  ))}

                  <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false);
                        openTermin();
                      }}
                      className="mt-2 w-full rounded-2xl bg-gradient-to-r from-gold to-gold-light px-5 py-3 text-black text-sm uppercase tracking-widest shadow-gold hover:shadow-[0_0_35px_rgba(212,175,55,0.35)] transition"
                  >
                    {tNav("cta")}
                  </button>
                </div>
              </div>
            </div>
        )}
      </header>
  );
}