/** @type {import('next').NextConfig} */
const nextConfig = {
  // ── Image domains ──────────────────────────────────────────────────────
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "upload.wikimedia.org",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "**.cloudfront.net",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "cdn.skill-capital.in",
        pathname: "/**",
      },
    ],
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 3600,
  },

  // ── Compiler options ───────────────────────────────────────────────────
  compiler: {
    removeConsole: process.env.NODE_ENV === "production"
      ? { exclude: ["error", "warn"] }
      : false,
  },

  // ── Headers ────────────────────────────────────────────────────────────
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-XSS-Protection", value: "1; mode=block" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/api/webhook",
        headers: [
          { key: "Cache-Control", value: "no-store" },
        ],
      },
      {
        source: "/api/chat",
        headers: [
          { key: "Cache-Control", value: "no-store, no-transform" },
        ],
      },
    ];
  },

  // ── Redirects ──────────────────────────────────────────────────────────
  async redirects() {
    return [
      {
        source: "/courses",
        destination: "/#programs",
        permanent: false,
      },
      {
        source: "/enroll",
        destination: "/#programs",
        permanent: false,
      },
    ];
  },

  // ── Experimental ──────────────────────────────────────────────────────
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },

  // ── Webpack ────────────────────────────────────────────────────────────
  webpack(config) {
    return config;
  },

  // ── Output ─────────────────────────────────────────────────────────────
  output: "standalone",

  // ── PoweredBy ─────────────────────────────────────────────────────────
  poweredByHeader: false,
};

module.exports = nextConfig;
