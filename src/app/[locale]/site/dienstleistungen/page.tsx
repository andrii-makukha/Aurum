import type { Metadata } from "next";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import TerminModalInline from "@/components/TerminModalInline";
import SectionHeading from "@/components/SectionHeading";
import ServiceCard from "@/components/ServiceCard";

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
  const t = await getTranslations({ locale, namespace: "servicesPage" });

  return {
    title: `${t("hero.title")} — AURUM`,
    description: t("hero.text"),
  };
}

type ServiceKey =
    | "vip"
    | "lifestyle"
    | "after"
    | "holiday"
    | "office"
    | "organizing"
    | "concierge";

const SERVICE_META: Record<ServiceKey, { icon: string; bulletsCount: number }> = {
  vip: { icon: "🏡", bulletsCount: 4 },
  lifestyle: { icon: "💼", bulletsCount: 4 },
  after: { icon: "🛠️", bulletsCount: 4 },
  holiday: { icon: "🏨", bulletsCount: 4 },
  office: { icon: "🏥", bulletsCount: 4 },
  organizing: { icon: "👗", bulletsCount: 4 },
  concierge: { icon: "🌿", bulletsCount: 4 },
};

export default async function DienstleistungenPage({
                                                     params,
                                                   }: {
  params: { locale: string };
}) {
  const locale = normalizeLocale(params.locale);
  const t = await getTranslations({ locale, namespace: "servicesPage" });
  const base = `/${locale}`;

  const servicesOrder: ServiceKey[] = [
    "vip",
    "lifestyle",
    "after",
    "holiday",
    "office",
    "organizing",
    "concierge",
  ];

  return (
      <div className="px-6">
        {/* HERO */}
        <section className="max-w-7xl mx-auto pt-16 md:pt-24 pb-10 md:pb-16">
          <div className="relative overflow-hidden rounded-3xl border border-gold/25 bg-black">
            <div className="pointer-events-none absolute inset-0 opacity-60">
              <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full border border-gold/15" />
              <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full border border-gold/10" />
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/40 to-transparent" />
            </div>

            <div className="relative p-8 md:p-14">
              <p className="text-xs uppercase tracking-[0.35em] opacity-70">
                {t("hero.kicker")}
              </p>

              <h1 className="mt-4 font-serif text-4xl md:text-6xl tracking-widest">
                {t("hero.title")}
              </h1>

              <p className="mt-4 max-w-3xl text-base md:text-lg opacity-80 leading-relaxed">
                {t("hero.text")}
              </p>

              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <TerminModalInline />
                <Link
                    href={`${base}/galerie`}
                    className="inline-flex items-center justify-center rounded-xl px-6 py-3 border border-gold/35 hover:border-gold/70 transition"
                >
                  {t("hero.galleryCta")}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* PHILOSOPHIE */}
        <section className="max-w-7xl mx-auto pb-10 md:pb-16">
          <SectionHeading
              kicker={t("philosophy.kicker")}
              title={t("philosophy.title")}
              subtitle={t("philosophy.subtitle")}
          />

          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {(["discretion", "value", "precision"] as const).map((k) => (
                <div
                    key={k}
                    className="rounded-2xl border border-gold/20 bg-black/40 p-6 hover:border-gold/40 transition"
                >
                  <h3 className="font-serif text-xl tracking-wide">
                    {t(`philosophy.cards.${k}.title`)}
                  </h3>
                  <p className="mt-3 text-sm opacity-75 leading-relaxed">
                    {t(`philosophy.cards.${k}.text`)}
                  </p>
                </div>
            ))}
          </div>
        </section>

        {/* SERVICES */}
        <section className="max-w-7xl mx-auto pb-16 md:pb-24">
          <SectionHeading
              kicker={t("list.kicker")}
              title={t("list.title")}
              subtitle={t("list.subtitle")}
          />

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-2 gap-6">
            {servicesOrder.map((key) => {
              const meta = SERVICE_META[key];
              const bullets = Array.from({ length: meta.bulletsCount }, (_, i) =>
                  t(`list.items.${key}.bullets.${i + 1}`)
              );

              return (
                  <ServiceCard
                      key={key}
                      icon={meta.icon}
                      title={t(`list.items.${key}.title`)}
                      subtitle={t(`list.items.${key}.subtitle`)}
                      bullets={bullets}
                  />
              );
            })}
          </div>

          {/* CTA block */}
          <div className="mt-12 rounded-3xl border border-gold/25 bg-black/40 p-8 md:p-12">
            <h3 className="font-serif text-2xl md:text-3xl tracking-wide">
              {t("cta.title")}
            </h3>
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