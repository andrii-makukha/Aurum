export type CookieConsent = {
  v: number;
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  ts: number; // unix ms
};

const STORAGE_KEY = "aurum_cookie_consent";
const VERSION = 1;

export function readConsent(): CookieConsent | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CookieConsent;
    if (!parsed || typeof parsed !== "object") return null;
    if (parsed.v !== VERSION) return null;
    if (parsed.necessary !== true) return null;
    if (typeof parsed.analytics !== "boolean") return null;
    if (typeof parsed.marketing !== "boolean") return null;
    if (typeof parsed.ts !== "number") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeConsent(next: Omit<CookieConsent, "v" | "ts" | "necessary">) {
  if (typeof window === "undefined") return;
  const value: CookieConsent = {
    v: VERSION,
    necessary: true,
    analytics: !!next.analytics,
    marketing: !!next.marketing,
    ts: Date.now(),
  };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  // let other parts of app react
  window.dispatchEvent(new CustomEvent("aurum:consent-changed", { detail: value }));
}

export function clearConsent() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
  window.dispatchEvent(new CustomEvent("aurum:consent-changed", { detail: null }));
}

export const CONSENT_EVENTS = {
  OPEN_SETTINGS: "aurum:open-cookie-settings",
  CONSENT_CHANGED: "aurum:consent-changed",
} as const;

export function requestOpenCookieSettings() {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(CONSENT_EVENTS.OPEN_SETTINGS));
}