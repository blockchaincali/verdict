"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { Market } from "@/lib/types";
import { gnot } from "@/lib/format";
import { ErrorBox, MarketCard, Spinner } from "@/components/ui";
import Typewriter from "@/components/Typewriter";
import Suggestions from "@/components/Suggestions";
import { CHAIN_ID, GNOWEB_URL, IS_MAINNET, MIN_BET_GNOT, REALM_PATH, gnowebLink } from "@/lib/config";

const PKG_PATH = REALM_PATH.replace(/^gno\.land\/r\//, "/p/").replace(/\/verdict$/, "/parimutuel");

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
        <p className="eyebrow">Prediction markets on Gno.land, settled on-chain</p>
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
        <p className="proof">
          <a href={gnowebLink()} target="_blank" rel="noreferrer">
            Live realm on {CHAIN_ID}
          </a>
          <span aria-hidden="true">·</span>
          <a href="https://github.com/blockchaincali/verdict" target="_blank" rel="noreferrer">
            Open source, 21 tests
          </a>
          <span aria-hidden="true">·</span>
          <span>Works in gnoweb with no website</span>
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
              GovDAO markets settle from the vote itself. In community markets the creator proposes the result, and
              it only becomes final after a 48-hour window in which anyone can dispute it.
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

      <section className="trust" aria-labelledby="trust-title">
        <h2 id="trust-title">Why nobody can rig it</h2>
        <div className="trust-grid">
          <div>
            <b>The vote is the oracle</b>
            <p>
              GovDAO markets read the result straight from <code>r/gov/dao</code> on-chain. No admin, no oracle. A
              fake result pasted into a proposal can&apos;t settle a market.
            </p>
          </div>
          <div>
            <b>Creators have skin in the game</b>
            <p>
              Opening a community market locks a 2 GNOT bond. The creator can&apos;t bet on it, and a wrong result can
              be disputed for 48 hours. Whoever was wrong loses their bond.
            </p>
          </div>
          <div>
            <b>Money never gets stuck</b>
            <p>
              No result within 7 days of closing, or no ruling on a dispute within 14 days, and anyone can void the
              market so everyone is refunded.
            </p>
          </div>
          <div>
            <b>Verdict never holds your GNOT</b>
            <p>Every bet and payout lives in the realm. This site only reads the chain and asks Adena to sign.</p>
          </div>
        </div>
      </section>

      <section className="start" aria-labelledby="start-title">
        <div className="section-head plain">
          <h2 id="start-title">Start in a minute</h2>
          <p className="muted small">Just looking? Every market and result is readable without a wallet.</p>
        </div>
        <ol className="start-steps">
          <li>
            <b>Install Adena</b>
            <p>
              The Gno.land wallet, as a browser extension. <a href="https://adena.app" target="_blank" rel="noreferrer">adena.app</a>
            </p>
          </li>
          <li>
            {IS_MAINNET ? (
              <>
                <b>Have some GNOT</b>
                <p>Bets start at {MIN_BET_GNOT} GNOT on Gno.land mainnet ({CHAIN_ID}).</p>
              </>
            ) : (
              <>
                <b>Get test GNOT</b>
                <p>
                  Free from the faucet. Pick the {CHAIN_ID} network.{" "}
                  <a href="https://faucet.gno.land" target="_blank" rel="noreferrer">faucet.gno.land</a>
                </p>
              </>
            )}
          </li>
          <li>
            <b>Pick a side</b>
            <p>
              Choose a market, tap YES or NO and approve in Adena. <a href="#markets">See open markets</a>
            </p>
          </li>
        </ol>
      </section>

      <section className="built" aria-labelledby="built-title">
        <h2 id="built-title">Built on Gno</h2>
        <div className="built-grid">
          <a className="card built-card" href={gnowebLink()} target="_blank" rel="noreferrer">
            <span className="tag">Realm</span>
            <b>r/…/verdict</b>
            <p>Markets, bets, payouts and the leaderboard, all on-chain. Its own UI through Render(), so it runs in gnoweb.</p>
          </a>
          <a className="card built-card" href={`${GNOWEB_URL}${PKG_PATH}`} target="_blank" rel="noreferrer">
            <span className="tag">Package</span>
            <b>p/…/parimutuel</b>
            <p>Reusable pool math with 128-bit intermediates. Any realm can import it for brackets or office pools.</p>
          </a>
          <a className="card built-card" href={gnowebLink()} target="_blank" rel="noreferrer">
            <span className="tag">Cross-realm</span>
            <b>Reads r/gov/dao</b>
            <p>GovDAO markets settle from the proposal&apos;s own on-chain status. Only possible because realms can read realms.</p>
          </a>
          <a
            className="card built-card"
            href="https://github.com/blockchaincali/verdict#readme"
            target="_blank"
            rel="noreferrer"
          >
            <span className="tag">For builders</span>
            <b>JSON read API</b>
            <p>MarketsJSON, MarketJSON, UserJSON, LeaderboardJSON, CreatorsJSON and ConfigJSON for bots and other frontends, via qeval.</p>
          </a>
        </div>
      </section>
    </>
  );
}
