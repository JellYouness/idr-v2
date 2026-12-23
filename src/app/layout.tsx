import type { Metadata } from "next";
import { preload } from "react-dom";
import "./globals.css";
import { siteMeta } from "@/lib/portfolio-content";
import { CustomCursor } from "@/components/layout/CustomCursor";
import { ScrollFx } from "@/components/layout/ScrollFx";
import { RevealOnScroll } from "@/components/layout/RevealOnScroll";
import { ScrollPlayhead } from "@/components/layout/ScrollPlayhead";
import { SectionSideNav } from "@/components/layout/SectionSideNav";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: `${siteMeta.name} — ${siteMeta.roleLine}`,
  description: siteMeta.description,
};

/**
 * The three weights used at the top of the page, copied from the Adobe kit's
 * stylesheet so they start downloading without waiting for it. If the kit is
 * published again these can change: the site still works, just a bit slower.
 */
const FONT_FILES = [
  "https://use.typekit.net/af/26b618/000000000000000077586b59/31/l?primer=7cdcb44be4a7db8877ffa5c0007b8dd865b3bbc383831fe2ea177f62257a9191&fvd=n4&v=3",
  "https://use.typekit.net/af/db8d0b/00000000000000007758da2b/31/l?subset_id=2&fvd=n5&v=3",
  "https://use.typekit.net/af/5c9bb8/00000000000000007735d694/31/l?subset_id=2&fvd=n6&v=3",
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  for (const href of FONT_FILES) preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });

  return (
    <html lang="en">
      <head>
        {/* Adobe Fonts web project with Futura PT (licensed through Adobe). */}
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://p.typekit.net" />
        <link rel="stylesheet" href="https://use.typekit.net/ltp5pec.css" />
      </head>
      <body className="min-h-dvh font-sans antialiased">
        <SectionSideNav />
        <RevealOnScroll />
        <ScrollPlayhead />
        <CustomCursor />
        <ScrollFx />
        {children}
        <SiteFooter site={siteMeta} />
      </body>
    </html>
  );
}
