import Image from "next/image";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { BeforeAfter } from "@/components/ui/BeforeAfter";
import { CaseChoices } from "@/components/ui/CaseChoices";
import { sectionTitleImageClassName } from "@/lib/section-title-image";
import { workFor } from "@/lib/content";
import { pageHref, type Lang } from "@/lib/i18n";
import { uiFor } from "@/lib/ui-text";
import type { PortfolioSectionContent } from "@/lib/types";
import type { SiteMeta } from "@/lib/types";

type PortfolioSectionProps = {
  content: PortfolioSectionContent;
  site: SiteMeta;
  lang: Lang;
};

export function PortfolioSection({ content, site, lang }: PortfolioSectionProps) {
  const { beforeAfter } = content;
  const { cases } = workFor(lang);
  const t = uiFor(lang);

  return (
    <Section id="work" ariaLabelledby="work-title" tone="light">
      <Container>
        <h2
          id="work-title"
          data-reveal
          className="relative m-0 mb-10 p-0 font-[inherit] font-normal leading-none"
        >
          <Image
            {...t.work.titleImage}
            alt={t.work.title}
            sizes="(min-width: 1024px) 50vw, 100vw"
              className={`block ${sectionTitleImageClassName}`}
          />
        </h2>

        <CaseChoices
          countWord={t.work.count}
          items={content.clips.map((clip) => ({
            ...clip,
            href: pageHref(lang, clip.slug),
            count: cases.find((c) => c.slug === clip.slug)?.includes.length ?? 0,
          }))}
        />

        <div data-reveal className="mt-20 lg:mt-28">
          <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-end md:justify-between md:gap-10">
            <h3 className="text-3xl font-semibold text-foreground md:text-4xl">{beforeAfter.title}</h3>
            <p className="max-w-md text-balance text-muted md:text-right">{beforeAfter.text}</p>
          </div>
          <BeforeAfter src={beforeAfter.src} poster={beforeAfter.poster} title={beforeAfter.title} t={t.compare} />
        </div>

        <div className="mt-14 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
          <a
            href={site.portfolioCta.href}
            target="_blank"
            rel="noopener noreferrer"
            data-magnetic
            className="inline-flex min-w-[min(100%,20rem)] uppercase items-center justify-center border border-foreground bg-white px-10 py-4 text-center text-sm font-medium text-foreground transition-colors duration-300 ease-out hover:bg-foreground hover:text-white focus-visible:bg-foreground focus-visible:text-white"
          >
            {site.portfolioCta.label}
          </a>
          <a
            href="#contact"
            data-magnetic
            className="inline-flex min-w-[min(100%,20rem)] uppercase items-center justify-center border border-foreground bg-foreground px-10 py-4 text-center text-sm font-medium text-white transition-colors duration-300 ease-out hover:bg-white hover:text-foreground focus-visible:bg-white focus-visible:text-foreground"
          >
            {t.work.start}
          </a>
        </div>
      </Container>
    </Section>
  );
}
