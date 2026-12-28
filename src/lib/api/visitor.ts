import "server-only";

import { getContext } from "@netlify/functions";

function visitorIp(): string | undefined {
  try {
    return getContext().ip;
  } catch {
    // Outside Netlify, and in the cached reads, which are shared by every visitor
    return undefined;
  }
}

/**
 * Headers that identify the website and its visitor, so that the API limits and logs each
 * visitor and not the website as a whole. Without a configured secret there are none.
 */
export function visitorHeaders(): Record<string, string> {
  const secret = process.env.WEBSITE_SECRET;
  if (!secret) return {};

  const ip = visitorIp();
  return { "X-Website-Secret": secret, ...(ip && { "X-Visitor-IP": ip }) };
}
