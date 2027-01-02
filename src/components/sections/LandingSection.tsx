import Image from "next/image";
import { Fragment, type CSSProperties } from "react";
import { HeroNav } from "@/components/ui/HeroNav";
import { HeroTitleReel } from "@/components/ui/HeroTitleReel";
import { RoleScramble } from "@/components/ui/RoleScramble";
import { pageHref, type Lang } from "@/lib/i18n";
import { uiFor } from "@/lib/ui-text";
import type { Clip, SiteMeta } from "@/lib/types";
import { Container } from "../layout/Container";

type LandingSectionProps = {
  site: SiteMeta;
  clips: Clip[];
  lang: Lang;
};

/** Stagger for the one-time landing sequence. */
const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

export function LandingSection({ site, clips, lang }: LandingSectionProps) {
  return (
    <section
      id="top"
      aria-labelledby="landing-title"
      className="section-tone-dark flex min-h-dvh flex-col overflow-x-clip bg-background text-foreground"
    >
      <Container className="flex h-screen flex-col justify-center lg:px-12!">
        <div className="relative pt-8 md:pt-12">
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
          </div>
          <div style={delay(160)} className="intro-rise absolute right-0 top-8 md:top-12">
            <HeroNav email={site.email} linkedinHref={site.linkedinHref} lang={lang} />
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
            <HeroTitleReel id="landing-title" text="Portfolio" clips={clips.map((clip) => ({ ...clip, href: pageHref(lang, clip.slug) }))} seeProject={uiFor(lang).work.seeProject} />
          </div>
        </div>
      </Container>
    </section>
  );
}
