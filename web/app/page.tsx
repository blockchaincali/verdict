"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { Market } from "@/lib/types";
import { gnot } from "@/lib/format";
import { ErrorBox, MarketCard, Spinner } from "@/components/ui";
import Typewriter from "@/components/Typewriter";
import Suggestions from "@/components/Suggestions";

type Tab = "open" | "closing" | "govdao" | "resolved";

const TABS: { id: Tab; label: string }[] = [
  { id: "open", label: "Most GNOT" },
  { id: "closing", label: "Closing soon" },
  { id: "govdao", label: "GovDAO" },
  { id: "resolved", label: "Resolved" },
];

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

  const now = Date.now() / 1000;
  const open = useMemo(() => (markets || []).filter((m) => m.outcome === "pending"), [markets]);
  const inPlay = open.reduce((s, m) => s + m.yes + m.no, 0);

  const shown = useMemo(() => {
    const ms = markets || [];
    switch (tab) {
      case "open":
        return [...open].sort((a, b) => b.yes + b.no - (a.yes + a.no));
      case "closing":
        return open
          .filter((m) => m.kind === "community" && m.closeAt > now)
          .sort((a, b) => a.closeAt - b.closeAt);
      case "govdao":
        return ms.filter((m) => m.kind === "govdao");
      case "resolved":
        return ms.filter((m) => m.outcome !== "pending");
    }
  }, [markets, open, tab, now]);

  return (
    <>
      <section className="hero">
        <Typewriter markets={markets} />
        <p className="lead">
          Bet GNOT on GovDAO votes and on questions the community cares about. Winners split the pool. GovDAO
          markets settle themselves from the on-chain vote, so nobody can fix the result.
        </p>
        <div className="hero-cta">
          <a className="btn big" href="#markets">
            See open markets
          </a>
          <Link className="btn ghost big" href="/create">
            Open a market
          </Link>
        </div>
        <p className="pulse-line">
          {markets === null ? (
            "Reading the chain…"
          ) : open.length === 0 ? (
            "No open markets yet. The first question is yours to ask."
          ) : inPlay === 0 ? (
            <>
              <b>{open.length}</b> open {open.length === 1 ? "market is" : "markets are"} waiting for a first bet.
            </>
          ) : (
            <>
              <b>{gnot(inPlay)} GNOT</b> riding on <b>{open.length}</b> open {open.length === 1 ? "market" : "markets"}
              {markets.length > open.length && <>, {markets.length - open.length} already settled</>}.
            </>
          )}
        </p>
      </section>

      <Suggestions markets={markets} />

      <section id="markets" className="markets">
        <div className="section-head">
          <h2>Markets</h2>
          <div className="tabs" role="tablist">
            {TABS.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                className={tab === t.id ? "active" : ""}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
        {err && <ErrorBox msg={`Couldn't reach the chain: ${err}. Retrying every 15 seconds.`} />}
        {!markets && !err && <Spinner />}
        {markets && shown.length === 0 && (
          <div className="empty">
            {tab === "resolved" ? (
              "Nothing has settled yet."
            ) : tab === "govdao" ? (
              <>
                No GovDAO markets yet. Pick an open proposal and <Link href="/create">open the first one</Link>.
              </>
            ) : (
              <>
                No open markets. <Link href="/create">Ask the first question</Link>.
              </>
            )}
          </div>
        )}
        <div className="grid">
          {shown.map((m) => (
            <MarketCard key={m.id} m={m} />
          ))}
        </div>
      </section>

      <section className="how" aria-labelledby="how-title">
        <h2 id="how-title">How a bet plays out</h2>
        <ol className="steps">
          <li>
            <b>Pick a side</b>
            <p>Stake GNOT on yes or no, from 0.1 GNOT. The odds move as people bet.</p>
          </li>
          <li>
            <b>Wait for the result</b>
            <p>
              GovDAO markets settle from the vote itself. Community markets are resolved by their creator, who
              can&apos;t bet on them.
            </p>
          </li>
          <li>
            <b>Claim your share</b>
            <p>
              The winning side splits the whole pool by stake, minus a 1% fee. If nobody backed the winner, or a
              market is voided, everyone gets their GNOT back.
            </p>
          </li>
        </ol>
      </section>
    </>
  );
}
