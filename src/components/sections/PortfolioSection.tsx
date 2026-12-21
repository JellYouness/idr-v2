import type { CSSProperties } from "react";
import Image from "next/image";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { PortfolioPreviewVideo } from "@/components/ui/PortfolioPreviewVideo";
import { ProjectRing } from "@/components/ui/ProjectRing";
import { SkillIcon } from "@/components/ui/SkillIcon";
import { sectionTitleImageClassName } from "@/lib/section-title-image";
import { toolLabels } from "@/lib/portfolio-content";
import type { PortfolioSectionContent } from "@/lib/types";
import type { SiteMeta } from "@/lib/types";

type PortfolioSectionProps = {
  content: PortfolioSectionContent;
  site: SiteMeta;
};

export function PortfolioSection({ content, site }: PortfolioSectionProps) {
  return (
    <Section id="work" ariaLabelledby="work-title" tone="light">
      <Container>
        <h2
          id="work-title"
          data-reveal
          className="relative m-0 mb-10 p-0 font-[inherit] font-normal leading-none"
        >
          <Image
            src="/images/project.png"
            alt="Projects"
            width={1600}
            height={320}
            sizes="100vw"
              className={`block ${sectionTitleImageClassName}`}
          />
        </h2>

      </Container>

      {/* PC: projects on a turning ring. Full width so the arc can run off the edges. */}
      <div data-scrub-zoom className="hidden overflow-x-clip lg:block">
        <ProjectRing cards={content.cards} />
      </div>

      <Container>
        <div className="grid gap-8 md:grid-cols-3 lg:hidden">
          {content.cards.map((card, index) => (
            <article
              key={card.title}
              data-reveal
              style={{ "--delay": `${index * 120}ms` } as CSSProperties}
              className="flex flex-col bg-surface p-6 shadow-none"
            >
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="text-xl font-semibold text-foreground">
                  {card.title}
                </h3>
                <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-light">
                  <SkillIcon toolId={card.toolId} size={16} />
                  {toolLabels[card.toolId]}
                </span>
              </div>
              <div className="mt-5 aspect-3/4 w-full overflow-hidden bg-card-placeholder">
                <PortfolioPreviewVideo
                  src={card.videoSrc}
                  poster={card.posterSrc}
                  title={card.title}
                />
              </div>
            </article>
          ))}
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
            Start a project
          </a>
        </div>
      </Container>
    </Section>
  );
}
