"use client";

import { useEffect, useRef } from "react";
import type { StaticCanvas, Textbox } from "fabric";

export function PrintPreview({ value, ink }: { value: string; ink: string }) {
  const element = useRef<HTMLCanvasElement>(null);
  const drawing = useRef<{ canvas: StaticCanvas; text: Textbox } | null>(null);
  const content = useRef({ value, ink });

  useEffect(() => {
    content.current = { value, ink };
    if (!drawing.current) return;
    const { canvas, text } = drawing.current;
    text.set({ text: value, fill: ink });
    canvas.requestRenderAll();
  }, [value, ink]);

  useEffect(() => {
    let disposed = false;
    void import("fabric").then(({ StaticCanvas, Textbox }) => {
      if (disposed || !element.current) return;
      const canvas = new StaticCanvas(element.current, { width: 240, height: 100 });
      const text = new Textbox(content.current.value, {
        left: 3, top: 0, width: 234, fill: content.current.ink,
        fontFamily: "Arial", fontWeight: "bold", fontSize: 32, textAlign: "center",
        splitByGrapheme: true,
      });
      drawing.current = { canvas, text };
      canvas.add(text);
    }).catch(() => {});
    return () => {
      disposed = true;
      const current = drawing.current;
      drawing.current = null;
      void current?.canvas.dispose();
    };
  }, []);

  return <canvas ref={element} aria-hidden="true" />;
}
