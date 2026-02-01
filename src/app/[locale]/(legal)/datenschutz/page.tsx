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
  const t = await getTranslations({ locale: params.locale, namespace: "privacyPage" });
  return {
    title: t("meta.title"),
    description: t("meta.description"),
  };
}

export default async function DatenschutzPage({
                                                params,
                                              }: {
  params: { locale: string };
}) {
  const locale = normalizeLocale(params.locale);
  const t = await getTranslations({ locale: params.locale, namespace: "privacyPage" });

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
              <div className="mt-8 rounded-2xl border border-gold/15 bg-black/30 p-5 text-xs opacity-75 leading-relaxed whitespace-pre-line">
                {t("disclaimer")}
              </div>
          ) : null}

          <div className="mt-10 space-y-6 text-sm opacity-80 leading-relaxed">
            {(
                [
                  "controller",
                  "general",
                  "hosting",
                  "serverLogs",
                  "contactEmail",
                  "appointmentForm",
                  "uploads",
                  "cookies",
                  "recipients",
                  "retention",
                  "rights",
                  "complaint",
                  "security",
                  "updates",
                ] as const
            ).map((key) => (
                <div key={key} className="rounded-2xl border border-gold/20 bg-black/40 p-6">
                  <p className="font-medium">{t(`sections.${key}.title`)}</p>
                  <div className="mt-3 whitespace-pre-line">{t(`sections.${key}.body`)}</div>
                </div>
            ))}

            <p className="text-xs opacity-60 whitespace-pre-line">{t("notes")}</p>
          </div>
        </section>
      </div>
  );
}