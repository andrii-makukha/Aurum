import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { NextIntlClientProvider } from "next-intl";

import Header from "../../../components/Header";
import Footer from "../../../components/Footer";
import TerminModalProvider from "../../../components/TerminModalProvider";
import TerminModal from "../../../components/TerminModal";
import CookieBanner from "../../../components/CookieBanner";
import CookieHangingTab from "../../../components/CookieHangingTab";

import { locales, defaultLocale } from "../../../../i18n";

type Locale = (typeof locales)[number];

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

async function getMessages(locale: Locale) {
  try {
    return (await import(`../../../messages/${locale}.json`)).default;
  } catch {
    notFound();
  }
}

function resolveLocale(input: string | undefined): Locale {
  const v = (input ?? defaultLocale).toLowerCase();
  return locales.includes(v as Locale) ? (v as Locale) : defaultLocale;
}

export default async function LocaleLayout({
                                             children,
                                             params,
                                           }: {
  children: ReactNode;
  params: { locale: string };
}) {
  const locale = resolveLocale(params.locale);

  // Если кто-то зайдёт на /fr/... -> 404
  if (!locales.includes(locale)) notFound();

  const messages = await getMessages(locale);

  return (
      <NextIntlClientProvider locale={locale} messages={messages}>
        <TerminModalProvider modal={<TerminModal />}>
          <Header />
          <main className="pt-16 min-h-[calc(100vh-4rem)]">{children}</main>
          <Footer />

          {/* Global UI */}
          <CookieBanner />
          <CookieHangingTab />
        </TerminModalProvider>
      </NextIntlClientProvider>
  );
}