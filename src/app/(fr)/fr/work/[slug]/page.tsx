import { ProjectPage, projectMetadata, projectSlugs } from "@/components/pages/ProjectPage";

type PageProps = { params: Promise<{ slug: string }> };

export const generateStaticParams = projectSlugs;

export async function generateMetadata({ params }: PageProps) {
  return projectMetadata("fr", (await params).slug);
}

export default async function Page({ params }: PageProps) {
  return <ProjectPage lang="fr" slug={(await params).slug} />;
}
