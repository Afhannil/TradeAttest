import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@primuslabs/zktls-js-sdk"],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
