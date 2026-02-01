import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import SectionHeading from "@/components/SectionHeading";

type Locale = "de" | "en" | "ru";

function normalizeLocale(input: string): Locale {
  const s = (input || "de").toLowerCase();
  if (s.startsWith("en")) return "en";
  if (s.startsWith("ru")) return "ru";
  return "de";
}

function safeT<T extends (...args: any[]) => any>(t: T) {
  return (key: string) => {
    try {
      return t(key as any);
    } catch {
      return "";
    }
  };
}

export async function generateMetadata({
                                         params,
                                       }: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = normalizeLocale(params.locale);
  const t = await getTranslations({ locale, namespace: "cookiesPage" });

  return {
    title: t("meta.title"),
    description: t("meta.description"),
  };
}

export default async function CookiesPage({
                                            params,
                                          }: {
  params: { locale: string };
}) {
  const locale = normalizeLocale(params.locale);

  // important for next-intl + app router caching/static behavior
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "cookiesPage" });
  const tSafe = safeT(t);

  const sections = ["necessary", "analytics", "marketing", "change"] as const;

  const notes = tSafe("notes");

  return (
      <div className="px-6">
        <section className="max-w-4xl mx-auto pt-16 md:pt-24 pb-16">
          <SectionHeading
              kicker={t("heading.kicker")}
              title={t("heading.title")}
              subtitle={t("heading.subtitle")}
          />

          <div className="mt-10 space-y-6 text-sm opacity-80 leading-relaxed">
            {sections.map((k) => (
                <div
                    key={k}
                    className="rounded-2xl border border-gold/20 bg-black/40 p-6"
                >
                  <p className="font-medium">{t(`sections.${k}.title`)}</p>
                  <p className="mt-3 whitespace-pre-line">{t(`sections.${k}.body`)}</p>
                </div>
            ))}

            {notes ? (
                <p className="text-xs opacity-60 whitespace-pre-line">{notes}</p>
            ) : null}
          </div>
        </section>
      </div>
  );
}