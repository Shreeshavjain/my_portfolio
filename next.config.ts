import type { NextConfig } from "next";
import withMDX from "@next/mdx";

const nextConfig: NextConfig = {
  pageExtensions: ["ts", "tsx", "mdx"],
  async headers() {
    return [
      {
        source: "/Shreesha_V_Jain_Resume.pdf",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, must-revalidate",
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "vighnesh-dev.vercel.app",
          },
        ],
        destination: "https://shreeshavjain-fawn.vercel.app/:path*",
        permanent: true,
      },
      {
        source: "/:path*",
        has: [
          {
            type: "host",
            value: "vighnesh-portfolio.vercel.app",
          },
        ],
        destination: "https://shreeshavjain-fawn.vercel.app/:path*",
        permanent: true,
      },
    ];
  },
};

const mdxConfig = withMDX();

export default mdxConfig(nextConfig);