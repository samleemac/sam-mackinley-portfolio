import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Served at sammackinley.com/studio via a rewrite from the portfolio project.
  basePath: "/studio",
  outputFileTracingIncludes: {
    "/*": ["./Templates/**/*"],
  },
  // The homepage builder moved from /stack to /templates. Query strings and the
  // #s= link a visitor shares both carry over.
  async redirects() {
    return [{ source: "/stack", destination: "/templates", permanent: false }];
  },
};

export default nextConfig;
