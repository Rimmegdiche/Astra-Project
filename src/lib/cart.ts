"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartLine = {
  id: string;
  productId: string;
  size: string;
  color: string;
  quantity: number;
  print: Record<string, string>;
};

type Cart = {
  lines: CartLine[];
  add: (line: Omit<CartLine, "id">) => void;
  remove: (id: string) => void;
  setQuantity: (id: string, quantity: number) => void;
};

export const useCart = create<Cart>()(persist((set) => ({
  lines: [],
  add: (line) => set(({ lines }) => ({ lines: [...lines, { ...line, id: crypto.randomUUID() }] })),
  remove: (id) => set(({ lines }) => ({ lines: lines.filter((line) => line.id !== id) })),
  setQuantity: (id, quantity) => {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) return;
    set(({ lines }) => ({ lines: lines.map((line) => line.id === id ? { ...line, quantity } : line) }));
  },
}), { name: "dcp-cart-v1" }));
