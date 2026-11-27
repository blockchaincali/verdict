"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { Market } from "@/lib/types";
import { gnot } from "@/lib/format";
import { ErrorBox, MarketCard, Spinner } from "@/components/ui";

type Tab = "open" | "govdao" | "resolved";

export default function Home() {
  const [markets, setMarkets] = useState<Market[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("open");

  useEffect(() => {
    let alive = true;
    const load = () =>
      api
        .markets(0, 100)
        .then((m) => alive && (setMarkets(m), setErr(null)))
        .catch((e) => alive && setErr(e.message));
    load();
    const t = setInterval(load, 15_000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  const stats = useMemo(() => {
    const ms = markets || [];
    return {
      volume: ms.reduce((s, m) => s + m.yes + m.no, 0),
      open: ms.filter((m) => m.outcome === "pending").length,
      count: ms.length,
    };
  }, [markets]);

  const shown = (markets || []).filter((m) =>
    tab === "open" ? m.outcome === "pending" : tab === "govdao" ? m.kind === "govdao" : m.outcome !== "pending",
  );

  return (
    <>
      <section className="hero">
        <h1>
          Put your GNOT where <br />
          your opinion is.
        </h1>
        <p className="lead">
          Bet on GovDAO votes and community questions. Winners split the pool. GovDAO markets settle straight
          from on-chain governance, with no oracle and no admin.
        </p>
        <div className="hero-cta">
          <Link className="btn big" href="#markets">
            Browse markets
          </Link>
          <Link className="btn ghost big" href="/create">
            Open a market
          </Link>
        </div>
        <div className="stats">
          <div>
            <b>{gnot(stats.volume)}</b>
            <span>GNOT in play</span>
          </div>
          <div>
            <b>{stats.open}</b>
            <span>open markets</span>
          </div>
          <div>
            <b>{stats.count}</b>
            <span>markets total</span>
          </div>
        </div>
      </section>

      <section id="markets">
        <div className="tabs">
          {(["open", "govdao", "resolved"] as Tab[]).map((t) => (
            <button key={t} className={tab === t ? "active" : ""} onClick={() => setTab(t)}>
              {t === "open" ? "Open" : t === "govdao" ? "GovDAO" : "Resolved"}
            </button>
          ))}
        </div>
        {err && <ErrorBox msg={`Couldn't load markets: ${err}`} />}
        {!markets && !err && <Spinner />}
        {markets && shown.length === 0 && (
          <div className="empty">
            Nothing here yet. <Link href="/create">Open the first market →</Link>
          </div>
        )}
        <div className="grid">
          {shown.map((m) => (
            <MarketCard key={m.id} m={m} />
          ))}
        </div>
      </section>

      <section className="how">
        <h2>How it works</h2>
        <div className="steps">
          <div className="card">
            <b>1 · Pick a side</b>
            <p>Stake GNOT on YES or NO. The minimum is 0.1 GNOT.</p>
          </div>
          <div className="card">
            <b>2 · Winners split the pool</b>
            <p>Everyone on the winning side shares the whole pool in proportion to their stake.</p>
          </div>
          <div className="card">
            <b>3 · Fair by design</b>
            <p>
              A 1% fee only when there are winners and losers. If no one backed the winning side, or a market is
              voided, everyone is refunded in full.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
