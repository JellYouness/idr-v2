/** English lives at the root of the site, French under /fr. */
export type Lang = "en" | "fr";

export const SITE_URL = "https://www.idrissioussama.com";

export const homeHref = (lang: Lang) => (lang === "fr" ? "/fr" : "/");

/** Address of a project or a case, or of the home page without a slug */
export const pageHref = (lang: Lang, slug?: string) =>
  slug ? `${lang === "fr" ? "/fr" : ""}/work/${slug}` : homeHref(lang);

/** Tells search engines that a page exists in both languages */
export const languageLinks = (lang: Lang, slug?: string) => ({
  canonical: SITE_URL + pageHref(lang, slug),
  languages: {
    en: SITE_URL + pageHref("en", slug),
    fr: SITE_URL + pageHref("fr", slug),
    "x-default": SITE_URL + pageHref("en", slug),
  },
});
