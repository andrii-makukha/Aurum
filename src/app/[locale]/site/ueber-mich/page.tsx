import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";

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
  const t = await getTranslations({ locale, namespace: "about" });

  return {
    title: `${t("title")} — AURUM`,
    description: t("subtitle"),
  };
}

export default async function UeberMichPage({
                                              params,
                                            }: {
  params: { locale: string };
}) {
  const locale = normalizeLocale(params.locale);
  const t = await getTranslations({ locale, namespace: "about" });

  return (
      <div className="px-6">
        {/* HERO */}
        <section className="max-w-7xl mx-auto pt-16 md:pt-24 pb-10 md:pb-16">
          <div className="rounded-3xl border border-gold/25 bg-black/40 p-8 md:p-14">
            <p className="text-xs uppercase tracking-[0.35em] opacity-60">
              {t("kicker")}
            </p>
            <h1 className="mt-3 font-serif text-3xl md:text-4xl tracking-wide">
              {t("title")}
            </h1>
            <p className="mt-4 text-sm md:text-base opacity-70 leading-relaxed max-w-4xl">
              {t("subtitle")}
            </p>

            <div className="mt-10">
              <TerminModalInline />
            </div>
          </div>
        </section>

        {/* CONTENT */}
        <section className="max-w-7xl mx-auto pb-16 md:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Portrait */}
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-3xl border border-gold/20 bg-black/40">
                <div className="pointer-events-none absolute inset-0 opacity-60">
                  <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/30 to-transparent" />
                </div>

                {/* поменяй путь, когда будет реальное фото */}
                <div className="relative aspect-[4/5]">
                  <Image
                      src="/about-aurika.webp"
                      alt="Aurika Makukha"
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 40vw"
                  />
                </div>
              </div>
            </div>

            {/* Text */}
            <div className="lg:col-span-7">
              <div className="rounded-3xl border border-gold/20 bg-black/40 p-8 md:p-10">
                <h2 className="font-serif text-2xl md:text-3xl tracking-wide">
                  {t("sectionTitle")}
                </h2>

                <div className="mt-6 space-y-5 text-sm md:text-base opacity-80 leading-relaxed">
                  <p>{t("p1")}</p>
                  <p>{t("p2")}</p>
                  <p>{t("p3")}</p>
                </div>

                <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-gold/15 bg-black/30 p-6">
                    <p className="text-xs uppercase tracking-[0.35em] opacity-60">
                      {t("philosophy.kicker")}
                    </p>
                    <p className="mt-2 font-medium">{t("philosophy.title")}</p>
                    <p className="mt-2 text-sm opacity-70 leading-relaxed">
                      {t("philosophy.text")}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-gold/15 bg-black/30 p-6">
                    <p className="text-xs uppercase tracking-[0.35em] opacity-60">
                      {t("promise.kicker")}
                    </p>
                    <p className="mt-2 font-medium">{t("promise.title")}</p>
                    <p className="mt-2 text-sm opacity-70 leading-relaxed">
                      {t("promise.text")}
                    </p>
                  </div>
                </div>

                <div className="mt-10 rounded-2xl border border-gold/15 bg-black/30 p-6">
                  <p className="font-serif text-lg md:text-xl opacity-90">
                    {t("signature")}
                  </p>
                </div>

                <div className="mt-8">
                  <TerminModalInline />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
  );
}