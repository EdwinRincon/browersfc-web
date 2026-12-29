import type { MetadataRoute } from "next";

/** Keeps crawlers away from pages that need a session, which run a function on each visit. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/account", "/broadcast", "/invitation"],
    },
  };
}
