import { Suspense } from "react";
import { loadCatalog } from "@/lib/shop-data";
import CatalogView from "./catalog-view";

async function Catalog() {
  const { products, demo, unavailable } = await loadCatalog();
  if (unavailable) return <main className="studio store-section"><h1>La collection</h1><p>Le catalogue est momentanément indisponible.</p></main>;
  return <CatalogView demo={demo} products={products} />;
}

export default function Shop() {
  return <Suspense fallback={<main className="studio" role="status">Chargement de la collection…</main>}><Catalog /></Suspense>;
}
