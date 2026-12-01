import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { pageMetadata } from "./metadata";
import Starfield from "./starfield";
import "./globals.css";

// Fonts are self-hosted from npm packages (latin subset only), so the page
// makes no requests to Google Fonts. That matters for readers in mainland China.
// Body text is set in a serif, like a paper; the sans is for interface bits.
const serif = localFont({
  src: [
    {
      path: "../node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-opsz-normal.woff2",
      weight: "200 900",
      style: "normal",
    },
    {
      path: "../node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-opsz-italic.woff2",
      weight: "200 900",
      style: "italic",
    },
  ],
  variable: "--font-serif",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const sans = localFont({
  src: "../node_modules/@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-normal.woff2",
  weight: "100 700",
  style: "normal",
  variable: "--font-sans",
  display: "swap",
});

const mono = localFont({
  src: "../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2",
  weight: "400",
  style: "normal",
  variable: "--font-mono",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
});

export const viewport: Viewport = {
  themeColor: "#0a1020",
  colorScheme: "dark",
};

// The English homepage's metadata; app/zh/page.tsx has its own.
export function generateMetadata(): Promise<Metadata> {
  return pageMetadata("en");
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The language switch and the Chinese page change lang, so it may differ from the server’s.
    <html lang="en" suppressHydrationWarning className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <Starfield />
        {children}
      </body>
    </html>
  );
}
