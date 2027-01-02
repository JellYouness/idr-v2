import { ProjectLoop } from "@/components/ui/ProjectLoop";
import { pageHref, type Lang } from "@/lib/i18n";
import type { Project } from "@/lib/types";

type ProjectCardProps = { project: Project; ratio: number; lang: Lang };

/** Link to a project: its loop plays in a frame of the given shape. */
export function ProjectCard({ project, ratio, lang }: ProjectCardProps) {
  const media = `/projects/${project.media ?? project.slug}`;
  // An upright video in a wide frame: two or three parts of it, side by side
  const parts = project.ratio < 1 && ratio > 1 ? (ratio > 1.5 ? [1, 2, 3] : [1, 2]) : [project.card ?? 1];

  return (
    <a href={pageHref(lang, project.slug)} data-cursor="view" className="group block">
      <span className="flex gap-1 overflow-hidden" style={{ aspectRatio: ratio }}>
        {parts.map((n) => (
          <span key={n} className="min-w-0 flex-1">
            <ProjectLoop src={`${media}-loop-${n}.mp4`} poster={`${media}-loop-${n}.webp`} onHover />
          </span>
        ))}
      </span>
      <span className="mt-3 flex items-baseline justify-between gap-4 text-xl font-medium">
        <span>
          {project.title} {project.year ? <span className="font-normal text-muted">{project.year}</span> : null}
        </span>
        <span aria-hidden className="transition-transform duration-500 ease-out group-hover:translate-x-1.5">
          →
        </span>
      </span>
    </a>
  );
}
