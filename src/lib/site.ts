/**
 * Canonical origin for metadata, robots and the sitemap. Set
 * NEXT_PUBLIC_SITE_URL in production; on Vercel the production domain is
 * picked up automatically.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
).replace(/\/$/, "");
