import type { Metadata } from "next";
import { Jost } from "next/font/google";
import { preload } from "react-dom";
import "./globals.css";
import { siteMeta } from "@/lib/portfolio-content";
import { SectionSideNav } from "@/components/layout/SectionSideNav";
import { SiteFooter } from "@/components/layout/SiteFooter";

const jost = Jost({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-jost",
  display: "swap",
});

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
    <html lang="en" className={jost.variable}>
      <body className="min-h-dvh font-sans antialiased">
        <SectionSideNav />
        {children}
        <SiteFooter site={siteMeta} />
      </body>
    </html>
  );
}
