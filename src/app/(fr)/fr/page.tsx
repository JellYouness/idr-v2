import { HomePage } from "@/components/pages/HomePage";
import { languageLinks } from "@/lib/i18n";

export const metadata = { alternates: languageLinks("fr") };

export default function Page() {
  return <HomePage lang="fr" />;
}
