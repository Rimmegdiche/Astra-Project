import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { cache } from "react";
import { supabaseConfig } from "./supabase/config";
import { pageMetadata, publicPages, type PublicPath, type SeoSettings } from "./seo";

export function catalogClient() {
  const config = supabaseConfig();
  return config ? createClient(config.url, config.key, { auth: { persistSession: false } }) : null;
}

export async function readSeo(target: string): Promise<SeoSettings> {
  "use cache";
  cacheLife("minutes");
  cacheTag("seo");
  const client = catalogClient();
  if (!client) return {};
  const { data, error } = await client.from("seo_settings").select("settings").eq("target", target).maybeSingle();
  if (error) return { noindex: true };
  return data?.settings ?? {};
}

export const publicMetadata = (path: PublicPath) => async () =>
  pageMetadata(path, publicPages[path], await readSeo(path), !supabaseConfig());

export async function readSlugAliases(): Promise<Record<string, string>> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const client = catalogClient();
  if (!client) return {};
  const entries: [string, string][] = [];
  const batch = 500;
  for (let offset = 0; ; offset += batch) {
    const { data, error } = await client.from("product_slug_redirects")
      .select("slug,products!inner(slug)").order("slug").range(offset, offset + batch - 1);
    if (error) return {};
    for (const alias of data) entries.push([alias.slug, (alias.products as unknown as { slug: string }).slug]);
    if (data.length < batch) return Object.fromEntries(entries);
  }
}

export const findProduct = cache(async (slug: string) => {
  const client = catalogClient();
  if (!client || !/^[a-z0-9-]+$/.test(slug)) return null;
  const { data, error } = await client.from("products")
    .select("id,slug,name,description,price_millimes").eq("slug", slug).eq("published", true).maybeSingle();
  if (error) throw new Error("Catalogue indisponible.");
  if (data) {
    const [seo, stock] = await Promise.all([
      readSeo(`product:${data.id}`),
      client.from("product_variants").select("id").eq("product_id", data.id).gt("stock", 0).limit(1),
    ]);
    return { product: data, seo, inStock: stock.error ? undefined : stock.data.length > 0 };
  }
  const alias = await client.from("product_slug_redirects").select("products!inner(slug)").eq("slug", slug).maybeSingle();
  const match = alias.data?.products as unknown as { slug: string } | undefined;
  return match && match.slug !== slug ? { redirect: match.slug } : null;
});
