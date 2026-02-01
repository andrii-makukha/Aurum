import type { Metadata } from "next";
import SectionHeading from "@/components/SectionHeading";

export const metadata: Metadata = {
  title: "Datenschutzerklärung — AURUM",
  description: "Informationen zur Verarbeitung personenbezogener Daten",
};

export default function DatenschutzPage() {
  return (
      <div className="px-6">
        <section className="max-w-4xl mx-auto pt-16 md:pt-24 pb-16">
          <SectionHeading kicker="Rechtliches" title="Datenschutzerklärung" />

          <div className="mt-10 space-y-6 text-sm opacity-80 leading-relaxed">
            <div className="rounded-2xl border border-gold/20 bg-black/40 p-6">
              <p className="font-medium">1. Verantwortlicher</p>
              <p className="mt-3">
                Verantwortlich für die Datenverarbeitung:
                <br />
                Aurika Makukha — AURUM
                <br />
                Adresse: [Straße, Hausnummer], [PLZ Ort], Deutschland
                <br />
                E-Mail: [info@domain.de]
              </p>
            </div>

            <div className="rounded-2xl border border-gold/20 bg-black/40 p-6">
              <p className="font-medium">2. Allgemeine Hinweise</p>
              <p className="mt-3">
                Wir verarbeiten personenbezogene Daten nur im Rahmen der gesetzlichen Bestimmungen
                (DSGVO, BDSG). Diese Erklärung informiert über Art, Umfang und Zweck der Verarbeitung.
              </p>
            </div>

            <div className="rounded-2xl border border-gold/20 bg-black/40 p-6">
              <p className="font-medium">3. Anfrageformular („Termin anfragen“)</p>
              <p className="mt-3">
                Wenn Sie uns über das Formular kontaktieren, verarbeiten wir die von Ihnen angegebenen
                Daten (Name, Kontakt, gewünschte Dienstleistung, Nachricht) zur Bearbeitung Ihrer
                Anfrage und zur Kontaktaufnahme.
              </p>
              <p className="mt-3">
                <strong>Rechtsgrundlage:</strong> Art. 6 Abs. 1 lit. b DSGVO (vorvertragliche Maßnahmen)
                bzw. Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an der Bearbeitung von Anfragen).
              </p>
              <p className="mt-3">
                <strong>Datei-Uploads:</strong> Wenn Sie Fotos hochladen, verarbeiten wir diese ausschließlich
                zur Einschätzung Ihres Anliegens. Bitte laden Sie nur relevante Bilder hoch.
              </p>
            </div>

            <div className="rounded-2xl border border-gold/20 bg-black/40 p-6">
              <p className="font-medium">4. Cookies</p>
              <p className="mt-3">
                Wir verwenden notwendige Cookies/LocalStorage, um Ihre Cookie-Auswahl zu speichern. Optional
                können Analytics/Marketing aktiviert werden (nur sofern tatsächlich eingesetzt).
              </p>
            </div>

            <div className="rounded-2xl border border-gold/20 bg-black/40 p-6">
              <p className="font-medium">5. Speicherdauer</p>
              <p className="mt-3">
                Wir speichern Daten nur so lange, wie es für die Bearbeitung der Anfrage erforderlich ist
                oder gesetzliche Aufbewahrungspflichten bestehen.
              </p>
            </div>

            <div className="rounded-2xl border border-gold/20 bg-black/40 p-6">
              <p className="font-medium">6. Ihre Rechte</p>
              <p className="mt-3">
                Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung,
                Datenübertragbarkeit sowie Widerspruch. Zudem besteht ein Beschwerderecht bei einer
                Aufsichtsbehörde.
              </p>
            </div>

            <p className="text-xs opacity-60">
              Hinweis: Diese Vorlage ersetzt keine Rechtsberatung. Bitte lassen Sie Rechtstexte bei Bedarf
              prüfen, insbesondere wenn Tracking/Analytics aktiv eingesetzt wird.
            </p>
          </div>
        </section>
      </div>
  );
}
