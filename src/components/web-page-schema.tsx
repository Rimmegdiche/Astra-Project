import { absolute, canonical, publicPages, type PublicPath } from "@/lib/seo";
import { readSeo } from "@/lib/seo-data";
import { JsonLd } from "./json-ld";

export async function WebPageSchema({ path }: { path: PublicPath }) {
  const seo = await readSeo(path);
  const copy = publicPages[path];
  return <JsonLd data={{
    "@type": path === "/shop" ? "CollectionPage" : "WebPage",
    url: canonical(path, seo),
    name: seo.title || copy.title,
    description: seo.description || copy.description,
    inLanguage: "fr-TN",
    isPartOf: { "@id": absolute("/#website") },
  }} />;
}
