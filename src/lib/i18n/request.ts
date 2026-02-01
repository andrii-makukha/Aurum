import { notFound } from "next/navigation";
import { getRequestConfig } from "next-intl/server";

const locales = ["de", "en", "ru"] as const;
type Locale = (typeof locales)[number];

export default getRequestConfig(async ({ locale }) => {
  const resolvedLocale = (locale ?? "de") as Locale;

  if (!locales.includes(resolvedLocale)) notFound();

  return {
    locale: resolvedLocale,
    messages: (await import(`../../messages/${resolvedLocale}.json`)).default
  };
});
