import type { NextConfig } from "next";

// Where the review toolbar (Agentation) runs: local dev, `review` branch previews,
// and production while AGENTATION_PRODUCTION=1 is set on Vercel. Unset that
// variable before the custom domain goes live (see docs/review-toolbar.md).
// Builds without a mode ship no toolbar code and no source stamps.
const toolbarMode =
  process.env.NODE_ENV !== "production"
    ? "local"
    : process.env.VERCEL_GIT_COMMIT_REF === "review" ||
        (process.env.VERCEL_ENV === "production" && process.env.AGENTATION_PRODUCTION === "1")
      ? "review"
      : "";
const stampSource = toolbarMode !== "";

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_REVIEW_TOOLBAR: toolbarMode },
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
