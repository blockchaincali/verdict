"use client";

import Link from "next/link";
import type { Market } from "@/lib/types";
import { gnot, pct, timeLeft } from "@/lib/format";

export function OddsBar({ yesBps, big = false }: { yesBps: number; big?: boolean }) {
  const y = Math.max(0, Math.min(10000, yesBps)) / 100;
  return (
    <div className={`odds ${big ? "big" : ""}`} aria-label={`YES ${y.toFixed(0)}%`}>
      <div className="odds-yes" style={{ width: `${y}%` }} />
      <div className="odds-no" style={{ width: `${100 - y}%` }} />
    </div>
  );
}

export function StatusPill({ m }: { m: Market }) {
  if (m.outcome !== "pending") {
    return <span className={`pill ${m.outcome}`}>{m.outcome === "void" ? "Refunded" : `Resolved ${m.outcome}`}</span>;
  }
  if (m.status === "disputed") return <span className="pill closed">Disputed</span>;
  if (m.status === "proposed") return <span className="pill closed">Proposed {m.proposed.toUpperCase()}</span>;
  if (m.kind === "govdao") return <span className="pill live">Open until the vote ends</span>;
  const left = timeLeft(m.closeAt);
  return <span className={`pill ${left === "closed" ? "closed" : "live"}`}>{left === "closed" ? "Awaiting result" : left}</span>;
}

export function MarketCard({ m }: { m: Market }) {
  const total = m.yes + m.no;
  return (
    <Link href={`/m/${m.id}`} className="card market-card">
      <div className="card-top">
        <span className={`tag ${m.kind}`}>{m.kind === "govdao" ? `GovDAO #${m.proposalId}` : "Community"}</span>
        <StatusPill m={m} />
      </div>
      <h3>{m.question}</h3>
      <OddsBar yesBps={m.yesBps} />
      <div className="card-bottom">
        <span className="yes-txt">YES {pct(m.yesBps)}</span>
        <span className="muted">{gnot(total)} GNOT</span>
        <span className="no-txt">NO {pct(10000 - m.yesBps)}</span>
      </div>
    </Link>
  );
}

export function Spinner() {
  return <div className="spinner" aria-label="Loading" />;
}

export function ErrorBox({ msg }: { msg: string }) {
  return <div className="errbox">⚠️ {msg}</div>;
}
