import type { NextConfig } from "next";

// STATIC_EXPORT=1 builds a plain static copy of the site into /out (used for previews).
// Vercel builds it normally.
const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(process.env.STATIC_EXPORT === "1" ? { output: "export" as const, images: { unoptimized: true } } : {}),
};

export default nextConfig;
