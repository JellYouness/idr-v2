import { Container } from "@/components/layout/Container";
import type { SiteMeta } from "@/lib/types";

type SiteFooterProps = {
  site: SiteMeta;
};

const SECTIONS = [
  { id: "top", label: "Top" },
  { id: "about", label: "About" },
  { id: "services", label: "Services" },
  { id: "work", label: "Work" },
  { id: "resume", label: "Resume" },
  { id: "contact", label: "Contact" },
];

export function SiteFooter({ site }: SiteFooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="section-tone-dark border-foreground/15 bg-background py-10 text-foreground">
      <Container>
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold tracking-tight text-foreground">
              {site.name}
            </p>
            <p className="mt-1 text-sm text-muted">{site.roleLine}</p>
            <p className="mt-4 text-xs text-muted-light">
              © {year} {site.name}. All rights reserved.
            </p>
          </div>

          <nav
            aria-label="Footer"
            className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm"
          >
            {SECTIONS.map(({ id, label }) => (
              <a key={id} className="text-muted underline-offset-4 hover:underline" href={`/#${id}`}>
                {label}
              </a>
            ))}
            <a
              className="text-muted underline-offset-4 hover:underline"
              href={`mailto:${site.email}`}
            >
              Email
            </a>
            <a
              className="text-muted underline-offset-4 hover:underline"
              href={site.linkedinHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
          </nav>
        </div>
      </Container>
    </footer>
  );
}

