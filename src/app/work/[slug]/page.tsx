import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Container } from "@/components/layout/Container";
import { HeroNav } from "@/components/ui/HeroNav";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { ProjectLoop } from "@/components/ui/ProjectLoop";
import { ProjectVideo } from "@/components/ui/ProjectVideo";
import { siteMeta } from "@/lib/portfolio-content";
import { caseOf, cases, projects } from "@/lib/projects";
import type { Project } from "@/lib/types";

type PageProps = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return [...projects, ...cases].map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = find(slug);
  return project ? { title: `${project.title} — ${siteMeta.name}`, description: project.about } : {};
}

const HOME = "/";
const find = (slug: string): Project | undefined => [...cases, ...projects].find((p) => p.slug === slug);
const allUpright = (list: Project[]) => list.every((p) => p.ratio < 1);
const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;
const upTo = (count: number) => Array.from({ length: count }, (_, i) => i + 1);

/**
 * A project told top to bottom: picture, facts, the full video, then the
 * details. A case goes from its title to the facts, then to its projects.
 */
export default async function ProjectPage({ params }: PageProps) {
  const { slug } = await params;
  const project = find(slug);
  if (!project) notFound();

  const ownCase = cases.find((c) => c.slug === slug);
  const parent = ownCase ? null : caseOf(slug);
  const inside = (ownCase?.includes ?? []).map((s) => find(s)!);
  // Next to see: the other cases, or the projects that follow in the same case
  const siblings = parent ? parent.includes : cases.map((c) => c.slug);
  const more = [1, 2, 3]
    .slice(0, siblings.length - 1)
    .map((ahead) => find(siblings[(siblings.indexOf(slug) + ahead) % siblings.length]!)!);

  const media = `/projects/${project.media ?? project.slug}`;
  const upright = project.ratio <= 1;
  const heroRatio = upright ? (project.ratio < 1 ? 3 / 4 : 1) : Math.max(project.ratio, 16 / 9);
  const stillRatio = upright ? (project.ratio < 1 ? 4 / 5 : 1) : project.ratio > 2 ? 6 / 5 : project.ratio;
  const facts = project.year ? [...project.info, { label: "Year", value: project.year }] : project.info;

  return (
    <main className="section-tone-dark overflow-x-clip bg-background text-foreground">
      <Container className="lg:px-12!">
        <header className="flex items-start justify-between pt-8 md:pt-12">
          <a href={HOME} aria-label={`${siteMeta.name}, home`} className="flex items-center gap-3">
            <Image src="/images/logo.png" alt="" width={104} height={240} priority className="h-10 w-auto" />
            <span className="hidden text-lg font-semibold tracking-tight sm:block">{siteMeta.name}</span>
          </a>
          <HeroNav email={siteMeta.email} linkedinHref={siteMeta.linkedinHref} base={HOME} />
        </header>

        <div className="pt-20 md:pt-28">
          <p style={delay(0)} className="intro-rise text-base text-muted">
            {parent ? (
              <a href={`/work/${parent.slug}`} className="-my-3 inline-block py-3 underline-offset-4 hover:underline">
                {parent.title}
              </a>
            ) : (
              "Projects"
            )}
          </p>
          <h1 style={delay(80)} className="project-title intro-rise">
            {project.title}
          </h1>
        </div>

        {ownCase ? null : (
          <div className={`mt-6 grid gap-2 md:mt-8 md:gap-4 ${upright ? "grid-cols-3" : ""}`}>
            {upTo(project.heroes).map((n) => (
              <Image
                key={n}
                src={`${media}-hero-${n}.webp`}
                alt={n === 1 ? `${project.title}, frame from the video` : ""}
                width={1280}
                height={Math.round(1280 / heroRatio)}
                priority
                // The clip clicked on the home page grows into this picture
                className={`w-full object-cover ${n === Math.ceil(project.heroes / 2) ? "project-hero" : ""}`}
                style={{ aspectRatio: heroRatio }}
              />
            ))}
          </div>
        )}

        <div className="grid gap-12 py-16 md:grid-cols-2 md:gap-10 md:py-24">
          <div data-reveal>
            <h2 className="text-base text-muted">{ownCase ? "About" : "About the project"}</h2>
            <p className="mt-4 max-w-[34ch] text-balance text-2xl leading-snug md:text-3xl md:leading-snug">
              {project.about}
            </p>
          </div>
          <div data-reveal>
            <h2 className="text-base text-muted">Info</h2>
            <dl className="mt-4 grid grid-cols-[6.5rem_1fr] gap-y-2 text-lg md:text-xl">
              {facts.map(({ label, value }) => (
                <div key={label} className="contents">
                  <dt className="font-medium">{label}</dt>
                  <dd className="text-muted">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {ownCase ? (
          <section aria-labelledby="case-projects" className="pb-20 md:pb-28">
            <h2 id="case-projects" className="sr-only">
              Projects
            </h2>
            <ul
              className={`grid gap-x-4 gap-y-10 md:grid-cols-2 md:gap-y-14 ${inside.length > 6 ? "lg:grid-cols-3" : ""} ${allUpright(inside) ? "grid-cols-2" : ""}`}
            >
              {inside.map((item) => (
                <li key={item.slug} data-reveal>
                  <ProjectCard project={item} ratio={allUpright(inside) ? 4 / 5 : 4 / 3} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {project.video ? (
          <ProjectVideo
            src={project.video}
            poster={upright || project.ratio > 2 ? `${media}-hero-1.webp` : `${media}-still-1.webp`}
            ratio={project.ratio}
            title={project.title}
            loop={!ownCase && project.loops === 0}
          />
        ) : null}

        {project.notes.slice(0, 1).map((note) => (
          <Note key={note.title} {...note} />
        ))}

        {project.loops ? (
          <div className={`grid gap-2 md:gap-4 ${upright ? "grid-cols-2 lg:grid-cols-4" : "md:grid-cols-2"}`}>
            {upTo(project.loops).map((n) => (
              <ProjectLoop
                key={n}
                src={`${media}-loop-${n}.mp4`}
                poster={`${media}-loop-${n}.webp`}
                ratio={project.ratio}
              />
            ))}
          </div>
        ) : null}

        {project.notes.slice(1).map((note) => (
          <Note key={note.title} {...note} />
        ))}

        {ownCase ? null : (
          <div className="grid gap-2 md:grid-cols-2 md:gap-4">
            {[1, 2].map((n) => (
              <div key={n} data-reveal className="overflow-hidden" style={{ aspectRatio: stillRatio }}>
                <Image
                  src={`${media}-still-${n}.webp`}
                  alt=""
                  width={1280}
                  height={Math.round(1280 / stillRatio)}
                  data-parallax-img={upright ? "" : undefined}
                  className="size-full object-cover"
                />
              </div>
            ))}
          </div>
        )}

        <nav
          aria-label={ownCase ? "Other cases" : "More projects"}
          className="mt-24 border-t border-border pt-10 md:mt-32"
        >
          <ul className={`grid gap-8 md:gap-4 ${more.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
            {more.map((next) => (
              <li key={next.slug}>
                <ProjectCard project={next} ratio={parent && allUpright(more) ? 4 / 5 : 16 / 9} />
              </li>
            ))}
          </ul>
          <p className="py-16 text-center md:py-20">
            <a
              href={parent ? `/work/${parent.slug}` : `${HOME}#work`}
              data-magnetic
              className="inline-flex min-w-[min(100%,20rem)] items-center justify-center border border-foreground px-10 py-4 text-sm font-medium uppercase transition-colors duration-300 ease-out hover:bg-foreground hover:text-background"
            >
              Back to {parent ? parent.title : "projects"}
            </a>
          </p>
        </nav>
      </Container>
    </main>
  );
}

function Note({ title, text }: { title: string; text: string }) {
  return (
    <section data-reveal className="grid gap-4 py-16 md:grid-cols-2 md:gap-10 md:py-24">
      <h2 className="text-2xl font-medium">{title}</h2>
      <p className="max-w-[52ch] text-lg leading-relaxed md:text-xl md:leading-relaxed">{text}</p>
    </section>
  );
}
