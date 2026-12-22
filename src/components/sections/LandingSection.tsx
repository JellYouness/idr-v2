import Image from "next/image";
import { Fragment, type CSSProperties } from "react";
import { HeroTitleVideo } from "@/components/ui/HeroTitleVideo";
import { HeroWall } from "@/components/ui/HeroWall";
import { RoleScramble } from "@/components/ui/RoleScramble";
import type { SiteMeta } from "@/lib/types";
import { Container } from "../layout/Container";

type LandingSectionProps = {
  site: SiteMeta;
};

/** Stagger for the one-time landing sequence. */
const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

export function LandingSection({ site }: LandingSectionProps) {
  return (
    <section
      id="top"
      aria-labelledby="landing-portfolio-title"
      className="section-tone-dark relative isolate flex min-h-dvh flex-col overflow-hidden bg-background text-foreground"
    >
      <HeroWall />
      {/* Darken top and bottom so the name and the title read over the wall */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,var(--color-background)_0%,transparent_20%,transparent_42%,var(--color-background)_72%)]"
      />
      <Container className="pointer-events-none relative flex h-screen flex-col justify-center [&_a]:pointer-events-auto">
        <div className="pt-8 md:pt-12">
          <div className="flex flex-col gap-1.5 text-foreground">
            <Image
              src="/images/logo.png"
              alt={`${site.name} logo`}
              width={104}
              height={240}
              priority
              sizes="(min-width: 768px) 2rem, 1.5rem"
              style={delay(0)}
              className="intro-rise h-14 w-auto max-w-[min(100%,5.5rem)] object-contain object-left md:h-18 md:max-w-[min(100%,6.5rem)]"
            />
            <p style={delay(90)} className="intro-rise text-lg font-semibold tracking-tight md:text-xl">
              {site.name}
            </p>
            {/* <p className="text-base font-normal md:text-lg">{site.name}</p> */}
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-end pb-14 pt-10 md:pb-20">
          <div className="w-full">
            <div className="flex flex-col gap-3 text-sm font-medium text-foreground md:flex-row md:items-start md:justify-between md:gap-6 md:text-base">
              <p style={delay(220)} className="intro-rise md:max-w-[50%]">
                <RoleScramble
                  label={site.roleLine.replace(/\s+/g, " ")}
                  roles={site.roleLine.split("/").map((role) => role.trim())}
                />
              </p>
              <p style={delay(300)} className="intro-rise text-balance md:max-w-[50%] md:text-right">
                {[site.email, site.phoneDisplay, site.location].map((part, i, parts) => (
                  <Fragment key={part}>
                    <span className="whitespace-nowrap">
                      {part}
                      {i < parts.length - 1 ? " |" : ""}
                    </span>
                    {i < parts.length - 1 ? " " : null}
                  </Fragment>
                ))}
              </p>
            </div>
            <div style={delay(380)} className="intro-wipe mt-6 mix-blend-screen [&_video]:contrast-[1.35] md:mt-10">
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
