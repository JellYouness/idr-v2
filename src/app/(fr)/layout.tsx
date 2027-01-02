import { SiteLayout, siteMetadata } from "@/components/layout/SiteLayout";

export const metadata = siteMetadata("fr");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SiteLayout lang="fr">{children}</SiteLayout>;
}
