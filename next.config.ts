import type { NextConfig } from "next";

// The production branch's vercel.app addresses. Preview deployment URLs keep working (with noindex) so changes can be checked before they go live.
const VERCEL_ALIASES = ["facecutoutstudio.vercel.app", "facecutoutstudio-dnj-it.vercel.app", "facecutoutstudio-git-main-dnj-it.vercel.app"];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Keep the same URL shape as the old WordPress site (/pricing/ not /pricing)
  trailingSlash: true,
  poweredByHeader: false,
  experimental: {
    // Blog cover images (up to 3 MB) are sent to a server action.
    serverActions: { bodySizeLimit: "4mb" },
  },
  async redirects() {
    return [
      // Only facecutoutstudio.com should be indexed: send the project's vercel.app addresses there.
      ...VERCEL_ALIASES.map((value) => ({
        source: "/:path(.*)",
        has: [{ type: "host" as const, value }],
        destination: "https://facecutoutstudio.com/:path",
        permanent: true,
      })),
      // Page removed in October 2026; keep the old link working
      { source: "/face-cutout-design-service", destination: "/", permanent: true },
      // Old WordPress paths that should never 404 on the new host
      { source: "/wp-content/uploads/og-face-cutout-studio.jpg", destination: "/og-face-cutout-studio.jpg", permanent: true },
      { source: "/feed", destination: "/", permanent: true },
      // Old WordPress sitemap addresses
      { source: "/wp-sitemap.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/sitemap_index.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/page-sitemap.xml", destination: "/sitemap.xml", permanent: true },
      { source: "/wp-login.php", destination: "/", permanent: false },
      { source: "/wp-admin/:path*", destination: "/", permanent: false },
    ];
  },
  async headers() {
    return [
      // Any other vercel.app address (preview and deployment URLs): never index.
      {
        source: "/:path*",
        has: [{ type: "host", value: ".*\\.vercel\\.app" }],
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      },
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ];
  },
};

export default nextConfig;
