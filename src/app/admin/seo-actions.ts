"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { publicPages, siteUrl } from "@/lib/seo";
import { serverSupabase } from "@/lib/supabase/server";

const slug = z.string().max(120).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const fields = {
  title: 120, description: 320, keyword: 100, canonical: 500,
  ogTitle: 120, ogDescription: 320, image: 500, alt: 180,
} as const;

export async function saveSeo(target: string, _previous: string, form: FormData): Promise<string> {
  const client = await serverSupabase(true);
  if (!client) return "Supabase est indisponible.";
  const { data: { user } } = await client.auth.getUser();
  if (!user || (await client.rpc("is_staff")).data !== true) return "Accès réservé à l’administration.";

  const product = target.startsWith("product:") ? z.uuid().safeParse(target.slice(8)) : null;
  if (product ? !product.success : !Object.hasOwn(publicPages, target)) return "Page inconnue.";
  const settings: Record<string, string | boolean> = {
    noindex: form.get("noindex") === "on",
    excludeSitemap: form.get("excludeSitemap") === "on",
  };
  for (const key of Object.keys(fields) as (keyof typeof fields)[]) {
    const value = form.get(key);
    if (typeof value !== "string" || value.trim().length > fields[key]) return "Vérifiez les longueurs des champs.";
    if (value.trim()) settings[key] = value.trim();
  }
  if (typeof settings.canonical === "string") {
    try {
      const url = new URL(settings.canonical, siteUrl);
      if (url.origin !== siteUrl.origin || url.search || url.hash || url.username || url.password ||
          !(Object.hasOwn(publicPages, url.pathname) || /^\/shop\/[a-z0-9-]+$/.test(url.pathname))) {
        return "La canonique doit être une URL de contenu de ce site, sans paramètres.";
      }
      if (url.pathname.startsWith("/shop/")) {
        const { data } = await client.from("products").select("id").eq("published", true).eq("slug", url.pathname.slice(6)).maybeSingle();
        const nextSlug = form.get("slug");
        if (!data && (!product || url.pathname !== `/shop/${nextSlug}`)) return "La fiche canonique doit être publiée.";
        if (data && product?.data === data.id && url.pathname !== `/shop/${nextSlug}`) return "La canonique ne peut pas pointer vers l’ancien slug.";
      }
      settings.canonical = url.pathname;
    } catch {
      return "URL canonique invalide.";
    }
  }
  if (typeof settings.image === "string") {
    const url = URL.parse(settings.image);
    const storageOrigin = URL.parse(process.env.NEXT_PUBLIC_SUPABASE_URL || "")?.origin;
    const storageImage = url?.protocol === "https:" && url.origin === storageOrigin &&
      url.pathname.startsWith("/storage/v1/object/public/product-images/") && !url.search && !url.hash && !url.username && !url.password;
    if (!storageImage && !/^\/images\/[a-z0-9/_-]+\.(avif|webp|png|jpe?g)$/i.test(settings.image)) {
      return "Utilisez une image locale sous /images/ ou une URL publique du bucket product-images.";
    }
    if (!settings.alt) return "Renseignez le texte alternatif de l’image.";
  }
  const newSlug = slug.safeParse(form.get("slug"));
  if (product?.success && !newSlug.success) return "Utilisez des mots en minuscules séparés par des tirets pour le slug.";
  const source = form.get("redirectSource");
  const alias = source ? slug.safeParse(source) : null;
  if (alias && !alias.success) return "La source de redirection doit être un slug valide.";
  const { error } = product?.success && newSlug.success
    ? await client.rpc("save_product_seo", { product: product.data, new_slug: newSlug.data, options: settings, new_alias: alias?.data })
    : await client.from("seo_settings").upsert({ target, settings });
  if (error) return "Enregistrement impossible. Vérifiez que le slug est libre et que la migration SEO est appliquée.";
  updateTag("seo");
  updateTag("catalog");
  return "Modifications enregistrées.";
}
