import type { NextConfig } from "next";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // Keeps `next dev` from writing an AGENTS.md file
  agentRules: false,
  experimental: { agentUpgrade: false },
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  reactCompiler: true,
  typedRoutes: true,
  logging: { fetches: { fullUrl: true } },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  redirects: async () => [
    // Path of the home page in the previous Angular application
    { source: "/home", destination: "/", permanent: true },
    // The API sends users here after the login
    { source: "/admin", destination: "/admin/users", permanent: false },
  ],
};

export default nextConfig;
