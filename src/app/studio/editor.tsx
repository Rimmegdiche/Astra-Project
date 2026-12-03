"use client";

import { useState, type CSSProperties } from "react";
import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { money, sizes, swatches as colors, unitPrice, type Product } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { PrintPreview } from "./print-preview";

const zones = { front: "Devant", back: "Dos", left: "Manche gauche", right: "Manche droite" };
const defaultPrint = { front: "", back: "", left: "", right: "" };

export default function Editor({ products }: { products: Product[] }) {
  const requestedModel = useSearchParams().get("modele");
  const [productId, setProduct] = useState("");
  const product = products.find((item) => item.id === (productId || requestedModel)) ?? products[0];
  const [size, setSize] = useState("M");
  const [message, setMessage] = useState("");
  const add = useCart((state) => state.add);
  const [color, setColor] = useState(colors[0]);
  const [side, setSide] = useState<keyof typeof zones>("front");
  const [print, setPrint] = useState(defaultPrint);

  function reset() {
    setColor(colors[0]);
    setMessage("");
    setSize("M");
    setProduct(products[0].id);
    setSide("front");
    setPrint(defaultPrint);
  }

  return (
    <div className="site">
      <main className="studio">
        <section className="intro" aria-labelledby="title">
          <h1 id="title">Le hoodie<span>.</span></h1>
          <p>Choisissez votre couleur. Signez votre pièce.</p>
        </section>
        <div className="workspace">
          <section className="preview" aria-label="Aperçu du hoodie">
            <div className="preview-header"><span>Aperçu du design</span><span>{color.name}</span></div>
            <div className="garment-area">
              <div className="garment" data-side={side} role="img"
                aria-label={`Hoodie ${color.name}, zone ${zones[side]}${print[side] ? `, texte ${print[side]}` : ""}`}
                style={{ "--fabric": color.value, "--ink": color.ink } as CSSProperties}>
                <div className="hoodie sleeve left" />
                <div className="hoodie sleeve right" />
                <div className="hoodie torso" />
                <div className="hoodie hood" />
                {side !== "back" && <>
                  <div className="hood-opening" />
                  <div className="cord left" /><div className="cord right" />
                  <div className="pocket" />
                </>}
                <div className="print"><PrintPreview value={print[side]} ink={color.ink} /></div>
              </div>
            </div>
            <div className="views" role="group" aria-label="Vue du hoodie">
              {(Object.keys(zones) as (keyof typeof zones)[]).map((zone) =>
                <button key={zone} aria-pressed={side === zone} onClick={() => setSide(zone)}>{zones[zone]}</button>
              )}
            </div>
          </section>
          <section className="settings" aria-labelledby="settings-title">
            <div className="panel-title"><SlidersHorizontal size={19} aria-hidden="true" /><h2 id="settings-title">Personnalisation</h2></div>
            <label>Modèle <select value={product.id} onChange={(event) => setProduct(event.target.value)}>
              {products.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select></label>
            <label>Taille <select value={size} onChange={(event) => setSize(event.target.value)}>
              {sizes.map((item) => <option key={item}>{item}</option>)}
            </select></label>
            <fieldset>
              <legend>Couleur du tissu</legend>
              <div className="swatches">
                {colors.map((option) => (
                  <button key={option.name} aria-label={option.name} title={option.name} aria-pressed={option === color}
                    style={{ background: option.value }} onClick={() => setColor(option)} />
                ))}
              </div>
            </fieldset>
            <div className="text-field">
              <label htmlFor="print">Texte · {zones[side]}</label>
              <input id="print" value={print[side]} maxLength={24} placeholder="Votre texte"
                onChange={(event) => setPrint({ ...print, [side]: event.target.value })} />
              <span>{print[side].length}/24</span>
            </div>
            <strong>{money(unitPrice(product.price, print))}</strong>
            <button className="primary" onClick={() => {
              add({ productId: product.id, size, color: color.name, quantity: 1,
                print: { Devant: print.front, Dos: print.back, "Manche gauche": print.left, "Manche droite": print.right } });
              setMessage("Hoodie ajouté au panier.");
            }}>Ajouter au panier</button>
            <p role="status">{message}</p>
            <button className="reset" onClick={reset}><RotateCcw size={16} aria-hidden="true" /> Réinitialiser</button>
          </section>
        </div>
      </main>
    </div>
  );
}
