import { privateMetadata } from "@/lib/seo";
import { Suspense } from "react";
import { loadCatalog } from "@/lib/shop-data";
import { readSlugAliases } from "@/lib/seo-data";
import CartView from "./cart-view";

async function CartContent() {
  const [{ products, unavailable }, aliases] = await Promise.all([loadCatalog(), readSlugAliases()]);
  if (unavailable) return <main className="studio"><h1>Votre panier</h1><p>Les prix sont momentanément indisponibles.</p></main>;
  return <CartView products={products} aliases={aliases} />;
}

export const metadata = privateMetadata("Panier", "Retrouvez vos hoodies personnalisés dans votre panier.");

export default function Cart() {
  return <Suspense fallback={<main className="studio" role="status">Chargement du panier…</main>}><CartContent /></Suspense>;
}
