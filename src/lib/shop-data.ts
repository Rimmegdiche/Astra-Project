import { createClient } from "@supabase/supabase-js";
import { products } from "./catalog";
import { supabaseConfig } from "./supabase/config";

export async function loadCatalog() {
  const config = supabaseConfig();
  if (!config) return { products, demo: true, unavailable: false };
  const client = createClient(config.url, config.key, { auth: { persistSession: false } });
  const { data, error } = await client.from("products")
    .select("slug,name,description,price_millimes").eq("published", true).order("name");

  return { demo: false, unavailable: Boolean(error), products: (data ?? []).map((item) => ({
    id: item.slug, name: item.name, description: item.description, price: item.price_millimes,
  })) };
}
