import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { money } from "@/lib/catalog";
import { absolute, brand, canonical, pageMetadata, productCopy, productPath } from "@/lib/seo";
import { findProduct } from "@/lib/seo-data";

type Props = { params: Promise<{ slug: string }> };

// Resolve redirects and missing products before the response starts streaming.
export const instant = false;

async function resolveProduct({ params }: Props) {
  const { slug } = await params;
  const result = await findProduct(slug);
  if (!result) notFound();
  if (result.redirect) permanentRedirect(productPath(result.redirect));
  if (!result.product) notFound();
  return result;
}

export async function generateMetadata(props: Props) {
  const { product, seo } = await resolveProduct(props);
  return pageMetadata(productPath(product.slug), productCopy(product), seo);
}

export default async function ProductPage(props: Props) {
  const { product, seo, inStock } = await resolveProduct(props);
  const path = productPath(product.slug);
  const personalize = `/studio?modele=${encodeURIComponent(product.slug)}`;
  const crumbs = [["Accueil", "/"], ["Boutique", "/shop"], [product.name, path]];
  // Only a supplied product photo belongs in Product markup.
  return <main className="studio store-section">
    <nav aria-label="Fil d’Ariane" className="actions">
      <Link href="/">Accueil</Link><Link href="/shop">Boutique</Link><span aria-current="page">{product.name}</span>
    </nav>
    <h1>{product.name}</h1>
    {seo.image && <Image src={seo.image} alt={seo.alt || product.name} width={1200} height={630} sizes="(max-width: 720px) 100vw, 640px" className="product-photo" />}
    <p>{productCopy(product).description}</p>
    <p>Prix du modèle sans impression <strong>{money(product.price_millimes)}</strong></p>
    {inStock !== undefined && <p>{inStock ? "Disponibilité selon la taille et la couleur." : "Modèle en rupture de stock."}</p>}
    <div className="actions"><Link className="primary" href={personalize}>Personnaliser ce hoodie</Link></div>
    <JsonLd data={{ "@type": "WebPage", url: canonical(path, seo), name: product.name, inLanguage: "fr-TN" }} />
    <JsonLd data={{ "@type": "BreadcrumbList", itemListElement: crumbs.map(([name, url], index) => ({
      "@type": "ListItem", position: index + 1, name, item: absolute(url),
    })) }} />
    <JsonLd data={{
      "@type": "Product", name: product.name, description: productCopy(product).description,
      ...(seo.image ? { image: absolute(seo.image) } : {}),
      offers: { "@type": "Offer", url: absolute(path), price: (product.price_millimes / 1000).toFixed(3),
        priceCurrency: "TND", seller: { "@type": "Organization", name: brand },
        ...(inStock === undefined ? {} : { availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" }) },
    }} />
  </main>;
}
