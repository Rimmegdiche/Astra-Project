import Link from "next/link";
import { money, products } from "@/lib/catalog";

export default function Home() {
  return (
    <main className="studio">
      <section className="hero">
        <h1>Ton style.<br />Ton design.<br />Ton hoodie.</h1>
        <p>Crée un hoodie unique qui te ressemble.</p>
        <div className="actions"><Link className="primary" href="/studio">Créer mon hoodie</Link><Link href="/shop">Découvrir la collection</Link></div>
      </section>
      <section className="store-section">
        <h2>Les modèles</h2>
        <div className="store-grid">
          {products.map((product) => <article className="settings" key={product.id}>
            <h3>{product.name}</h3><p>{product.description}</p><strong>{money(product.price)}</strong>
            <Link className="primary" href={`/studio?modele=${product.id}`}>Personnaliser</Link>
          </article>)}
        </div>
      </section>
      <section className="store-section">
        <h2>Questions fréquentes</h2>
        <details><summary>Comment personnaliser mon hoodie ?</summary><p>Choisissez une coupe, une couleur et une taille dans le studio, puis ajoutez votre texte sur les zones souhaitées.</p></details>
        <details><summary>Comment le prix est-il calculé ?</summary><p>Le studio affiche le prix du modèle et ajoute le tarif de chaque zone imprimée.</p></details>
      </section>
    </main>
  );
}
