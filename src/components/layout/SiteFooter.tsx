import { Container } from "@/components/layout/Container";
import { homeHref, type Lang } from "@/lib/i18n";
import type { SiteMeta } from "@/lib/types";
import { uiFor } from "@/lib/ui-text";

type SiteFooterProps = {
  site: SiteMeta;
  lang: Lang;
};

const SECTIONS = ["top", "about", "services", "work", "resume", "contact"] as const;

export function SiteFooter({ site, lang }: SiteFooterProps) {
  const t = uiFor(lang).footer;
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
              © {year} {site.name}. {t.rights}
            </p>
          </div>

          <nav
            aria-label={t.label}
            className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm"
          >
            {SECTIONS.map((id) => (
              <a key={id} className="text-muted underline-offset-4 hover:underline" href={`${homeHref(lang)}#${id}`}>
                {t.names[id]}
              </a>
            ))}
            <a
              className="text-muted underline-offset-4 hover:underline"
              href={`mailto:${site.email}`}
            >
              {t.email}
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

