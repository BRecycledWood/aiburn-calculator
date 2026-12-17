import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // This app is private and single-user. Keep it off the public internet unless you add auth.
  poweredByHeader: false,
};

export default nextConfig;
