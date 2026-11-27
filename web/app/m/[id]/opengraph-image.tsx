import { ImageResponse } from "next/og";
import { ogFonts } from "@/lib/ogfont";
import { getMarket } from "@/lib/chain";
import { gnot } from "@/lib/format";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Verdict market";

// Preview card shown when a market link is shared on X, Telegram, Discord.
export default async function OG({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let question = "Prediction markets on Gno.land";
  let yes = 50;
  let pool = "0";
  let outcome = "pending";
  let kind = "community";
  try {
    const m = await getMarket(Number(id));
    if (m) {
      question = m.question;
      yes = Math.round(m.yesBps / 100);
      pool = gnot(m.yes + m.no);
      outcome = m.outcome;
      kind = m.kind;
    }
  } catch {}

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
          padding: 64,
          fontFamily: "Bricolage",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 30, color: "#a3a8bf" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 14, color: "#ece7dc", fontWeight: 800, fontSize: 40 }}>
            <svg viewBox="0 0 32 32" width="52" height="52">
              <path d="M5 6 L16 25" stroke="#4fd1a1" strokeWidth="5" strokeLinecap="round" />
              <path d="M27 6 L16 25" stroke="#ff7b6e" strokeWidth="5" strokeLinecap="round" />
              <circle cx="16" cy="25" r="3.6" fill="#d4af5f" />
            </svg>
            Verdict
          </span>
          <span style={{ display: "flex" }}>{kind === "govdao" ? "GovDAO market, settles on-chain" : "Community market"}</span>
        </div>
        <div style={{ display: "flex", fontSize: question.length > 80 ? 52 : 64, fontWeight: 800, lineHeight: 1.15 }}>
          {question}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", height: 28, borderRadius: 14, overflow: "hidden", background: "#1f2850" }}>
            <div style={{ width: `${yes}%`, background: "#4fd1a1" }} />
            <div style={{ width: `${100 - yes}%`, background: "#ff7b6e" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 40, fontWeight: 700 }}>
            <span style={{ color: "#4fd1a1" }}>YES {yes}%</span>
            <span style={{ color: "#a3a8bf", fontSize: 32 }}>
              {outcome === "pending" ? `${pool} GNOT in the pool` : `Resolved: ${outcome.toUpperCase()}`}
            </span>
            <span style={{ color: "#ff7b6e" }}>NO {100 - yes}%</span>
          </div>
        </div>
      </div>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
