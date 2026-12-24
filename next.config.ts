import type { NextConfig } from "next";

const backendUrl = process.env.BACKEND_URL ?? "http://localhost:5100";

const nextConfig: NextConfig = {
  // Don't let `next dev` add its own guide files to the project
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The browser only talks to this site, so the login cookie stays first-party
  async rewrites() {
    return [{ source: "/api/v1/:path*", destination: `${backendUrl}/api/v1/:path*` }];
  },
};

export default nextConfig;
