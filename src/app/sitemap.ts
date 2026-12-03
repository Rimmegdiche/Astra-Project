import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { absolute, indexableSite, productPath, publicPages, type SeoSettings } from "@/lib/seo";
import { catalogClient } from "@/lib/seo-data";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const client = catalogClient();
  if (!client || !indexableSite) return [];
  const settings = new Map<string, SeoSettings>();
  const entries: MetadataRoute.Sitemap = [];
  const batch = 500;
  for (let offset = 0; ; offset += batch) {
    const { data, error } = await client.from("seo_settings").select("target,settings").order("target").range(offset, offset + batch - 1);
    if (error) throw new Error("Paramètres SEO indisponibles.");
    for (const row of data) settings.set(row.target, row.settings);
    if (data.length < batch) break;
  }
  function include(path: string, target: string, modified?: string | null) {
    const seo = settings.get(target);
    if (!seo?.noindex && !seo?.excludeSitemap && (!seo?.canonical || absolute(seo.canonical) === absolute(path))) {
      entries.push({ url: absolute(path), ...(modified ? { lastModified: modified } : {}) });
    }
  }
  for (let offset = 0; ; offset += batch) {
    const { data, error } = await client.from("products").select("id,slug,content_updated_at").eq("published", true).order("id").range(offset, offset + batch - 1);
    if (error) throw new Error("Catalogue indisponible.");
    for (const row of data) include(productPath(row.slug), `product:${row.id}`, row.content_updated_at);
    if (data.length < batch) break;
  }
  for (const path of Object.keys(publicPages)) include(path, path);
  return entries;
}
