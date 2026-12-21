import type { NextConfig } from "next";

// Always a plain static site: `npm run build` writes it to /out, ready for Cloudflare.
const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
