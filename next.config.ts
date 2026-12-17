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
    // old addresses (the /sketch prefix and the retired 3D site) keep working for links and search engines
    return [
      { source: "/sketch", destination: "/", permanent: true },
      { source: "/sketch/:path*", destination: "/:path*", permanent: true },
      { source: "/work/speed-radio", destination: "/work/speedradio", permanent: true },
      // retired case study address: goes to the work index, so the old name isn't tied to the anonymised case
      { source: "/work/polaris", destination: "/work", permanent: true },
      { source: "/work/bam", destination: "/work/more/benatkinsonmethod", permanent: true },
      { source: "/story", destination: "/about", permanent: true },
      { source: "/resume", destination: "/about", permanent: true },
      { source: "/playground", destination: "/work", permanent: true },
    ];
  },
};

export default nextConfig;
