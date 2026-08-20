import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Route handlers read template/download files from content/ at request
  // time using a dynamic [slug] param, which the automatic file tracer
  // can't always resolve statically — force those files into the deployed
  // function bundle so they're never missing on Vercel.
  outputFileTracingIncludes: {
    "/api/templates/[slug]/full": ["./content/templates/**/*"],
    "/api/templates/[slug]/download": ["./content/downloads/**/*", "./content/templates/**/*"],
    "/templates/[slug]": ["./content/templates/**/*"],
  },
};

export default nextConfig;
