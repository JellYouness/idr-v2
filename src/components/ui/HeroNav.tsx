const LINKS = [
  { href: "#work", label: "Work" },
  { href: "#about", label: "About" },
  { href: "#resume", label: "Resume" },
  { href: "#contact", label: "Contact" },
];

/** Small menu at the top of the hero. On hover the word rolls up to its copy. */
export function HeroNav({ className = "" }: { className?: string }) {
  return (
    <nav aria-label="Main" className={className}>
      <ul className="-my-3 -mr-1.5 flex gap-1 text-sm font-semibold uppercase leading-none tracking-wide md:gap-2 md:text-base">
        {LINKS.map(({ href, label }) => (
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
