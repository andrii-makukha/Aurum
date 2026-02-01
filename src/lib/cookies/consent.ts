export type Consent = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  timestamp: string; // ISO
};

export const STORAGE_KEY = "aurum_cookie_consent_v1";
export const COOKIE_SETTINGS_EVENT = "aurum:cookie-settings";

/** Narrow type guard: validates shape to avoid broken JSON causing weird state */
function isConsent(v: unknown): v is Consent {
  if (!v || typeof v !== "object") return false;

  const o = v as Record<string, unknown>;
  return (
      o.necessary === true &&
      typeof o.analytics === "boolean" &&
      typeof o.marketing === "boolean" &&
      typeof o.timestamp === "string" &&
      o.timestamp.length >= 10
  );
}

function safeGetItem(key: string): string | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(key);
  } catch {
    // localStorage may be blocked (Safari private mode, strict settings)
    return null;
  }
}

function safeSetItem(key: string, value: string): boolean {
  try {
    if (typeof window === "undefined") return false;
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function readConsent(): Consent | null {
  const raw = safeGetItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw);
    return isConsent(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function writeConsent(partial: Omit<Consent, "timestamp">): Consent {
  const consent: Consent = { ...partial, timestamp: new Date().toISOString() };

  // If storage is not available, we still return consent (UI can proceed),
  // but banner may reappear on next visit — acceptable fallback.
  safeSetItem(STORAGE_KEY, JSON.stringify(consent));

  return consent;
}

export function openCookieSettings(detail?: { source?: string }) {
  if (typeof window === "undefined") return;

  // CustomEvent allows future extension without breaking listeners
  window.dispatchEvent(new CustomEvent(COOKIE_SETTINGS_EVENT, { detail }));
}