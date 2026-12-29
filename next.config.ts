import type { NextConfig } from "next";

import { API_BASE_URL } from "./src/config/api";

const isDevelopment = process.env.NODE_ENV === "development";

/**
 * Scripts and requests can only use this site and its API, so injected code could not load others nor send
 * data to another server. Inline scripts stay allowed because the prerendered pages contain
 * them and cannot carry a nonce.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  // React uses eval in development to show better errors
  `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // Administrators can use images from any host
  "img-src 'self' https: data: blob:",
  `connect-src 'self' ${new URL(API_BASE_URL).origin}`,
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Browsers use only HTTPS from the first visit on. They ignore it on localhost
  { key: "Strict-Transport-Security", value: "max-age=31536000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=()" },
];

const nextConfig: NextConfig = {
  // Keeps `next dev` from writing an AGENTS.md file
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The browser follows the matches in the API
  env: { API_URL: API_BASE_URL },
  cacheComponents: true,
  cacheLife: {
    // Changes made in the admin panel renew the pages too. The hourly renewal is for what
    // changes with time, such as the next match. They never expire, so a visitor always gets
    // the last version, even while the API is asleep or down.
    publicData: { stale: 300, revalidate: 3600, expire: 31_536_000 },
  },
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
  redirects: async () => [{ source: "/admin", destination: "/admin/users", permanent: false }],
};

export default nextConfig;
