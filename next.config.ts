import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // This CRM is auth- and data-heavy; keep runtime behavior explicit and predictable.
  experimental: {
    agentFeedback: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
    ],
  },
};

export default nextConfig;
