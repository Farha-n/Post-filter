import path from "path";

/** @type {import('next').NextConfig} */
const nextConfig = {
  outputFileTracingRoot: path.join(process.cwd(), ".."),
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "upload.wikimedia.org"
      },
      {
        protocol: "https",
        hostname: "live.staticflickr.com"
      },
      {
        protocol: "https",
        hostname: "commons.wikimedia.org"
      }
    ]
  }
};

export default nextConfig;
