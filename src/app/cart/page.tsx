import { Suspense } from "react";
import { loadCatalog } from "@/lib/shop-data";
import CartView from "./cart-view";

async function CartContent() {
  const { products, unavailable } = await loadCatalog();
  if (unavailable) return <main className="studio"><h1>Votre panier</h1><p>Les prix sont momentanément indisponibles.</p></main>;
  return <CartView products={products} />;
}

export default function Cart() {
  return <Suspense fallback={<main className="studio" role="status">Chargement du panier…</main>}><CartContent /></Suspense>;
}
