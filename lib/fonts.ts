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

/** Light display numerals for the seasonal welcome splash (one weight only). */
export const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300"],
  display: "swap",
});
