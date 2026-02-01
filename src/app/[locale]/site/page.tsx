import Image from "next/image";
import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { scriptFont } from "@/lib/fonts";
import TerminModalInline from "@/components/TerminModalInline";
import AurumPhilosophyAndColors from "@/components/home/AurumPhilosophyAndColors";

type Locale = "de" | "en" | "ru";

function normalizeLocale(input: string): Locale {
  const s = (input || "de").toLowerCase();
  if (s.startsWith("en")) return "en";
  if (s.startsWith("ru")) return "ru";
  return "de";
}

export default async function HomePage({
                                         params,
                                       }: {
  params: { locale: string };
}) {
  const locale = normalizeLocale(params.locale);
  const t = await getTranslations({ locale, namespace: "home" });

  // IMPORTANT: pages are under /[locale]/site/...
  const baseSite = `/${locale}/site`;

  return (
      <>
        {/* HERO */}
        <section className="relative min-h-[calc(100vh-4rem)] flex items-center px-6 overflow-hidden">
          <Image
              src="/hero-bg.webp"
              alt="AURUM"
              fill
              priority
              quality={90}
              sizes="100vw"
              className="object-cover object-center"
          />

          <div className="absolute inset-0 bg-black/65" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/70 to-black/90" />

          <div className="relative z-10 max-w-5xl mx-auto">
            <div className="flex flex-col items-center text-center">
              <Image
                  src="/logo.png"
                  alt="AURUM Logo"
                  width={110}
                  height={110}
                  priority
                  className="mb-4"
              />

              <h1 className="gold-title text-5xl md:text-7xl mb-4 font-serif tracking-widest">
                AURUM
              </h1>

              <p className={`${scriptFont.className} signature text-2xl md:text-3xl mb-4`}>
                {t("subline")}
              </p>

              <p className="text-xl md:text-2xl mb-10 font-serif opacity-90">
                {t("slogan")}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <TerminModalInline />

                {/* FIXED LINK */}
                <Link
                    href={`${baseSite}/dienstleistungen`}
                    className="inline-flex items-center justify-center rounded-xl px-6 py-3 border border-gold/40 hover:border-gold/80 transition"
                >
                  {t("servicesCta")}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* вставляем новые секции в дизайн */}
        <AurumPhilosophyAndColors locale={locale} />      </>
  );
}