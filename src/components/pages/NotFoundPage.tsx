import { homeHref, type Lang } from "@/lib/i18n";
import { uiFor } from "@/lib/ui-text";

export function NotFoundPage({ lang }: { lang: Lang }) {
  const t = uiFor(lang).notFound;
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-background px-6 text-center text-foreground">
      <h1 className="text-2xl font-semibold">{t.title}</h1>
      <a
        href={homeHref(lang)}
        className="text-sm font-medium text-muted underline-offset-4 hover:underline"
      >
        {t.back}
      </a>
    </div>
  );
}
