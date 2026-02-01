import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";

export const metadata: Metadata = {
  title: "Impressum — AURUM",
  description: "Impressum gemäß § 5 TMG",
};

export default function ImpressumPage() {
  return (
      <div className="px-6">
        <section className="max-w-4xl mx-auto pt-16 md:pt-24 pb-16">
          <SectionHeading kicker="Rechtliches" title="Impressum" />

          <div className="mt-10 space-y-6 text-sm opacity-80 leading-relaxed">
            <div className="rounded-2xl border border-gold/20 bg-black/40 p-6">
              <p className="font-medium">Angaben gemäß § 5 TMG</p>
              <p className="mt-3">
                <strong>AURUM</strong> — Exklusive Reinigungsdienste
                <br />
                Inhaberin: Aurika Makukha
                <br />
                Adresse: [Straße, Hausnummer]
                <br />
                PLZ Ort: [PLZ, Ort]
                <br />
                Deutschland
              </p>
            </div>

            <div className="rounded-2xl border border-gold/20 bg-black/40 p-6">
              <p className="font-medium">Kontakt</p>
              <p className="mt-3">
                E-Mail: <span className="underline underline-offset-4">[info@domain.de]</span>
                <br />
                Telefon: [optional]
              </p>
            </div>

            <div className="rounded-2xl border border-gold/20 bg-black/40 p-6">
              <p className="font-medium">Umsatzsteuer</p>
              <p className="mt-3">
                Umsatzsteuer-Identifikationsnummer gemäß §27 a Umsatzsteuergesetz:
                <br />
                [falls vorhanden]
              </p>
            </div>

            <div className="rounded-2xl border border-gold/20 bg-black/40 p-6">
              <p className="font-medium">Haftung für Inhalte</p>
              <p className="mt-3">
                Die Inhalte dieser Website wurden mit größtmöglicher Sorgfalt erstellt. Für die
                Richtigkeit, Vollständigkeit und Aktualität der Inhalte übernehmen wir keine Gewähr.
              </p>
            </div>

            <div className="rounded-2xl border border-gold/20 bg-black/40 p-6">
              <p className="font-medium">Haftung für Links</p>
              <p className="mt-3">
                Diese Website enthält ggf. Links zu externen Websites Dritter, auf deren Inhalte wir
                keinen Einfluss haben. Für diese fremden Inhalte übernehmen wir keine Gewähr.
              </p>
            </div>

            <p className="text-xs opacity-60">
              Hinweis: Bitte ersetzen Sie die Platzhalter in eckigen Klammern durch Ihre echten Daten.
            </p>
          </div>
        </section>
      </div>
  );
}
