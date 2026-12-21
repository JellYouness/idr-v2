import Image from "next/image";
import type { ReactNode } from "react";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { sectionTitleImageClassName } from "@/lib/section-title-image";
import type { IntroContent, SiteMeta } from "@/lib/types";

type IntroSectionProps = {
  intro: IntroContent;
  site: SiteMeta;
};

const labelClass = "text-xs font-medium uppercase tracking-[0.22em] text-muted-light";

function IconLink({ href, label, children }: { href: string; label: string; children: ReactNode }) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      aria-label={label}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="flex size-14 items-center justify-center rounded-full border border-border text-foreground transition-colors duration-300 hover:border-foreground hover:bg-foreground hover:text-background focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        {children}
      </svg>
    </a>
  );
}

function Portrait({ intro, className }: { intro: IntroContent; className: string }) {
  return (
    <div className={`relative aspect-[4/5] w-full overflow-hidden bg-[#e4e4e4] ${className}`}>
      <Image
        src={intro.portraitSrc}
        alt={intro.portraitAlt}
        fill
        sizes="(min-width: 1024px) 38vw, 92vw"
        className="object-contain object-bottom"
      />
    </div>
  );
}

export function IntroSection({ intro, site }: IntroSectionProps) {
  return (
    <Section id="about" ariaLabelledby="intro-headline" tone="light">
      <Container>
        <div className="mb-10 hidden lg:flex lg:justify-start">
          <Image
            src="/images/Hello.png"
            alt={intro.greeting}
            width={640}
            height={128}
            priority
            sizes="50vw"
            data-reveal
            className={sectionTitleImageClassName}
          />
        </div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] lg:gap-10 xl:gap-14">
          {/* Left: name, role, figure, story, facts */}
          <div data-reveal className="flex flex-col">
            <h2
              id="intro-headline"
              className="text-5xl font-semibold uppercase leading-[0.95] tracking-tight text-foreground sm:text-6xl xl:text-7xl"
            >
              {site.name}
            </h2>
            <p className="mt-4 text-sm font-medium uppercase tracking-[0.2em] text-muted">
              {site.roleLine.replace(/\s+/g, " ")}
            </p>
            <p className="mt-6 text-lg">
              <span className="font-semibold text-foreground">{intro.stat.value}</span>{" "}
              <span className="text-muted-light">{intro.stat.label}</span>
            </p>

            <Portrait intro={intro} className="mt-8 lg:hidden" />

            <div className="mt-8 flex flex-col gap-5 border-t border-border pt-8 text-lg leading-relaxed text-foreground sm:text-xl">
              <p>{intro.title}</p>
              {intro.paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
            </div>

            <dl className="mt-10 grid grid-cols-[8.5rem_1fr] gap-x-6 gap-y-4 border-t border-border pt-8 sm:grid-cols-[10rem_1fr]">
              {intro.facts.map((fact) => (
                <div key={fact.label} className="contents">
                  <dt className={`${labelClass} pt-0.5`}>{fact.label}</dt>
                  <dd className="text-sm font-medium uppercase tracking-[0.12em] text-foreground">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Right: portrait, then contact */}
          <div data-reveal style={{ "--delay": "120ms" } as React.CSSProperties} className="flex flex-col">
            <Portrait intro={intro} className="hidden lg:block" />

            <p className={`${labelClass} lg:mt-8`}>Contact</p>
            <a
              href={`mailto:${site.email}`}
              className="mt-3 break-all text-xl font-medium text-foreground underline-offset-4 hover:underline sm:text-2xl"
            >
              {site.email}
            </a>
            <div className="mt-6 flex gap-3">
              <IconLink href={site.linkedinHref} label="LinkedIn">
                <rect x="3" y="3" width="18" height="18" rx="3" />
                <path d="M8 10.5V16M8 7.5v.01M12 16v-5.5M12 13c0-1.7 1-2.5 2.2-2.5S16 11.3 16 13v3" />
              </IconLink>
              <IconLink href={`tel:${site.phoneHref}`} label={`Call ${site.phoneDisplay}`}>
                <path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5l1.5-2 4 1.5V19a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4Z" />
              </IconLink>
              <IconLink href={`mailto:${site.email}`} label="Email">
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m4 7 8 6 8-6" />
              </IconLink>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
