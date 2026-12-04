import Image from "next/image";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { SkillBadge } from "@/components/ui/SkillBadge";
import { sectionTitleImageClassName } from "@/lib/section-title-image";
import type { ResumeContent } from "@/lib/types";

type ResumeSectionProps = {
  resume: ResumeContent;
  /** Public path to the full resume PDF */
  resumeHref: string;
};

export function ResumeSection({ resume, resumeHref }: ResumeSectionProps) {
  return (
    <Section id="resume" ariaLabelledby="resume-title" tone="dark">
      <Container>
        <div className="relative mb-16 md:mb-10">
          {/* <p
            className="pointer-events-none absolute -left-2 -top-8 select-none text-[clamp(4rem,18vw,11rem)] font-semibold leading-none text-transparent md:-left-4 md:-top-12"
            style={{ WebkitTextStroke: "1px rgba(0,0,0,0.08)" }}
            aria-hidden
          >
            {resume.titleOutline}
          </p> */}
          <h2
            id="resume-title"
            data-reveal
            className="relative m-0 p-0 font-[inherit] font-normal leading-none"
          >
            <Image
              src="/images/Resume.png"
              alt={resume.sectionTitle}
              width={640}
              height={128}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className={`block brightness-0 invert ${sectionTitleImageClassName}`}
            />
          </h2>
        </div>

        <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div className="flex flex-col gap-14">
            <div data-reveal>
              <h3 className="mb-8 text-xl font-semibold text-foreground">
                {resume.educationTitle}
              </h3>
              <ul className="flex flex-col gap-10">
                {resume.education.map((item) => (
                  <li
                    key={`${item.title}-${item.dateRange}`}
                    className="flex gap-3"
                  >
                    {/* <ChainIcon className="mt-1" /> */}
                    <Image
                      src="/icons/hyperlink-icon.svg"
                      alt=""
                      width={14}
                      height={14}
                      className="mt-2 size-4 shrink-0 brightness-0 invert opacity-80"
                    />
                    <div>
                      <p className="text-lg font-semibold text-foreground">
                        {item.title}
                      </p>
                      <p className="mt-1 text-sm text-muted">
                        {item.dateRange}
                      </p>
                      <p className="mt-1 text-sm text-muted">
                        {item.institution}
                        {item.location ? `, ${item.location}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div data-reveal>
              <h3 className="mb-8 text-xl font-semibold text-foreground">
                {resume.skillsTitle}
              </h3>
              <ul className="flex flex-col gap-4">
                {resume.skills.map((skill) => (
                  <li key={skill.id} className="flex items-center gap-4">
                    <SkillBadge toolId={skill.id} />
                    <span className="text-base text-muted">{skill.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-14">
            <div data-reveal>
              <h3 className="mb-8 text-xl font-semibold text-foreground">
                {resume.experienceTitle}
              </h3>
              <ul className="flex flex-col gap-12">
                {resume.experience.map((job) => (
                  <li key={`${job.title}-${job.subtitle}`}>
                    <p className="text-lg font-semibold text-foreground">
                      {job.title}
                    </p>
                    <p className="mt-2 text-base italic text-muted">
                      {job.subtitle}
                    </p>
                    <div className="mt-4 flex flex-col gap-3 text-sm leading-relaxed text-muted">
                      {job.description.map((para) => (
                        <p key={para}>{para}</p>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div data-reveal>
              <h3 className="mb-8 text-xl font-semibold text-foreground">
                {resume.languagesTitle}
              </h3>
              <dl className="grid w-fit grid-cols-[auto_auto] gap-x-10 gap-y-3 text-base">
                {resume.languages.map((language) => (
                  <div key={language.name} className="contents">
                    <dt className="font-medium text-foreground">
                      {language.name}
                    </dt>
                    <dd className="text-muted">{language.level}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>

        <div className="mt-14 flex justify-center">
          <a
            href={resumeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-w-[min(100%,20rem)] uppercase items-center justify-center border border-white bg-transparent px-10 py-4 text-center text-sm font-medium text-white transition-colors hover:bg-white/10"
          >
            Download my CV
          </a>
        </div>
      </Container>
    </Section>
  );
}
