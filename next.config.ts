
import type { NextConfig } from "next";
import { supabaseConfig } from "./src/lib/supabase/config";

const supabase = supabaseConfig();

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
    localPatterns: [{ pathname: "/images/**", search: "" }],
    remotePatterns: supabase && new URL(supabase.url).protocol === "https:"
      ? [new URL("/storage/v1/object/public/product-images/**", supabase.url)] : [],
  },

  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
};

export default nextConfig;
