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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  preload("/videos/port-poster.webp", { as: "image", fetchPriority: "high" });

  return (
    <html lang="en">
      <head>
        {/* Adobe Fonts web project with Futura PT (licensed through Adobe). */}
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="anonymous" />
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
