"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { useCart } from "@/lib/cart";
import { money, unitPrice, type Product } from "@/lib/catalog";

const subscribe = () => () => {};

export default function CartView({ products, aliases }: { products: Product[]; aliases: Record<string, string> }) {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const { lines, remove, setQuantity } = useCart();
  const find = (id: string) => products.find((item) => item.id === id)
    ?? products.find((item) => item.id === aliases[id]);
  const entries = lines.flatMap((line) => {
    const product = find(line.productId);
    return product ? [{ line, product, total: unitPrice(product.price, line.print) * line.quantity }] : [];
  });

  return <main className="studio store-section">
    <h1>Votre panier</h1>
    {ready && lines.length > entries.length && <div><p>Des articles sont devenus indisponibles.</p>{lines.filter((line) => !find(line.productId)).map((line) => <button key={line.id} className="reset" onClick={() => remove(line.id)}>Retirer {line.productId}</button>)}</div>}
    {!ready ? <p role="status">Chargement du panier…</p> : !entries.length ? <p>Votre panier est vide. <Link href="/shop">Découvrir les modèles</Link></p> : <>
      {entries.map(({ line, product, total }) => <article key={line.id} className="settings">
        <h2>{product.name}</h2><p>{line.color} · {line.size}</p>
        {Object.entries(line.print).filter(([, text]) => text.trim()).map(([zone, text]) => <p key={zone}>{zone} · {text}</p>)}
        <label>Quantité <input type="number" min={1} max={20} value={line.quantity}
          onChange={(event) => setQuantity(line.id, event.target.valueAsNumber)} /></label>
        <strong>{money(total)}</strong>
        <button className="reset" onClick={() => remove(line.id)}>Supprimer</button>
      </article>)}
      <p><strong>Sous-total {money(entries.reduce((sum, entry) => sum + entry.total, 0))}</strong></p>
      <Link className="primary" href="/checkout">Passer à la commande</Link>
    </>}
  </main>;
}
