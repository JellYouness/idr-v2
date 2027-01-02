import { HomePage } from "@/components/pages/HomePage";
import { languageLinks } from "@/lib/i18n";

export const metadata = { alternates: languageLinks("en") };

export default function Page() {
  return <HomePage lang="en" />;
}
