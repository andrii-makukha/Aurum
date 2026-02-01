"use client";

import { useEffect, useState } from "react";

type Consent = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  timestamp: string;
};

const STORAGE_KEY = "aurum_cookie_consent_v1";
export const COOKIE_SETTINGS_EVENT = "aurum:cookie-settings";

function readConsent(): Consent | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Consent;
  } catch {
    return null;
  }
}

function writeConsent(partial: Omit<Consent, "timestamp">) {
  const consent: Consent = { ...partial, timestamp: new Date().toISOString() };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(consent));
  return consent;
}

export default function CookieBanner() {
  const [showBanner, setShowBanner] = useState(false);
  const [openSettings, setOpenSettings] = useState(false);

  // settings state
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  function hydrateFromExisting() {
    const existing = readConsent();
    if (existing) {
      setAnalytics(Boolean(existing.analytics));
      setMarketing(Boolean(existing.marketing));
    } else {
      setAnalytics(false);
      setMarketing(false);
    }
  }

  useEffect(() => {
    const existing = readConsent();
    // если согласия нет — показываем баннер
    if (!existing) setShowBanner(true);

    // слушаем внешнюю кнопку "Cookie-Einstellungen"
    const onOpenSettings = () => {
      hydrateFromExisting();
      setOpenSettings(true);
      setShowBanner(false); // при открытии настроек баннер не нужен
    };

    window.addEventListener(COOKIE_SETTINGS_EVENT, onOpenSettings as EventListener);

    return () => {
      window.removeEventListener(COOKIE_SETTINGS_EVENT, onOpenSettings as EventListener);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function acceptAll() {
    writeConsent({ necessary: true, analytics: true, marketing: true });
    setShowBanner(false);
    setOpenSettings(false);
  }

  function acceptNecessaryOnly() {
    writeConsent({ necessary: true, analytics: false, marketing: false });
    setShowBanner(false);
    setOpenSettings(false);
  }

  function saveSelection() {
    writeConsent({ necessary: true, analytics, marketing });
    setShowBanner(false);
    setOpenSettings(false);
  }

  return (
      <>
        {/* Banner (только если нет согласия) */}
        {showBanner && (
            <div className="fixed bottom-4 left-4 right-4 z-[60]">
              <div className="max-w-5xl mx-auto rounded-2xl border border-gold/25 bg-bg/90 backdrop-blur p-5 md:p-6 shadow-2xl">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="max-w-3xl">
                    <p className="text-xs uppercase tracking-[0.35em] opacity-70">
                      Cookies & Datenschutz
                    </p>
                    <p className="mt-2 text-sm opacity-80 leading-relaxed">
                      Wir verwenden notwendige Cookies für grundlegende Funktionen. Optional können Sie
                      Analytics und Marketing erlauben. Sie können Ihre Auswahl jederzeit anpassen.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
                    <button
                        onClick={() => {
                          hydrateFromExisting();
                          setOpenSettings(true);
                          setShowBanner(false);
                        }}
                        className="rounded-xl px-4 py-2 border border-gold/30 hover:border-gold/70 transition text-sm"
                    >
                      Einstellungen
                    </button>

                    <button
                        onClick={acceptNecessaryOnly}
                        className="rounded-xl px-4 py-2 border border-gold/30 hover:border-gold/70 transition text-sm"
                    >
                      Nur notwendig
                    </button>

                    <button
                        onClick={acceptAll}
                        className="rounded-xl px-4 py-2 bg-gradient-to-r from-gold to-gold-light text-black font-medium shadow-gold hover:shadow-gold transition text-sm"
                    >
                      Alle akzeptieren
                    </button>
                  </div>
                </div>
              </div>
            </div>
        )}

        {/* Settings modal (можно открыть всегда) */}
        {openSettings && (
            <div
                className="fixed inset-0 z-[70] bg-black/80 p-4 flex items-center justify-center"
                onClick={() => setOpenSettings(false)}
            >
              <div
                  className="w-full max-w-xl rounded-2xl border border-gold/40 bg-bg p-6 md:p-8 shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-serif text-2xl tracking-wide">Cookie-Einstellungen</h2>
                    <p className="mt-2 text-sm opacity-75 leading-relaxed">
                      Notwendige Cookies sind immer aktiv. Optional können Sie Analytics und Marketing
                      aktivieren.
                    </p>
                  </div>
                  <button
                      className="text-sm opacity-70 hover:opacity-100"
                      onClick={() => setOpenSettings(false)}
                  >
                    Schließen
                  </button>
                </div>

                <div className="mt-6 space-y-4">
                  <div className="rounded-2xl border border-gold/20 bg-black/40 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium">Notwendig</p>
                        <p className="text-xs opacity-70 mt-1">
                          Für grundlegende Funktionen (z. B. Consent-Speicherung).
                        </p>
                      </div>
                      <span className="text-xs uppercase tracking-widest opacity-70">
                    Immer aktiv
                  </span>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-gold/20 bg-black/40 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium">Analytics</p>
                        <p className="text-xs opacity-70 mt-1">
                          Hilft uns, die Website zu verbessern (z. B. Besucherzahlen).
                        </p>
                      </div>
                      <label className="inline-flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={analytics}
                            onChange={(e) => setAnalytics(e.target.checked)}
                        />
                        Aktiv
                      </label>
                    </div>
                  </div>

                  <div className="rounded-2xl border border-gold/20 bg-black/40 p-4">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium">Marketing</p>
                        <p className="text-xs opacity-70 mt-1">
                          Personalisierung & Marketing (nur falls eingesetzt).
                        </p>
                      </div>
                      <label className="inline-flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={marketing}
                            onChange={(e) => setMarketing(e.target.checked)}
                        />
                        Aktiv
                      </label>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex flex-col sm:flex-row gap-2 sm:justify-end">
                  <button
                      onClick={acceptNecessaryOnly}
                      className="rounded-xl px-4 py-2 border border-gold/30 hover:border-gold/70 transition text-sm"
                  >
                    Nur notwendig
                  </button>
                  <button
                      onClick={saveSelection}
                      className="rounded-xl px-4 py-2 bg-gradient-to-r from-gold to-gold-light text-black font-medium shadow-gold hover:shadow-gold transition text-sm"
                  >
                    Auswahl speichern
                  </button>
                </div>
              </div>
            </div>
        )}
      </>
  );
}
