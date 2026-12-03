"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart";

const subscribe = () => () => {};

export function Header() {
  const ready = useSyncExternalStore(subscribe, () => true, () => false);
  const count = useCart((state) => state.lines.reduce((total, line) => total + line.quantity, 0));

  return (
    <header className="masthead">
      <Link className="wordmark" href="/">Design Capuche Personnel</Link>
      <nav className="menu" aria-label="Navigation principale">
        <Link href="/shop">Boutique</Link>
        <Link href="/studio">Studio</Link>
        <Link href="/account">Compte</Link>
        <Link href="/cart"><ShoppingBag size={17} aria-hidden="true" /> Panier {ready && count > 0 ? '(' + count + ')' : ''}</Link>
      </nav>
    </header>
  );
}
