import { LandingIntroDivider } from "@/components/layout/LandingIntroDivider";
import { IntroSection } from "@/components/sections/IntroSection";
import { LandingSection } from "@/components/sections/LandingSection";
import { PortfolioSection } from "@/components/sections/PortfolioSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { ResumeSection } from "@/components/sections/ResumeSection";
import { ServicesSection } from "@/components/sections/ServicesSection";
import {
  introContent,
  portfolioSectionContent,
  resumeContent,
  servicesContent,
  siteMeta,
} from "@/lib/portfolio-content";

export default function Home() {
  return (
    <main>
      <LandingSection site={siteMeta} />
      <LandingIntroDivider />
      <IntroSection intro={introContent} site={siteMeta} />
      <ServicesSection services={servicesContent} />
      <PortfolioSection content={portfolioSectionContent} site={siteMeta} />
      <ResumeSection resume={resumeContent} resumeHref={siteMeta.resumeCta.href} />
      <ContactSection site={siteMeta} />
      <LandingIntroDivider />
      {/* <GallerySection items={galleryContent} video={showcaseVideo} /> */}
    </main>
  );
}
