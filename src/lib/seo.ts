import type { Metadata } from "next";

export const brand = "Astra Studio";
const configured = process.env.NEXT_PUBLIC_SITE_URL;
const origin = configured ? new URL(configured) : new URL("http://localhost:3000");
export const siteUrl = new URL(origin.origin);
export const indexableSite = siteUrl.protocol === "https:" && process.env.SEO_INDEXING === "true";
export const absolute = (path: string) => new URL(path, siteUrl).href;
export const productPath = (slug: string) => `/shop/${encodeURIComponent(slug)}`;

export const publicPages = {
  "/": { title: "Hoodies personnalisés en Tunisie", description: "Découvrez les coupes de hoodies Astra Studio et personnalisez votre modèle avec votre texte dans notre atelier en ligne." },
  "/shop": { title: "Collection de hoodies personnalisables", description: "Comparez les coupes, découvrez les modèles disponibles et choisissez le hoodie que vous souhaitez personnaliser." },
  "/studio": { title: "Studio de personnalisation de hoodie", description: "Choisissez votre modèle, sa taille et sa couleur, ajoutez votre texte et visualisez votre hoodie dans le studio." },
} as const;
export type PublicPath = keyof typeof publicPages;

export type SeoSettings = {
  title?: string; description?: string; keyword?: string; canonical?: string;
  ogTitle?: string; ogDescription?: string; image?: string; alt?: string;
  noindex?: boolean; excludeSitemap?: boolean;
};
type Copy = { title: string; description: string };
export const noIndex = { index: false, follow: true };
export function privateMetadata(title: string, description: string): Metadata {
  return { title, description, robots: noIndex };
}

export function canonical(path: string, seo: SeoSettings = {}) {
  return absolute(seo.canonical || path);
}

export function pageMetadata(path: string, copy: Copy, seo: SeoSettings = {}, suppressIndex = false): Metadata {
  const title = seo.title || copy.title;
  const description = seo.description || copy.description;
  const url = canonical(path, seo);
  const socialTitle = seo.ogTitle || `${title} | ${brand}`;
  const socialDescription = seo.ogDescription || description;
  const image = { url: seo.image || "/social-card", alt: seo.alt || "Astra Studio, atelier de personnalisation de hoodies" };
  return {
    title, description, alternates: { canonical: url },
    robots: !indexableSite || suppressIndex || seo.noindex ? noIndex : { index: true, follow: true },
    openGraph: { title: socialTitle, description: socialDescription, url, images: [image], siteName: brand, locale: "fr_TN", type: "website" },
    twitter: { card: "summary_large_image", title: socialTitle, description: socialDescription, images: [image] },
  };
}

export const productCopy = (product: { name: string; description: string }): Copy => ({
  title: `${product.name} personnalisable`,
  description: product.description || `Découvrez le modèle ${product.name} et ajoutez votre texte dans le studio Astra Studio.`,
});
