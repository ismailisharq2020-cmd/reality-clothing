import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Allows photo uploads up to 5 MB in the admin page
    serverActions: { bodySizeLimit: "5mb" },
  },
};

export default nextConfig;