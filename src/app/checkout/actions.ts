"use server";

import { z } from "zod";
import { serverSupabase } from "@/lib/supabase/server";

const text = z.string().trim().min(1).max(250);
const deliverySchema = z.object({
  name: text, email: z.email().max(250), phone: text, region: text, city: text,
  postal: text, address: text, instructions: z.string().trim().max(250),
});
const lineSchema = z.object({
  productId: text, size: text, color: text, quantity: z.number().int().min(1).max(20),
  print: z.partialRecord(z.enum(["Devant", "Dos", "Manche gauche", "Manche droite"]), z.string().max(24)),
});

export async function placeOrder(requestId: string, delivery: unknown, lines: unknown) {
  const input = z.object({
    requestId: z.uuid(), delivery: deliverySchema, lines: z.array(lineSchema).min(1).max(20),
  }).safeParse({ requestId, delivery, lines });
  if (!input.success) return { error: "Vérifiez les coordonnées de livraison et le contenu du panier." };
  const supabase = await serverSupabase(true);
  if (!supabase) return { error: "Le service de commande doit être configuré." };
  const { data, error } = await supabase.rpc("place_cash_order", {
    p_request: input.data.requestId, p_delivery: input.data.delivery, p_lines: input.data.lines,
  });
  if (typeof data === "string" && !error) return { id: data };
  if (error?.message === "out_of_stock") return { error: "Un article est indisponible dans la quantité demandée." };
  return { error: "La commande n’a pas abouti. Vérifiez votre connexion ou réessayez." };
}
