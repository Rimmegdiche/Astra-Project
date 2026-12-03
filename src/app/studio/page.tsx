import { publicMetadata, readSlugAliases } from "@/lib/seo-data";
import { WebPageSchema } from "@/components/web-page-schema";
import { Suspense } from "react";
import { loadCatalog } from "@/lib/shop-data";
import Editor from "./editor";

async function StudioContent() {
  const [{ products }, aliases] = await Promise.all([loadCatalog(), readSlugAliases()]);
  if (!products.length) return <p>Aucun modèle disponible.</p>;
  return <Editor products={products} aliases={aliases} />;
}

export const generateMetadata = publicMetadata("/studio");

export default function Studio() {
  return <main className="studio">
    <WebPageSchema path="/studio" />
    <section className="intro" aria-labelledby="title">
      <h1 id="title">Personnalisez votre hoodie<span>.</span></h1>
      <p>Choisissez votre couleur. Signez votre pièce.</p>
    </section>
    <Suspense fallback={<p role="status">Chargement du studio…</p>}><StudioContent /></Suspense>
  </main>;
}
