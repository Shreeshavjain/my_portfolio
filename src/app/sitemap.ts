import type { MetadataRoute } from "next";
import { blogPosts, seo } from "@/data/siteConfig";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = seo.url;

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: "2026-12-28",
    },
    {
      url: `${baseUrl}/projects`,
      lastModified: "2026-12-24",
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: "2026-09-19",
    },
  ];

  const blogRoutes: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.date,
  }));

  return [...staticRoutes, ...blogRoutes];
}
