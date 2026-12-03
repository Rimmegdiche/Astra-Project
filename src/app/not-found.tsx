import Link from "next/link";

export default function NotFound() {
  return <main className="studio store-section">
    <h1>Page introuvable</h1>
    <p>Cette adresse est inconnue ou la page a été retirée.</p>
    <div className="actions"><Link href="/">Retour à l’accueil</Link><Link href="/shop">Voir les modèles</Link></div>
  </main>;
}
