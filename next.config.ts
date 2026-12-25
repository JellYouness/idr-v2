import type { NextConfig } from "next";

// Asset names are stable (not hashed), so cache for a week rather than forever.
const longCache = [
  { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" },
];

const nextConfig: NextConfig = {
  images: {
    // The files in public/ are already small, so skip Vercel's image optimizer: it answers 402
    // once the plan's monthly quota, shared by every project on the account, is used up.
    unoptimized: true,
  },
  async headers() {
    return [
      { source: "/videos/:path*", headers: longCache },
      { source: "/fonts/:path*", headers: longCache },
      { source: "/icons/:path*", headers: longCache },
      { source: "/images/:path*", headers: longCache },
    ];
  },
};

export default nextConfig;
