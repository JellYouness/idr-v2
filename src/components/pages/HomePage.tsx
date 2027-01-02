import { LandingIntroDivider } from "@/components/layout/LandingIntroDivider";
import { IntroSection } from "@/components/sections/IntroSection";
import { LandingSection } from "@/components/sections/LandingSection";
import { PortfolioSection } from "@/components/sections/PortfolioSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { ResumeSection } from "@/components/sections/ResumeSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { StatsSection } from "@/components/sections/StatsSection";
import { contentFor } from "@/lib/content";
import { pageHref, SITE_URL, type Lang } from "@/lib/i18n";
import { uiFor } from "@/lib/ui-text";

export function HomePage({ lang }: { lang: Lang }) {
  const { introContent, portfolioSectionContent, resumeContent, servicesContent, statsContent, siteMeta, titleClips } =
    contentFor(lang);
  const t = uiFor(lang);

  return (
    <main>
      {/* Who the site is about, in the form search engines read */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: siteMeta.name,
            jobTitle: siteMeta.roleLine.split("/").map((role) => role.trim()),
            url: SITE_URL + pageHref(lang),
            sameAs: [siteMeta.linkedinHref],
          }),
        }}
      />
      <LandingSection site={siteMeta} clips={titleClips} lang={lang} />
      <LandingIntroDivider />
      <IntroSection intro={introContent} site={siteMeta} t={t.about} />
      <StatsSection stats={statsContent} label={t.stats.label} />
      <ServicesSection services={servicesContent} t={t.services} />
      <PortfolioSection content={portfolioSectionContent} site={siteMeta} lang={lang} />
      <ResumeSection resume={resumeContent} resumeCta={siteMeta.resumeCta} />
      <ContactSection site={siteMeta} t={t.contact} />
      <LandingIntroDivider />
      {/* <GallerySection items={galleryContent} video={showcaseVideo} /> */}
    </main>
  );
}
