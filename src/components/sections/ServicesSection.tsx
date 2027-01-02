import type { CSSProperties } from "react";
import { HoverWeight } from "@/components/ui/HoverWeight";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { SkillIcon } from "@/components/ui/SkillIcon";
import { toolLabels } from "@/lib/portfolio-content";
import type { ServicesContent } from "@/lib/types";
import type { UiText } from "@/lib/ui-text";

type ServicesSectionProps = {
  services: ServicesContent;
  t: UiText["services"];
};

export function ServicesSection({ services, t }: ServicesSectionProps) {
  return (
    <Section id="services" ariaLabelledby="services-title" tone="dark">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <h2
              id="services-title"
              data-reveal
              className="text-balance text-5xl font-semibold leading-[0.95] tracking-tight text-foreground sm:text-6xl"
            >
              <HoverWeight text={services.title} />
            </h2>
            <p data-reveal style={{ "--delay": "120ms" } as CSSProperties} className="mt-6 max-w-sm text-lg leading-relaxed text-muted">
              {services.intro}
            </p>
            <a
              href="#contact"
              className="mt-8 inline-flex items-center gap-2 text-sm font-medium uppercase tracking-[0.12em] text-foreground underline decoration-foreground/40 underline-offset-[6px] transition-colors hover:decoration-foreground"
            >
              {t.cta}
              <svg aria-hidden viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M2 8h11M9 4l4 4-4 4" strokeLinecap="square" />
              </svg>
            </a>
          </div>

          <ul className="border-t border-foreground/15">
            {services.items.map((service) => (
              <li
                key={service.title}
                data-reveal
                className="group relative flex flex-col gap-3 border-b border-foreground/15 py-8"
              >
                {/* Hover: the rule fills left to right like a render bar, the title nudges forward */}
                <span
                  aria-hidden
                  className="absolute inset-x-0 -bottom-px h-px origin-left scale-x-0 bg-foreground transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 motion-reduce:transition-none"
                />
                <h3 className="text-2xl font-medium tracking-tight text-foreground transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2 motion-reduce:transition-none sm:text-3xl">
                  <HoverWeight text={service.title} />
                </h3>
                <p className="max-w-[52ch] text-base leading-relaxed text-muted">
                  {service.description}
                </p>
                <ul
                  aria-label={t.tools}
                  className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted"
                >
                  {service.tools.map((tool) => (
                    <li key={tool} className="flex items-center gap-1.5">
                      <SkillIcon toolId={tool} size={16} />
                      {toolLabels[tool]}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </Section>
  );
}
