import { notFound } from "next/navigation";
import { getRequestConfig } from "next-intl/server";

// Single source of truth for locales
export const LOCALES = ["de", "en", "ru"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "de";

function normalizeLocale(input: unknown): Locale {
  const raw = typeof input === "string" ? input : DEFAULT_LOCALE;
  const short = raw.toLowerCase().slice(0, 2) as Locale; // "en-US" -> "en"

  if (!LOCALES.includes(short)) notFound();
  return short;
}

async function loadMessages(locale: Locale) {
  try {
    return (await import(`../../messages/${locale}.json`)).default;
  } catch {
    // If messages file is missing or broken: treat as 404, not runtime crash
    notFound();
  }
}

export default getRequestConfig(async ({ locale }) => {
  const resolved = normalizeLocale(locale);

  return {
    locale: resolved,
    messages: await loadMessages(resolved),
  };
});