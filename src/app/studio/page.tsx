import { Suspense } from "react";
import { loadCatalog } from "@/lib/shop-data";
import Editor from "./editor";

async function StudioContent() {
  const { products } = await loadCatalog();
  if (!products.length) return <main className="studio"><h1>Studio</h1><p>Aucun modèle disponible.</p></main>;
  return <Editor products={products} />;
}

export default function Studio() {
  return <Suspense fallback={<main className="studio" role="status">Chargement du studio…</main>}><StudioContent /></Suspense>;
}
