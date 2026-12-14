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
        // vishnurprem.com opens the sketch site; the 3D site stays at "/" on
        // the vercel.app address.
        source: "/",
        has: [{ type: "host", value: "(www\\.)?vishnurprem\\.com" }],
        destination: "/sketch",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
