import { pageHref, type Lang } from "@/lib/i18n";

type LanguageSwitchProps = {
  lang: Lang;
  /** Project or case this page is about; none on the home page */
  slug?: string;
  className?: string;
};

const LABEL: Record<Lang, string> = { en: "View the site in English", fr: "Voir le site en français" };

function Letters({ text }: { text: string }) {
  return (
    <span>
      {[...text.toUpperCase()].map((letter, i) => (
        <span key={i} style={{ "--i": i } as React.CSSProperties}>
          {letter}
        </span>
      ))}
    </span>
  );
}

/** Top menu: shows the language in use; on hover its letters roll to the other one. */
export function LanguageSwitch({ lang, slug }: LanguageSwitchProps) {
  const other = lang === "fr" ? "en" : "fr";
  return (
    <a href={pageHref(other, slug)} hrefLang={other} lang={other} aria-label={LABEL[other]} className="hero-nav-link">
      <span aria-hidden className="lang-roll">
        <Letters text={lang} />
        <Letters text={other} />
      </span>
    </a>
  );
}

/** Phone menu: nothing to hover there, so both languages are written out. */
export function LanguageList({ lang, slug, className = "" }: LanguageSwitchProps) {
  return (
    <ul className={`lang-list ${className}`}>
      {(["en", "fr"] as const).map((l) => (
        <li key={l}>
          <a href={pageHref(l, slug)} hrefLang={l} lang={l} aria-label={LABEL[l]} aria-current={l === lang ? "true" : undefined}>
            {l.toUpperCase()}
          </a>
        </li>
      ))}
    </ul>
  );
}
