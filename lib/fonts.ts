import { Playfair_Display, Inter, Cormorant_Garamond } from "next/font/google";

export const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["500", "700", "800"],
  style: ["normal", "italic"],
  display: "swap",
});

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600"],
  display: "swap",
});

/**
 * Quiet display: light numerals on the seasonal welcome splash, and the
 * oversized engraved-caps headline over the home hero slider.
 */
export const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-quiet",
  weight: ["300", "400", "500"],
  display: "swap",
});
