import type { Metadata } from "next";
import { HomeClient } from "@/components/HomeClient";
import { person, seo, socials } from "@/data/siteConfig";

const homeTitle = "Shreesha V Jain — AI/ML Engineer & Full-Stack Developer";
const homeDescription =
  "Shreesha V Jain is an AI/ML Engineer & Full-Stack Developer at NMAMIT, Nitte building scalable web apps with Next.js, TypeScript, and Node.js.";

export const metadata: Metadata = {
  title: {
    absolute: homeTitle,
  },
  description: homeDescription,
  alternates: {
    canonical: "https://shreeshavjain.vercel.app",
  },
  openGraph: {
    title: homeTitle,
    description: homeDescription,
    url: "https://shreeshavjain.vercel.app",
    siteName: seo.siteName,
    images: [
      {
        url: seo.ogImage,
        width: 1200,
        height: 630,
        alt: homeTitle,
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: homeTitle,
    description: homeDescription,
    images: [seo.ogImage],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      name: person.name,
      alternateName: ["Shreesha V", "Shreesha Jain", "Shreeshavjain", "Shreesha"],
      url: seo.url,
      jobTitle: person.role,
      affiliation: {
        "@type": "CollegeOrUniversity",
        name: "NMAM Institute of Technology (NMAMIT), Nitte",
      },
      sameAs: [
        "https://github.com/Shreeshavjain",
        "https://www.linkedin.com/in/shreesha-v-jain-b712a6382",
        socials.instagram,
      ],
    },
    {
      "@type": "WebSite",
      name: person.name,
      url: seo.url,
    },
  ],
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <HomeClient />
    </>
  );
}
