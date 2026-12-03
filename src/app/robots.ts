import type { MetadataRoute } from "next";
import { absolute, indexableSite } from "@/lib/seo";
import { supabaseConfig } from "@/lib/supabase/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/auth/"] },
    ...(indexableSite && supabaseConfig() ? { sitemap: absolute("/sitemap.xml") } : {}),
  };
}
