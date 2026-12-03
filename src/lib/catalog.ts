export type Product = { id: string; name: string; price: number; description: string };
export const products: Product[] = [
  { id: "classic", name: "Hoodie classique", price: 89000, description: "Une coupe droite pour le quotidien." },
  { id: "oversize", name: "Hoodie oversize", price: 109000, description: "Épaules tombantes et volume généreux." },
  { id: "zip", name: "Hoodie zippé", price: 119000, description: "Une fermeture intégrale pour superposer les couches." },
];

export const sizes = ["XS", "S", "M", "L", "XL", "XXL"];
export const swatches = [
  { name: "Carbone", value: "#363636", ink: "#ffffff" },
  { name: "Craie", value: "#e9e0d0", ink: "#171717" },
  { name: "Sable", value: "#d9c8b0", ink: "#171717" },
  { name: "Forêt", value: "#476454", ink: "#ffffff" },
  { name: "Argile", value: "#ad6557", ink: "#171717" },
];

const currency = new Intl.NumberFormat("fr-TN", { style: "currency", currency: "TND" });

export function money(millimes: number) {
  return currency.format(millimes / 1000);
}

export function unitPrice(base: number, print: Record<string, string>) {
  return base + Object.values(print).filter((value) => value.trim()).length * 10000;
}
