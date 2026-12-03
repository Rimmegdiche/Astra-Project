import type { serverSupabase } from "@/lib/supabase/server";
import { absolute, brand, indexableSite, productCopy, productPath, publicPages, type SeoSettings } from "@/lib/seo";
import { SeoForm } from "./seo-form";

type Entry = { target: string; path: string; slug?: string; title: string; description: string; published: boolean };

export async function SeoManagement({ client }: { client: NonNullable<Awaited<ReturnType<typeof serverSupabase>>> }) {
  const entries: Entry[] = Object.entries(publicPages).map(([path, copy]) => ({ target: path, path, ...copy, published: true }));
  const settings = new Map<string, SeoSettings>();
  const redirects = new Map<string, string[]>();
  const batch = 500;
  for (let offset = 0; ; offset += batch) {
    const [products, seo, aliases] = await Promise.all([
      client.from("products").select("id,slug,name,description,published").order("id").range(offset, offset + batch - 1),
      client.from("seo_settings").select("target,settings").order("target").range(offset, offset + batch - 1),
      client.from("product_slug_redirects").select("slug,product_id").order("slug").range(offset, offset + batch - 1),
    ]);
    if (products.error || seo.error || aliases.error) return <p role="alert">Appliquez la migration SEO pour accéder aux réglages.</p>;
    for (const row of seo.data) settings.set(row.target, row.settings);
    for (const alias of aliases.data) {
      const list = redirects.get(alias.product_id) ?? [];
      list.push(productPath(alias.slug));
      redirects.set(alias.product_id, list);
    }
    entries.push(...products.data.map((product) => ({
      target: `product:${product.id}`, path: productPath(product.slug), slug: product.slug,
      ...productCopy(product), published: product.published,
    })));
    if ([products, seo, aliases].every((response) => response.data.length < batch)) break;
  }
  const normalize = (value: string) => value.trim().replace(/\s+/g, " ").toLocaleLowerCase("fr");
  const titles = new Map<string, number>();
  const descriptions = new Map<string, number>();
  for (const entry of entries) {
    if (!entry.published) continue;
    const seo = settings.get(entry.target) ?? {};
    const title = normalize(seo.title || entry.title);
    const description = normalize(seo.description || entry.description);
    titles.set(title, (titles.get(title) ?? 0) + 1);
    descriptions.set(description, (descriptions.get(description) ?? 0) + 1);
  }
  return <section className="store-section" aria-labelledby="seo-management">
    <h2 id="seo-management">SEO Management</h2>
    <div className="seo-table"><table>
      <thead><tr><th>Page</th><th>Indexation demandée</th><th>Diagnostic</th></tr></thead>
      <tbody>{entries.map((entry, index) => {
        const seo = settings.get(entry.target) ?? {};
        const title = seo.title || entry.title;
        const description = seo.description || entry.description;
        const issues = [
          !seo.title && "Titre personnalisé absent",
          !seo.description && "Description personnalisée absente",
          entry.published && (titles.get(normalize(title)) ?? 0) > 1 && "Titre dupliqué",
          entry.published && (descriptions.get(normalize(description)) ?? 0) > 1 && "Description dupliquée",
          `${title} | ${brand}`.length > 65 && "Titre susceptible d’être tronqué",
          description.length > 160 && "Description susceptible d’être tronquée",
          entry.slug && !seo.image && "Photo produit absente",
        ].filter(Boolean);
        return <tr key={entry.target}>
          <td><a href={`#seo-entry-${index}`}>{entry.path}</a></td>
          <td>{!entry.published ? "Brouillon" : !indexableSite || seo.noindex ? "Non" : "Oui"}
            {(seo.excludeSitemap || (seo.canonical && absolute(seo.canonical) !== absolute(entry.path))) ? " · Hors sitemap" : ""}
          </td>
          <td>{issues.join(" · ") || "Aucun signal détecté"}</td>
        </tr>;
      })}</tbody>
    </table></div>
    {entries.map((entry, index) => {
      const aliases = redirects.get(entry.target.slice(8));
      return <details key={entry.target} id={`seo-entry-${index}`}>
        <summary>{entry.path}</summary>
        {aliases?.length ? <p>Redirections 308 vers cette fiche quand elle est publiée. {aliases.join(", ")}</p> : null}
        <SeoForm target={entry.target} path={entry.path} slug={entry.slug} seo={settings.get(entry.target) ?? {}} defaults={entry} />
      </details>;
    })}
  </section>;
}
