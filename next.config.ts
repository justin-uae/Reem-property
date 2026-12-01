import type { NextConfig } from "next";
import { imageWidths } from "./scripts/image-widths.mjs";

const nextConfig: NextConfig = {
  // Plain files for PHP hosting. contact.php is copied from public/.
  output: "export",
  trailingSlash: true,
  // Tests build into their own folder so they never touch the real build.
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  images: {
    loader: "custom",
    loaderFile: "./src/lib/image-loader.ts",
    imageSizes: imageWidths.slice(0, 2),
    deviceSizes: imageWidths.slice(2),
  },
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
