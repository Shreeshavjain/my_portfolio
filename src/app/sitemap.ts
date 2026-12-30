import type { MetadataRoute } from "next";
import { blogPosts, seo } from "@/data/siteConfig";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = seo.url;

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: "2026-12-30",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/projects`,
      lastModified: "2026-12-24",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: "2026-12-30",
      priority: 0.7,
    },
  ];

  const blogRoutes: MetadataRoute.Sitemap = blogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: post.date,
    priority: 0.6,
  }));

  return [...staticRoutes, ...blogRoutes];
}
