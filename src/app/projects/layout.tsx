import type { Metadata } from "next";
import { seo } from "@/data/siteConfig";

const projectsTitle = "Projects";
const projectsDescription =
  "Selected full-stack and AI/ML projects by Shreesha V Jain, including Class Web 2.0 (patent published), e-commerce, and live event platforms.";
const projectsUrl = `${seo.url}/projects`;

export const metadata: Metadata = {
  title: projectsTitle,
  description: projectsDescription,
  alternates: {
    canonical: projectsUrl,
  },
  openGraph: {
    title: `${projectsTitle} | Shreesha V Jain`,
    description: projectsDescription,
    url: projectsUrl,
    siteName: seo.siteName,
    images: [
      {
        url: seo.ogImage,
        width: 1200,
        height: 630,
        alt: `${projectsTitle} | Shreesha V Jain`,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${projectsTitle} | Shreesha V Jain`,
    description: projectsDescription,
    images: [seo.ogImage],
  },
};

export default function ProjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
