import { MobileMenu } from "@/components/ui/MobileMenu";
import type { NavLink } from "@/lib/types";

const LINKS: NavLink[] = [
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#resume", label: "Resume" },
  { href: "#contact", label: "Contact" },
];

type HeroNavProps = {
  email: string;
  linkedinHref: string;
  /** Page the sections are on, when it isn't this one */
  base?: string;
};

/**
 * Menu at the top of the hero: a row of links from tablets up, where the word
 * rolls to its copy on hover, and a single Menu button on phones.
 */
export function HeroNav({ email, linkedinHref, base = "" }: HeroNavProps) {
  const links = LINKS.map(({ href, label }) => ({ href: base + href, label }));

  return (
    <nav aria-label="Main">
      <div className="md:hidden">
        <MobileMenu links={links} email={email} linkedinHref={linkedinHref} />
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
      </ul>
    </nav>
  );
}
