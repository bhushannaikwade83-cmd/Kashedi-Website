import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "api1.digitrixmedia.com",
      },
    ],
  },
};

export default nextConfig;
