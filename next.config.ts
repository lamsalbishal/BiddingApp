import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Static export so GitHub Pages can host it (site is fully client-side).
  output: "export",
  basePath: process.env.PAGES_BASE_PATH || "",
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
