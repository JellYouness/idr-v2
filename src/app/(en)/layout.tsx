import { SiteLayout, siteMetadata } from "@/components/layout/SiteLayout";

export const metadata = siteMetadata("en");

export default function Layout({ children }: { children: React.ReactNode }) {
  return <SiteLayout lang="en">{children}</SiteLayout>;
}
