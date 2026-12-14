import type { NextConfig } from "next";

// Stamp data-agentation-source on JSX tags for the review toolbar. Local dev
// and `review` branch builds only; main must ship without stamps.
const stampSource =
  process.env.NODE_ENV !== "production" ||
  process.env.VERCEL_GIT_COMMIT_REF === "review";

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_REVIEW_TOOLBAR: stampSource ? "1" : "" },
  turbopack: {
    root: __dirname,
    ...(stampSource && {
      rules: {
        "*.tsx": {
          loaders: [{ loader: "agentation/source-loader", options: { root: __dirname } }],
          condition: { not: "foreign" },
        },
      },
    }),
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.planningcenteronline.com" },
      { protocol: "https", hostname: "**.amazonaws.com" },
    ],
  },
};

export default nextConfig;
