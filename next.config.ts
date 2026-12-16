import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // next dev가 AGENTS.md에 관리 블록을 쓰거나 고치지 않게 한다.
  agentRules: false,
  logging: {
    browserToTerminal: true,
  },
  experimental: {
    agentUpgrade: false,
  },
};

export default nextConfig;
