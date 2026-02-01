import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";

export const metadata: Metadata = {
  title: "Cookies — AURUM",
  description: "Informationen und Einstellungen zu Cookies",
};

export default function CookiesPage() {
  return (
      <div className="px-6">
        <section className="max-w-4xl mx-auto pt-16 md:pt-24 pb-16">
          <SectionHeading kicker="Rechtliches" title="Cookies" />

          <div className="mt-10 space-y-6 text-sm opacity-80 leading-relaxed">
            <div className="rounded-2xl border border-gold/20 bg-black/40 p-6">
              <p className="font-medium">Notwendige Speicherung</p>
              <p className="mt-3">
                Wir speichern Ihre Cookie-Auswahl lokal (LocalStorage), damit der Banner nicht bei jedem
                Besuch erneut erscheint.
              </p>
            </div>

            <div className="rounded-2xl border border-gold/20 bg-black/40 p-6">
              <p className="font-medium">Optionale Kategorien</p>
              <p className="mt-3">
                Analytics und Marketing sind optional und werden nur verwendet, sofern entsprechende Tools
                tatsächlich integriert sind. Sie können Ihre Auswahl jederzeit über den Banner anpassen
                (Button „Einstellungen“).
              </p>
            </div>

            <p className="text-xs opacity-60">
              Tipp: Wenn Sie später Google Analytics / Meta Pixel etc. integrieren, müssen diese Kategorien
              technisch wirklich an die Zustimmung gekoppelt werden.
            </p>
          </div>
        </section>
      </div>
  );
}
