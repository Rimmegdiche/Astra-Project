import { publicMetadata } from "@/lib/seo-data";
import { WebPageSchema } from "@/components/web-page-schema";
import { Suspense } from "react";
import { loadCatalog } from "@/lib/shop-data";
import CatalogView from "./catalog-view";

async function Catalog() {
  const { products, demo, unavailable } = await loadCatalog();
  if (unavailable) return <main className="studio store-section"><h1>La collection</h1><p>Le catalogue est momentanément indisponible.</p></main>;
  return <CatalogView demo={demo} products={products} />;
}

export const generateMetadata = publicMetadata("/shop");

export default function Shop() {
  return <><WebPageSchema path="/shop" /><Suspense fallback={<main className="studio" role="status">Chargement de la collection…</main>}><Catalog /></Suspense></>;
}
