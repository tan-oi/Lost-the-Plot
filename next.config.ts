import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  // Node.js loads these itself, not the bundler.
  serverExternalPackages: ["ws", "sarvamai", "@mastra/core"],
  // The film agent reads these files on the server, so they must be there after a deploy too.
  outputFileTracingIncludes: {
    "/api/film": [
      "./kits/*/*.md",
      "./mastra/*.md",
      "./public/engine/*.js",
      "./public/engine/*.json",
    ],
    "/api/drawing": ["./mastra/drawing.md", "./public/engine/color*"],
  },
  cacheComponents: true,
  partialPrefetching: true,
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
