import localFont from "next/font/local";

// Kept in the repository: builds failed at random when Google Fonts returned addresses Next.js 15 cannot read.
export const playfair = localFont({
  src: [
    { path: "./fonts/playfair-display-latin-wght-normal.woff2", style: "normal", weight: "400 900" },
    { path: "./fonts/playfair-display-latin-wght-italic.woff2", style: "italic", weight: "400 900" },
  ],
  variable: "--font-display",
  display: "swap",
});

export const inter = localFont({
  src: "./fonts/inter-latin-wght-normal.woff2",
  variable: "--font-body",
  weight: "100 900",
  display: "swap",
});

/**
 * Quiet display: light numerals on the seasonal welcome splash, and the
 * oversized engraved-caps headline over the home hero slider.
 */
export const cormorant = localFont({
  src: "./fonts/cormorant-garamond-latin-wght-normal.woff2",
  variable: "--font-quiet",
  weight: "300 700",
  display: "swap",
});
