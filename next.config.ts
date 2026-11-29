import type { NextConfig } from "next";

// Fully static export: Netlify serves the HTML in out/ with no server runtime,
// so hosting stays inside the free tier and there is nothing to keep running.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
