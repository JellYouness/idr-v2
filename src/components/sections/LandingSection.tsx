import Image from "next/image";
import { HeroTitleVideo } from "@/components/ui/HeroTitleVideo";
import type { SiteMeta } from "@/lib/types";
import { Container } from "../layout/Container";

type LandingSectionProps = {
  site: SiteMeta;
};

export function LandingSection({ site }: LandingSectionProps) {
  return (
    <section
      id="top"
      aria-labelledby="landing-portfolio-title"
      className="section-tone-dark flex min-h-dvh flex-col bg-background text-foreground"
    >
      <Container className="flex h-screen flex-col justify-center">
        <div className="pt-8 md:pt-12">
          <div className="flex flex-col gap-1.5 text-foreground">
            <Image
              src="/images/logo.png"
              alt={`${site.name} logo`}
              width={104}
              height={240}
              priority
              sizes="(min-width: 768px) 2rem, 1.5rem"
              className="h-14 w-auto max-w-[min(100%,5.5rem)] object-contain object-left md:h-18 md:max-w-[min(100%,6.5rem)]"
            />
            <p className="text-lg font-extrabold tracking-tight md:text-xl">
              {site.name}
            </p>
            {/* <p className="text-base font-normal md:text-lg">{site.name}</p> */}
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-end pb-14 pt-10 md:pb-20">
          <div className="w-full">
            <div className="flex flex-col gap-3 text-sm font-medium text-foreground md:flex-row md:items-start md:justify-between md:gap-6 md:text-base">
              <p className="md:max-w-[50%]">{site.roleLine}</p>
              <p className="text-balance md:max-w-[50%] md:text-right">
                {[site.email, site.phoneDisplay, site.location].map((part, i) => (
                  <span key={part} className="whitespace-nowrap">
                    {i > 0 ? " | " : ""}
                    {part}{" "}
                  </span>
                ))}
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3 md:mt-8">
              <a
                href="#contact"
                className="inline-flex items-center justify-center bg-foreground px-6 py-3 text-sm font-medium uppercase tracking-[0.12em] text-background transition-colors hover:bg-foreground/85"
              >
                Start a project
              </a>
              <a
                href="#work"
                className="inline-flex items-center justify-center border border-foreground/40 px-6 py-3 text-sm font-medium uppercase tracking-[0.12em] text-foreground transition-colors hover:border-foreground hover:bg-foreground/10"
              >
                See my work
              </a>
            </div>
            <div className="mt-6 md:mt-10">
              <HeroTitleVideo
                id="landing-portfolio-title"
                src="/videos/port.mp4"
                poster="/videos/port-poster.webp"
                label="Portfolio"
                width={1600}
                height={366}
                className="h-auto w-full object-contain object-left md:object-center"
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
