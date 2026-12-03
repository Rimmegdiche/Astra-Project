import { ImageResponse } from "next/og";

export function GET() {
  return new ImageResponse(
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", width: "100%", height: "100%", padding: 90, background: "#171717", color: "#faf9f6" }}>
      <div style={{ fontSize: 36, color: "#d9c8b0" }}>ASTRA STUDIO</div>
      <div style={{ fontSize: 94, fontWeight: 700, marginTop: 28 }}>Votre hoodie,</div>
      <div style={{ fontSize: 94, fontWeight: 700 }}>votre design.</div>
    </div>,
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" } },
  );
}
