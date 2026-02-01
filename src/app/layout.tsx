import "./globals.css";
import { Cormorant_Upright } from "next/font/google";
import Header from "../components/Header";
import Footer from "../components/Footer";
import TerminModalProvider from "../components/TerminModalProvider";
import TerminModal from "../components/TerminModal";
import CookieBanner from "../components/CookieBanner";
import CookieHangingTab from "../components/CookieHangingTab";

export const scriptFont = Cormorant_Upright({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

export const metadata = {
  title: "AURUM — Der Goldstandard der Sauberkeit",
  description: "Exklusive Reinigungsdienste by Aurika Makukha",
};

export default function RootLayout({
                                     children,
                                   }: {
  children: React.ReactNode;
}) {
  return (
      <html lang="de">
      <body>
      <TerminModalProvider modal={<TerminModal />}>
        <Header />
        <main className="pt-16">{children}</main>
        <Footer />
        <CookieBanner />
        <CookieHangingTab />
      </TerminModalProvider>
      </body>
      </html>
  );
}
