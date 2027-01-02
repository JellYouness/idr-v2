import { LanguageList, LanguageSwitch } from "@/components/ui/LanguageSwitch";
import { MobileMenu } from "@/components/ui/MobileMenu";
import type { Lang } from "@/lib/i18n";
import { uiFor } from "@/lib/ui-text";

const SECTIONS = ["work", "about", "resume", "contact"] as const;

type HeroNavProps = {
  email: string;
  linkedinHref: string;
  lang: Lang;
  /** Project or case the page is about, so the other language opens the same one */
  slug?: string;
  /** Page the sections are on, when it isn't this one */
  base?: string;
};

/**
 * Menu at the top of the hero: a row of links from tablets up, where the word
 * rolls to its copy on hover, and a single Menu button on phones.
 */
export function HeroNav({ email, linkedinHref, lang, slug, base = "" }: HeroNavProps) {
  const t = uiFor(lang);
  const links = SECTIONS.map((id) => ({ href: `${base}#${id}`, label: t.nav[id] }));

  return (
    <nav aria-label={t.nav.main}>
      <div className="md:hidden">
        <MobileMenu
          links={links}
          email={email}
          linkedinHref={linkedinHref}
          t={t.menu}
          languages={<LanguageList lang={lang} slug={slug} />}
        />
      </div>
      <ul className="-my-3 -mr-1.5 hidden gap-2 text-base font-semibold uppercase leading-none tracking-wide md:flex">
        {links.map(({ href, label }) => (
          <li key={href}>
            <a href={href} className="hero-nav-link">
              <span className="hero-nav-roll">
                <span>{label}</span>
                <span aria-hidden>{label}</span>
              </span>
            </a>
          </li>
        ))}
        <li className="ml-4 lg:ml-8">
          <LanguageSwitch lang={lang} slug={slug} />
        </li>
      </ul>
    </nav>
  );
}
