import type { Metadata } from "next";
import { HomeClient } from "@/components/HomeClient";
import { person, seo, socials } from "@/data/siteConfig";

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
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
