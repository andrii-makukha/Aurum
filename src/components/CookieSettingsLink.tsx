"use client";

import { COOKIE_SETTINGS_EVENT } from "./CookieBanner";

export default function CookieSettingsLink() {
  return (
      <button
          type="button"
          onClick={() => window.dispatchEvent(new Event(COOKIE_SETTINGS_EVENT))}
          className="hover:opacity-100 transition"
      >
        Cookie-Einstellungen
      </button>
  );
}
