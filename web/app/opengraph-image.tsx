import { ImageResponse } from "next/og";
import { ogFonts } from "@/lib/ogfont";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Verdict: prediction markets on Gno.land";

// Brand card used when the home page (or any page without its own card) is shared.
export default async function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0f1530",
          color: "#ece7dc",
          padding: 72,
          fontFamily: "Bricolage",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <svg viewBox="0 0 32 32" width="84" height="84">
            <path d="M5 6 L16 25" stroke="#4fd1a1" strokeWidth="5" strokeLinecap="round" />
            <path d="M27 6 L16 25" stroke="#ff7b6e" strokeWidth="5" strokeLinecap="round" />
            <circle cx="16" cy="25" r="3.6" fill="#d4af5f" />
          </svg>
          <span style={{ fontSize: 64, fontWeight: 800, letterSpacing: -2 }}>Verdict</span>
        </div>
        <div style={{ display: "flex", fontSize: 92, fontWeight: 800, lineHeight: 1.02, letterSpacing: -3, maxWidth: 1000 }}>
          Put your GNOT where your opinion is.
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 32, color: "#a3a8bf" }}>
          <span style={{ display: "flex" }}>Prediction markets on Gno.land</span>
          <div style={{ display: "flex", width: 260, height: 18, borderRadius: 9, overflow: "hidden" }}>
            <div style={{ width: "58%", background: "#4fd1a1" }} />
            <div style={{ width: "42%", background: "#ff7b6e" }} />
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
