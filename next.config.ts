import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.resolve(__dirname),
  experimental: {
    // Verification documents are capped at 10 MB in the action; leave room
    // for multipart overhead.
    serverActions: {
      bodySizeLimit: "12mb",
    },
  },
  images: {
    // Mock/demo avatars and gig thumbnails are served from Unsplash.
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default nextConfig;
