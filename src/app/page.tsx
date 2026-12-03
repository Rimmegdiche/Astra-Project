"use client";

import { useState, type CSSProperties } from "react";
import { Aperture, RotateCcw, SlidersHorizontal } from "lucide-react";

const colors = [
  { name: "Carbone", value: "#37383c", ink: "#f2eee9" },
  { name: "Craie", value: "#e9e0d0", ink: "#28262e" },
  { name: "Lavande", value: "#a391c9", ink: "#241b34" },
  { name: "Forêt", value: "#476454", ink: "#f2eee9" },
  { name: "Argile", value: "#ad6557", ink: "#201719" },
];

export default function Home() {
  const [color, setColor] = useState(colors[0]);
  const [side, setSide] = useState<"front" | "back">("front");
  const [print, setPrint] = useState({ front: "ASTRA", back: "" });

  function reset() {
    setColor(colors[0]);
    setSide("front");
    setPrint({ front: "ASTRA", back: "" });
  }

  return (
    <div className="site">
      <header className="masthead">
        <div className="wordmark"><Aperture size={26} aria-hidden="true" /> ASTRA<span>®</span></div>
        <span>Atelier de personnalisation</span>
      </header>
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
                aria-label={`Hoodie ${color.name}, vue ${side === "front" ? "avant" : "arrière"}${print[side] ? `, texte ${print[side]}` : ""}`}
                style={{ "--fabric": color.value, "--ink": color.ink } as CSSProperties}>
                <div className="hoodie sleeve left" />
                <div className="hoodie sleeve right" />
                <div className="hoodie torso" />
                <div className="hoodie hood" />
                {side === "front" && <>
                  <div className="hood-opening" />
                  <div className="cord left" /><div className="cord right" />
                  <div className="pocket" />
                </>}
                <div className="print">{print[side]}</div>
              </div>
            </div>
            <div className="views" role="group" aria-label="Vue du hoodie">
              <button aria-pressed={side === "front"} onClick={() => setSide("front")}>Devant</button>
              <button aria-pressed={side === "back"} onClick={() => setSide("back")}>Dos</button>
            </div>
          </section>
          <section className="settings" aria-labelledby="settings-title">
            <div className="panel-title"><SlidersHorizontal size={19} aria-hidden="true" /><h2 id="settings-title">Personnalisation</h2></div>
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
              <label htmlFor="print">Texte {side === "front" ? "devant" : "au dos"}</label>
              <input id="print" value={print[side]} maxLength={24} placeholder="Votre texte"
                onChange={(event) => setPrint({ ...print, [side]: event.target.value })} />
              <span>{print[side].length}/24</span>
            </div>
            <button className="reset" onClick={reset}><RotateCcw size={16} aria-hidden="true" /> Réinitialiser</button>
          </section>
        </div>
      </main>
    </div>
  );
}
