import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Keeps `next dev` from writing an AGENTS.md into the repo.
  agentRules: false,
};

export default nextConfig;
