import type { Metadata } from "next";
import { seo } from "@/data/siteConfig";

const blogTitle = "Blog";
const blogDescription =
  "Technical articles and engineering notes by Shreesha V Jain on Next.js, TypeScript, Prisma, full-stack architecture, and AI/ML.";
const blogUrl = `${seo.url}/blog`;

export const metadata: Metadata = {
  title: blogTitle,
  description: blogDescription,
  alternates: {
    canonical: blogUrl,
  },
  openGraph: {
    title: `${blogTitle} | Shreesha V Jain`,
    description: blogDescription,
    url: blogUrl,
    siteName: seo.siteName,
    images: [
      {
        url: seo.ogImage,
        width: 1200,
        height: 630,
        alt: `${blogTitle} | Shreesha V Jain`,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${blogTitle} | Shreesha V Jain`,
    description: blogDescription,
    images: [seo.ogImage],
  },
};

export default function BlogLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
