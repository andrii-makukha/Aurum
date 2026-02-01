import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import SectionHeading from "@/components/SectionHeading";
import LuxurySlider from "@/components/LuxurySlider";
import TerminModalInline from "@/components/TerminModalInline";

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
  const locale = normalizeLocale(params.locale);
  const t = await getTranslations({ locale, namespace: "galleryPage" });

  return {
    title: `${t("heading.title")} — AURUM`,
    description: t("heading.subtitle"),
  };
}

const ITEMS = ["01", "02", "03", "04"] as const;

export default async function GaleriePage({
                                            params,
                                          }: {
  params: { locale: string };
}) {
  const locale = normalizeLocale(params.locale);
  const t = await getTranslations({ locale, namespace: "galleryPage" });

  const GALLERY = ITEMS.map((id) => ({
    src: `/images/gallery-${id}.webp`,
    alt: t(`items.${id}.alt`),
    caption: t(`items.${id}.caption`),
  }));

  return (
      <div className="px-6">
        <section className="max-w-7xl mx-auto pt-16 md:pt-24 pb-10 md:pb-16">
          <SectionHeading
              kicker={t("heading.kicker")}
              title={t("heading.title")}
              subtitle={t("heading.subtitle")}
          />
        </section>

        <section className="max-w-7xl mx-auto pb-12 md:pb-20">
          <LuxurySlider items={GALLERY} />
        </section>

        <section className="max-w-7xl mx-auto pb-16 md:pb-24">
          <div className="rounded-3xl border border-gold/25 bg-black/40 p-8 md:p-12">
            <h2 className="font-serif text-2xl md:text-3xl tracking-wide">
              {t("cta.title")}
            </h2>
            <p className="mt-3 opacity-75 max-w-3xl leading-relaxed">
              {t("cta.text")}
            </p>
            <div className="mt-6">
              <TerminModalInline />
            </div>
          </div>
        </section>
      </div>
  );
}