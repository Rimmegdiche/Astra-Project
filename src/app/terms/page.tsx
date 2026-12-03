import { privateMetadata } from "@/lib/seo";
export const metadata = privateMetadata("Conditions générales", "Consultez les conditions générales de la boutique.");

export default function Terms() {
  return <main className="studio store-section">
    <h1>Conditions générales</h1>
    <p>Les conditions de vente restent à publier par l’exploitant. Les achats sont actuellement indisponibles.</p>
  </main>;
}
