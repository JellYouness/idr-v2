import type { MetadataRoute } from "next";
import { workFor } from "@/lib/content";
import { languageLinks, type Lang } from "@/lib/i18n";

/** Every page, in both languages, for search engines */
export default function sitemap(): MetadataRoute.Sitemap {
  const { projects, cases } = workFor("en");
  const slugs = [undefined, ...cases.map((c) => c.slug), ...projects.map((p) => p.slug)];
  return slugs.flatMap((slug) =>
    (["en", "fr"] satisfies Lang[]).map((lang) => {
      const { canonical, languages } = languageLinks(lang, slug);
      return { url: canonical, alternates: { languages } };
    }),
  );
}
