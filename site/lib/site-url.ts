// Resolution order: an explicit custom domain, then Vercel's own
// auto-populated production URL (correct immediately on first deploy, no
// manual config needed), then localhost for local dev.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000")
).replace(/\/$/, "");
