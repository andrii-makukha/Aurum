import { Allura, Cinzel, Montserrat } from "next/font/google";

// Handwritten signature (used for the "signature" line)
export const scriptFont = Allura({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

// Elegant serif for headings / brand tone
export const serifFont = Cinzel({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  display: "swap",
});

// Clean sans for body text
export const sansFont = Montserrat({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});