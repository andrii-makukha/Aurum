"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { COOKIE_SETTINGS_EVENT, readConsent, writeConsent } from "@/lib/cookies/consent";

function getFocusable(container: HTMLElement | null) {
  if (!container) return [];
  return Array.from(
      container.querySelectorAll<HTMLElement>(
          [
            'a[href]',
            'button:not([disabled])',
            'textarea:not([disabled])',
            'input:not([disabled])',
            'select:not([disabled])',
            '[tabindex]:not([tabindex="-1"])',
          ].join(",")
      )
  ).filter((el) => !el.hasAttribute("disabled") && !el.getAttribute("aria-hidden"));
}

export default function CookieBanner() {
  const t = useTranslations("cookie");

  const [showBanner, setShowBanner] = useState(false);
  const [openSettings, setOpenSettings] = useState(false);
  const openRef = useRef(openSettings);
  openRef.current = openSettings;

  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  const modalRef = useRef<HTMLDivElement | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);

  const titleId = useMemo(() => "cookie-settings-title", []);
  const descId = useMemo(() => "cookie-settings-desc", []);

  const hydrateFromExisting = useCallback(() => {
    const existing = readConsent();
    setAnalytics(Boolean(existing?.analytics));
    setMarketing(Boolean(existing?.marketing));
  }, []);

  const openModal = useCallback(() => {
    lastFocusRef.current = (document.activeElement as HTMLElement) || null;
    hydrateFromExisting();
    setOpenSettings(true);
    setShowBanner(false);
  }, [hydrateFromExisting]);

  /** Close modal and restore banner if consent is still missing */
  const closeModal = useCallback(() => {
    setOpenSettings(false);

    const existing = readConsent();
    setShowBanner(!existing);

    // restore focus (next tick: after DOM updates)
    queueMicrotask(() => {
      lastFocusRef.current?.focus?.();
    });
  }, []);

  // Initial check + listeners (ONE TIME)
  useEffect(() => {
    const existing = readConsent();
    setShowBanner(!existing);

    const onOpenSettings = () => openModal();
    window.addEventListener(COOKIE_SETTINGS_EVENT, onOpenSettings as EventListener);

    const onKeyDown = (e: KeyboardEvent) => {
      if (!openRef.current) return;

      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
        return;
      }

      // focus trap
      if (e.key === "Tab") {
        const focusables = getFocusable(modalRef.current);
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        const active = document.activeElement as HTMLElement | null;

        if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        } else if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);

    // Sync across tabs
    const onStorage = (ev: StorageEvent) => {
      if (ev.key !== null && ev.key !== "aurum_cookie_consent_v1") return;
      const c = readConsent();
      setShowBanner(!c);
      if (!c && openRef.current) {
        // if consent got removed, keep modal open, but reflect state
        hydrateFromExisting();
      }
    };
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener(COOKIE_SETTINGS_EVENT, onOpenSettings as EventListener);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("storage", onStorage);
    };
  }, [closeModal, hydrateFromExisting, openModal]);

  // lock scroll when modal open
  useEffect(() => {
    if (!openSettings) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [openSettings]);

  // focus first button when modal opens
  useEffect(() => {
    if (!openSettings) return;
    const focusables = getFocusable(modalRef.current);
    focusables[0]?.focus?.();
  }, [openSettings]);

  function acceptAll() {
    writeConsent({ necessary: true, analytics: true, marketing: true });
    setShowBanner(false);
    setOpenSettings(false);
    queueMicrotask(() => lastFocusRef.current?.focus?.());
  }

  function acceptNecessaryOnly() {
    writeConsent({ necessary: true, analytics: false, marketing: false });
    setShowBanner(false);
    setOpenSettings(false);
    queueMicrotask(() => lastFocusRef.current?.focus?.());
  }

  function saveSelection() {
    writeConsent({ necessary: true, analytics, marketing });
    setShowBanner(false);
    setOpenSettings(false);
    queueMicrotask(() => lastFocusRef.current?.focus?.());
  }

  return (
      <>
        {showBanner && (
            <div className="fixed bottom-4 left-4 right-4 z-[60]">
              <div className="max-w-5xl mx-auto rounded-2xl border border-gold/25 bg-bg/90 backdrop-blur p-5 md:p-6 shadow-2xl">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="max-w-3xl">
                    <p className="text-xs uppercase tracking-[0.35em] opacity-70">
                      {t("banner.kicker")}
                    </p>
                    <p className="mt-2 text-sm opacity-80 leading-relaxed">{t("banner.text")}</p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                    <button
                        type="button"
                        onClick={openModal}
                        className="rounded-xl px-4 py-2 border border-gold/30 hover:border-gold/70 transition text-sm"
                    >
                      {t("banner.settings")}
                    </button>

                    <button
                        type="button"
                        onClick={acceptNecessaryOnly}
                        className="rounded-xl px-4 py-2 border border-gold/30 hover:border-gold/70 transition text-sm"
                    >
                      {t("banner.necessary")}
                    </button>

                    <button
                        type="button"
                        onClick={acceptAll}
                        className="rounded-xl px-4 py-2 bg-gradient-to-r from-gold to-gold-light text-black font-medium shadow-gold hover:shadow-gold transition text-sm"
                    >
                      {t("banner.acceptAll")}
                    </button>
                  </div>
                </div>
              </div>
            </div>
        )}

        {openSettings && (
            <div
                className="fixed inset-0 z-[70] bg-black/80 p-4 flex items-center justify-center"
                onMouseDown={closeModal}
            >
              <div
                  ref={modalRef}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby={titleId}
                  aria-describedby={descId}
                  className="w-full max-w-xl rounded-2xl border border-gold/40 bg-bg p-6 md:p-8 shadow-2xl"
                  onMouseDown={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 id={titleId} className="font-serif text-2xl tracking-wide">
                      {t("modal.title")}
                    </h2>
                    <p id={descId} className="mt-2 text-sm opacity-75 leading-relaxed">
                      {t("modal.subtitle")}
                    </p>
                  </div>

                  <button
                      type="button"
                      className="text-sm opacity-70 hover:opacity-100"
                      onClick={closeModal}
                  >
                    {t("modal.close")}
                  </button>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="rounded-2xl border border-gold/20 bg-black/40 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium">{t("modal.necessary.title")}</p>
                        <p className="text-xs opacity-70 mt-1">{t("modal.necessary.text")}</p>
                      </div>
                      <span className="text-xs uppercase tracking-widest opacity-70">
                    {t("modal.alwaysOn")}
                  </span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-gold/20 bg-black/40 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium">{t("modal.analytics.title")}</p>
                        <p className="text-xs opacity-70 mt-1">{t("modal.analytics.text")}</p>
                      </div>
                      <label className="inline-flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={analytics}
                            onChange={(e) => setAnalytics(e.target.checked)}
                        />
                        {t("modal.active")}
                      </label>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-gold/20 bg-black/40 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium">{t("modal.marketing.title")}</p>
                        <p className="text-xs opacity-70 mt-1">{t("modal.marketing.text")}</p>
                      </div>
                      <label className="inline-flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={marketing}
                            onChange={(e) => setMarketing(e.target.checked)}
                        />
                        {t("modal.active")}
                      </label>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row gap-2 sm:justify-end">
                  <button
                      type="button"
                      onClick={acceptNecessaryOnly}
                      className="rounded-xl px-4 py-2 border border-gold/30 hover:border-gold/70 transition text-sm"
                  >
                    {t("modal.necessaryOnly")}
                  </button>
                  <button
                      type="button"
                      onClick={saveSelection}
                      className="rounded-xl px-4 py-2 bg-gradient-to-r from-gold to-gold-light text-black font-medium shadow-gold hover:shadow-gold transition text-sm"
                  >
                    {t("modal.save")}
                  </button>
                </div>
              </div>
            </div>
        )}
      </>
  );
}