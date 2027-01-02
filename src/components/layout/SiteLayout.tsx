import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import "@/app/globals.css";
import { contentFor } from "@/lib/content";
import type { Lang } from "@/lib/i18n";
import { shareCard, SITE_URL } from "@/lib/i18n";
import { uiFor } from "@/lib/ui-text";
import { KitFonts } from "@/components/layout/KitFonts";
import { CustomCursor } from "@/components/layout/CustomCursor";
import { ScrollFx } from "@/components/layout/ScrollFx";
import { RevealOnScroll } from "@/components/layout/RevealOnScroll";
import { ScrollPlayhead } from "@/components/layout/ScrollPlayhead";
import { SectionSideNav } from "@/components/layout/SectionSideNav";
import { SiteFooter } from "@/components/layout/SiteFooter";

export function siteMetadata(lang: Lang): Metadata {
  const { siteMeta } = contentFor(lang);
  const title = `${siteMeta.name} — ${siteMeta.roleLine.replace(/\s+/g, " ")}`;
  return {
    metadataBase: new URL(SITE_URL),
    title,
    description: siteMeta.description,
    ...shareCard(lang, { title, description: siteMeta.description }),
  };
}

export const siteViewport: Viewport = { themeColor: "#0a0a0a" };

/**
 * The three weights used at the top of the page, copied from the Adobe kit's
 * stylesheet so they start downloading with the page. The same addresses are in globals.css.
 */
const FONT_FILES = [
  "https://use.typekit.net/af/26b618/000000000000000077586b59/31/l?primer=7cdcb44be4a7db8877ffa5c0007b8dd865b3bbc383831fe2ea177f62257a9191&fvd=n4&v=3",
  "https://use.typekit.net/af/db8d0b/00000000000000007758da2b/31/l?subset_id=2&fvd=n5&v=3",
  "https://use.typekit.net/af/5c9bb8/00000000000000007735d694/31/l?subset_id=2&fvd=n6&v=3",
];

/** The whole document around a page. English and French each have their own, for `lang`. */
export function SiteLayout({ lang, children }: Readonly<{ lang: Lang; children: React.ReactNode }>) {
  const { siteMeta } = contentFor(lang);
  const t = uiFor(lang);
  for (const href of FONT_FILES) preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });

  return (
    <html lang={lang}>
      {/* The rule only knows layouts inside app/; this is one */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        {/* Adobe Fonts web project with Futura PT (licensed through Adobe). */}
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="anonymous" />
      </head>
      <body className="min-h-dvh font-sans antialiased">
        <KitFonts href="https://use.typekit.net/ltp5pec.css" />
        <SectionSideNav t={t.sideNav} />
        <RevealOnScroll />
        <ScrollPlayhead />
        <CustomCursor labels={t.cursor} />
        <ScrollFx />
        {children}
        <SiteFooter site={siteMeta} lang={lang} />
      </body>
    </html>
  );
}
