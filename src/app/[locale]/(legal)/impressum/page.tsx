import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import SectionHeading from "@/components/SectionHeading";

type Locale = "de" | "en" | "ru";

function normalizeLocale(input: string): Locale {
  const s = (input || "de").toLowerCase();
  if (s.startsWith("en")) return "en";
  if (s.startsWith("ru")) return "ru";
  return "de";
}

export async function generateMetadata({
                                         params,
                                       }: {
  params: { locale: string };
}): Promise<Metadata> {
  const t = await getTranslations({ locale: params.locale, namespace: "impressumPage" });

  return {
    title: t("meta.title"),
    description: t("meta.description"),
  };
}

export default async function ImpressumPage({
                                              params,
                                            }: {
  params: { locale: string };
}) {
  const locale = normalizeLocale(params.locale);
  const t = await getTranslations({ locale: params.locale, namespace: "impressumPage" });

  // Показываем дисклеймер только для переводов (EN/RU).
  // Немецкая версия в Германии обычно считается юридически релевантной.
  const showDisclaimer = locale !== "de";

  return (
      <div className="px-6">
        <section className="max-w-4xl mx-auto pt-16 md:pt-24 pb-16">
          <SectionHeading
              kicker={t("heading.kicker")}
              title={t("heading.title")}
              subtitle={t("heading.subtitle")}
          />

          {showDisclaimer ? (
              <div className="mt-8 rounded-2xl border border-gold/15 bg-black/30 p-5 text-xs opacity-75 leading-relaxed">
                {t("disclaimer")}
              </div>
          ) : null}

          <div className="mt-10 space-y-6 text-sm opacity-80 leading-relaxed">
            {/* Provider */}
            <div className="rounded-2xl border border-gold/20 bg-black/40 p-6">
              <p className="font-medium">{t("sections.provider.title")}</p>
              <p className="mt-3 whitespace-pre-line">{t("sections.provider.body")}</p>
            </div>

            {/* Contact */}
            <div className="rounded-2xl border border-gold/20 bg-black/40 p-6">
              <p className="font-medium">{t("sections.contact.title")}</p>
              <p className="mt-3 whitespace-pre-line">{t("sections.contact.body")}</p>
            </div>

            {/* Liability content */}
            <div className="rounded-2xl border border-gold/20 bg-black/40 p-6">
              <p className="font-medium">{t("sections.liabilityContent.title")}</p>
              <p className="mt-3 whitespace-pre-line">{t("sections.liabilityContent.body")}</p>
            </div>

            {/* Liability links */}
            <div className="rounded-2xl border border-gold/20 bg-black/40 p-6">
              <p className="font-medium">{t("sections.liabilityLinks.title")}</p>
              <p className="mt-3 whitespace-pre-line">{t("sections.liabilityLinks.body")}</p>
            </div>

            {/* Copyright */}
            <div className="rounded-2xl border border-gold/20 bg-black/40 p-6">
              <p className="font-medium">{t("sections.copyright.title")}</p>
              <p className="mt-3 whitespace-pre-line">{t("sections.copyright.body")}</p>
            </div>

            {/* Dispute resolution */}
            <div className="rounded-2xl border border-gold/20 bg-black/40 p-6">
              <p className="font-medium">{t("sections.dispute.title")}</p>
              <p className="mt-3 whitespace-pre-line">{t("sections.dispute.body")}</p>
            </div>
          </div>
        </section>
      </div>
  );
}