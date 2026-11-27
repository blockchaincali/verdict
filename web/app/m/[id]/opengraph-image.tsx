import { ImageResponse } from "next/og";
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
          background: "#0b0d10",
          color: "#f2f4f7",
          padding: 64,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, color: "#9aa4b2" }}>
          <span style={{ display: "flex", color: "#f2f4f7", fontWeight: 700 }}>VERDICT</span>
          <span style={{ display: "flex" }}>{kind === "govdao" ? "GovDAO market · settles on-chain" : "Community market"}</span>
        </div>
        <div style={{ display: "flex", fontSize: question.length > 80 ? 52 : 64, fontWeight: 800, lineHeight: 1.15 }}>
          {question}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", height: 28, borderRadius: 14, overflow: "hidden", background: "#2a2f37" }}>
            <div style={{ width: `${yes}%`, background: "#22c55e" }} />
            <div style={{ width: `${100 - yes}%`, background: "#ef4444" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 40, fontWeight: 700 }}>
            <span style={{ color: "#22c55e" }}>YES {yes}%</span>
            <span style={{ color: "#9aa4b2", fontSize: 32 }}>
              {outcome === "pending" ? `${pool} GNOT in the pool` : `Resolved: ${outcome.toUpperCase()}`}
            </span>
            <span style={{ color: "#ef4444" }}>NO {100 - yes}%</span>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
