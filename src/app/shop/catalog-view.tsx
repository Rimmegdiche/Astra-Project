"use client";

import Link from "next/link";
import { useState } from "react";
import { money, type Product } from "@/lib/catalog";

export default function CatalogView({ products, demo }: { products: Product[]; demo: boolean }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("default");
  const result = products.filter((item) => item.name.toLocaleLowerCase("fr").includes(query.trim().toLocaleLowerCase("fr")));
  if (sort !== "default") result.sort((a, b) => sort === "up" ? a.price - b.price : b.price - a.price);

  return <main className="studio store-section">
    <h1>La collection</h1>
    {demo && <p>Catalogue de démonstration</p>}
    <div className="actions">
      <label>Rechercher <input value={query} onChange={(event) => setQuery(event.target.value)} type="search" /></label>
      <label>Trier <select value={sort} onChange={(event) => setSort(event.target.value)}>
        <option value="default">Par modèle</option><option value="up">Prix croissant</option><option value="down">Prix décroissant</option>
      </select></label>
    </div>
    {result.length ? <div className="store-grid">{result.map((product) => <article className="settings" key={product.id}>
      <h2>{demo ? product.name : <Link href={`/shop/${encodeURIComponent(product.id)}`}>{product.name}</Link>}</h2><p>{product.description}</p><strong>{money(product.price)}</strong>
      <Link className="primary" href={`/studio?modele=${product.id}`}>Personnaliser</Link>
    </article>)}</div> : <p>Aucun modèle ne correspond à votre recherche.</p>}
  </main>;
}
