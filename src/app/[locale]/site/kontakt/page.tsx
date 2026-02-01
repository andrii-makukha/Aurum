import type { Metadata } from "next";
import Link from "next/link";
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
  const t = await getTranslations({ locale, namespace: "contact" });

  return {
    title: `${t("title")} — AURUM`,
    description: t("subtitle"),
  };
}

export default async function KontaktPage({
                                            params,
                                          }: {
  params: { locale: string };
}) {
  const locale = normalizeLocale(params.locale);
  const t = await getTranslations({ locale, namespace: "contact" });
  const base = `/${locale}`;

  return (
      <div className="px-6">
        {/* HERO */}
        <section className="max-w-7xl mx-auto pt-16 md:pt-24 pb-10 md:pb-16">
          <div className="relative overflow-hidden rounded-3xl border border-gold/25 bg-black/40 p-8 md:p-14">
            <div className="pointer-events-none absolute inset-0 opacity-60">
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gold/35 to-transparent" />
              <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full border border-gold/12" />
              <div className="absolute -bottom-28 -right-28 w-96 h-96 rounded-full border border-gold/10" />
            </div>

            <div className="relative max-w-4xl">
              <p className="text-xs uppercase tracking-[0.35em] opacity-60">
                {t("kicker")}
              </p>

              <h1 className="mt-3 font-serif text-3xl md:text-4xl tracking-wide">
                {t("title")}
              </h1>

              <p className="mt-4 text-sm md:text-base opacity-70 leading-relaxed">
                {t("subtitle")}
              </p>

              <div className="mt-10 flex flex-col sm:flex-row gap-3">
                <a
                    href="mailto:info@aurum-cleaning.de"
                    className="inline-flex items-center justify-center rounded-xl px-6 py-3 border border-gold/40 hover:border-gold/80 transition"
                >
                  {t("emailCta")}
                </a>

                <TerminModalInline />
              </div>
            </div>
          </div>
        </section>

        {/* CONTENT GRID */}
        <section className="max-w-7xl mx-auto pb-16 md:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Card: Email */}
            <div className="rounded-3xl border border-gold/20 bg-black/40 p-8">
              <p className="text-xs uppercase tracking-[0.35em] opacity-60">
                {t("cards.email.kicker")}
              </p>
              <h2 className="mt-3 font-serif text-2xl tracking-wide">
                {t("cards.email.title")}
              </h2>

              <p className="mt-4 opacity-75 leading-relaxed">
                {t("cards.email.text")}
              </p>

              <div className="mt-6">
                <a
                    href="mailto:info@aurum-cleaning.de"
                    className="underline underline-offset-4 hover:text-gold transition"
                >
                  info@aurum-cleaning.de
                </a>
              </div>

              <p className="mt-6 text-xs opacity-55">{t("cards.email.hint")}</p>
            </div>

            {/* Card: How it works */}
            <div className="rounded-3xl border border-gold/20 bg-black/40 p-8 lg:col-span-2">
              <p className="text-xs uppercase tracking-[0.35em] opacity-60">
                {t("cards.flow.kicker")}
              </p>
              <h2 className="mt-3 font-serif text-2xl tracking-wide">
                {t("cards.flow.title")}
              </h2>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                {(["1", "2", "3"] as const).map((step) => (
                    <div
                        key={step}
                        className="rounded-2xl border border-gold/15 bg-black/30 p-5"
                    >
                      <p className="text-xs uppercase tracking-[0.35em] opacity-60">
                        {t(`cards.flow.steps.${step}.kicker`)}
                      </p>
                      <p className="mt-2 font-medium">
                        {t(`cards.flow.steps.${step}.title`)}
                      </p>
                      <p className="mt-2 text-sm opacity-70 leading-relaxed">
                        {t(`cards.flow.steps.${step}.text`)}
                      </p>
                    </div>
                ))}
              </div>

              <div className="mt-8 rounded-2xl border border-gold/15 bg-black/30 p-6">
                <p className="text-sm opacity-80 leading-relaxed">
                  <span className="font-medium">{t("cards.flow.noteLabel")}</span>{" "}
                  {t("cards.flow.noteText")}
                </p>
              </div>
            </div>

            {/* Card: Languages + Region */}
            <div className="rounded-3xl border border-gold/20 bg-black/40 p-8 lg:col-span-2">
              <p className="text-xs uppercase tracking-[0.35em] opacity-60">
                {t("cards.service.kicker")}
              </p>
              <h2 className="mt-3 font-serif text-2xl tracking-wide">
                {t("cards.service.title")}
              </h2>

              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl border border-gold/15 bg-black/30 p-6">
                  <p className="text-xs uppercase tracking-[0.35em] opacity-60">
                    {t("cards.service.region.kicker")}
                  </p>
                  <p className="mt-2 font-medium">
                    {t("cards.service.region.title")}
                  </p>
                  <p className="mt-2 text-sm opacity-70 leading-relaxed">
                    {t("cards.service.region.text")}
                  </p>
                </div>

                <div className="rounded-2xl border border-gold/15 bg-black/30 p-6">
                  <p className="text-xs uppercase tracking-[0.35em] opacity-60">
                    {t("cards.service.lang.kicker")}
                  </p>
                  <p className="mt-2 font-medium">
                    {t("cards.service.lang.title")}
                  </p>
                  <p className="mt-2 text-sm opacity-70 leading-relaxed">
                    {t("cards.service.lang.text")}
                  </p>
                </div>
              </div>

              <div className="mt-8 text-xs opacity-55">
                {t("legal.prefix")}{" "}
                <Link
                    className="underline underline-offset-4 hover:text-gold transition"
                    href={`${base}/datenschutz`}
                >
                  {t("legal.datenschutz")}
                </Link>{" "}
                ·{" "}
                <Link
                    className="underline underline-offset-4 hover:text-gold transition"
                    href={`${base}/impressum`}
                >
                  {t("legal.impressum")}
                </Link>{" "}
                ·{" "}
                <Link
                    className="underline underline-offset-4 hover:text-gold transition"
                    href={`${base}/cookies`}
                >
                  {t("legal.cookies")}
                </Link>
              </div>
            </div>

            {/* Card: Minimal FAQ */}
            <div className="rounded-3xl border border-gold/20 bg-black/40 p-8">
              <p className="text-xs uppercase tracking-[0.35em] opacity-60">
                {t("cards.faq.kicker")}
              </p>
              <h2 className="mt-3 font-serif text-2xl tracking-wide">
                {t("cards.faq.title")}
              </h2>

              <div className="mt-6 space-y-5 text-sm opacity-75 leading-relaxed">
                {(["1", "2", "3"] as const).map((q) => (
                    <div key={q}>
                      <p className="font-medium opacity-90">
                        {t(`cards.faq.items.${q}.q`)}
                      </p>
                      <p className="mt-1">{t(`cards.faq.items.${q}.a`)}</p>
                    </div>
                ))}
              </div>

              <div className="mt-8">
                <TerminModalInline />
              </div>
            </div>
          </div>
        </section>
      </div>
  );
}