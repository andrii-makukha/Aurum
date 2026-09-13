import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { SpeedInsights } from '@vercel/speed-insights/next';
import "./globals.css";
import { locales, defaultLocale } from "../../i18n";

export const metadata: Metadata = {
  title: "AURUM — Der Goldstandard der Sauberkeit",
  description: "Exklusive Reinigungsdienste by Aurika Makukha",
};

function resolveLocale(): (typeof locales)[number] {
  // 1) header (если next-intl/мидлвар прокидывает)
  const h = headers();
  const fromHeader =
      h.get("x-next-intl-locale") ||
      h.get("x-locale") ||
      h.get("x-vercel-locale");

  const headerLocale = (fromHeader ?? "").toLowerCase();
  if (locales.includes(headerLocale as any)) return headerLocale as any;

  // 2) cookie (самый надежный вариант с next-intl middleware)
  const c = cookies();
  const cookieLocale = (c.get("NEXT_LOCALE")?.value ?? "").toLowerCase();
  if (locales.includes(cookieLocale as any)) return cookieLocale as any;

  return defaultLocale;
}

export default function RootLayout({
                                     children,
                                   }: {
  children: React.ReactNode;
}) {
  const lang = resolveLocale();

  return (
      <html lang={lang} suppressHydrationWarning>
      <body>
        {children}
        <SpeedInsights />
      </body>
      </html>
  );
}