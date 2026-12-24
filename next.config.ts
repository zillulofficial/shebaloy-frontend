import type { NextConfig } from "next";

const backendUrl = process.env.BACKEND_URL ?? "http://localhost:5100";

const nextConfig: NextConfig = {
  // Don't let `next dev` write AGENTS.md and CLAUDE.md into the project
  agentRules: false,
  // The browser only talks to this site, so the login cookie stays first-party
  async rewrites() {
    return [{ source: "/api/v1/:path*", destination: `${backendUrl}/api/v1/:path*` }];
  },
};

export default nextConfig;
