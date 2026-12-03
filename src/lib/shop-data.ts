import { cacheLife, cacheTag } from "next/cache";
import { products, type Product } from "./catalog";
import { catalogClient } from "./seo-data";

export async function loadCatalog() {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");
  const client = catalogClient();
  if (!client) return { products, demo: true, unavailable: false };
  const items: Product[] = [];
  const batch = 500;
  for (let offset = 0; ; offset += batch) {
    const { data, error } = await client.from("products").select("slug,name,description,price_millimes")
      .eq("published", true).order("name").order("slug").range(offset, offset + batch - 1);
    if (error) return { demo: false, unavailable: true, products: [] };
    for (const item of data) items.push({ id: item.slug, name: item.name, description: item.description, price: item.price_millimes });
    if (data.length < batch) return { demo: false, unavailable: false, products: items };
  }
}
