import type { NextConfig } from "next";

// Asset names are stable (not hashed), so cache for a week rather than forever.
const longCache = [
  { key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" },
];

const safety = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // The files in public/ are already small, so skip Vercel's image optimizer: it answers 402
    // once the plan's monthly quota, shared by every project on the account, is used up.
    unoptimized: true,
  },
  async headers() {
    return [
      { source: "/:path*", headers: safety },
      { source: "/videos/:path*", headers: longCache },
      { source: "/projects/:path*", headers: longCache },
      { source: "/models/:path*", headers: longCache },
      { source: "/fonts/:path*", headers: longCache },
      { source: "/icons/:path*", headers: longCache },
      { source: "/images/:path*", headers: longCache },
    ];
  },
};

export default nextConfig;
