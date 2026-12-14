import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  poweredByHeader: false,
  async headers() {
    return [
      {
        // the offline service worker must never be cached, so updates reach visitors
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        // on vishnurprem.com the sketch home lives at the bare domain
        source: "/sketch",
        has: [{ type: "host", value: "(www\\.)?vishnurprem\\.com" }],
        destination: "/",
        permanent: false,
      },
    ];
  },
  async rewrites() {
    return {
      // vishnurprem.com shows the sketch home at "/" without changing the URL;
      // the 3D site stays at "/" on the vercel.app address.
      beforeFiles: [
        {
          source: "/",
          has: [{ type: "host", value: "(www\\.)?vishnurprem\\.com" }],
          destination: "/sketch",
        },
      ],
    };
  },
};

export default nextConfig;
