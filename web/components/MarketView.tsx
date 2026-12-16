"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { call } from "@/lib/adena";
import { MIN_BET_GNOT, SITE_URL, UGNOT, gnowebLink } from "@/lib/config";
import { gnot, mult, pct, short, timeLeft, when, who } from "@/lib/format";
import type { Market, Position, RealmConfig } from "@/lib/types";
import { useWallet } from "./Wallet";
import GovVotes from "./GovVotes";
import { ErrorBox, OddsBar, Spinner, StatusPill } from "./ui";

const QUICK = [1, 10, 100];

export default function MarketView({ id }: { id: number }) {
  const { address, connect } = useWallet();
  const [m, setM] = useState<Market | null | undefined>(undefined);
  // undefined = still loading this wallet's position, null = no position
  const [pos, setPos] = useState<Position | null | undefined>(undefined);
  const [err, setErr] = useState<string | null>(null);
  const [side, setSide] = useState<"yes" | "no">("yes");
  const [amount, setAmount] = useState("10");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ kind: "ok" | "err"; msg: string; share?: string } | null>(null);
  const [cfg, setCfg] = useState<RealmConfig | null>(null);

  useEffect(() => {
    api.config().then(setCfg).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    try {
      const mk = await api.market(id);
      setM(mk);
      setErr(null);
      if (address && mk) {
        const u = await api.user(address);
        if (loadedFor.current !== address) return; // wallet switched mid-request
        setPos(u.positions.find((p) => p.id === id) || null);
      } else {
        setPos(null);
      }
    } catch (e) {
      setErr((e as Error).message);
    }
  }, [id, address]);

  // switching wallets: forget the old wallet's position until the new one loads
  const loadedFor = useRef<string | null>(address);
  useEffect(() => {
    loadedFor.current = address;
    setPos(undefined);
  }, [address]);

  useEffect(() => {
    load();
    const t = setInterval(load, 10_000);
    return () => clearInterval(t);
  }, [load]);

  if (m === undefined && !err) return <Spinner />;
  if (err && !m) return <ErrorBox msg={err} />;
  if (!m) {
    return (
      <div className="empty">
        Market #{id} doesn&apos;t exist. <Link href="/">Back to markets</Link>
      </div>
    );
  }

  const total = m.yes + m.no;
  const pending = m.outcome === "pending";
  const now = Date.now() / 1000;
  const bettingOpen = pending && !m.paused && (m.kind === "govdao" || now < m.closeAt);
  const isCreator = address === m.creator;
  const isAdmin = !!cfg && address === cfg.admin;
  const canPropose = pending && m.status === "closed" && isCreator && now < m.resolveBy;
  const inChallenge = m.status === "proposed" && now < m.challengeEnds;
  const expired = pending && (m.status === "open" || m.status === "closed") && now >= m.resolveBy;
  const amt = Number(amount);

  // what the bettor would win if their side won, given the pool after their bet
  const stake = Math.round(amt * UGNOT);
  const projected = (() => {
    if (!stake || stake <= 0) return 0;
    const yes = m.yes + (side === "yes" ? stake : 0);
    const no = m.no + (side === "no" ? stake : 0);
    const t = yes + no;
    const sideTotal = side === "yes" ? yes : no;
    const fee = sideTotal === t ? 0 : Math.floor((t * m.feeBps) / 10000);
    return Math.floor((stake * (t - fee)) / sideTotal);
  })();

  async function run(label: string, func: string, args: string[], send = 0, after?: () => void) {
    let who = address;
    if (!who) who = await connect();
    if (!who) return;
    setBusy(true);
    setToast(null);
    try {
      const hash = await call(who, func, args, send);
      after?.();
      setToast({ kind: "ok", msg: `${label} confirmed${hash ? ` · tx ${hash.slice(0, 10)}…` : ""}` });
      setTimeout(load, 1500);
    } catch (e) {
      setToast({ kind: "err", msg: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }

  function placeBet() {
    if (!(amt >= MIN_BET_GNOT)) {
      setToast({ kind: "err", msg: `Minimum bet is ${MIN_BET_GNOT} GNOT` });
      return;
    }
    const mk = m!;
    run(`Bet ${amt} GNOT on ${side.toUpperCase()}`, "Bet", [String(mk.id), side], stake, () => {
      const odds = side === "yes" ? pct(mk.yesBps) : pct(10000 - mk.yesBps);
      const text = `I just put ${amt} GNOT on ${side.toUpperCase()}: "${mk.question}"\n\nThink I'm wrong? Take the other side on Verdict 👇`;
      setToast(null);
      setTimeout(
        () =>
          setToast({
            kind: "ok",
            msg: `Bet placed: ${amt} GNOT on ${side.toUpperCase()} (was ${odds}).`,
            share: tweetURL(text, `${SITE_URL}/m/${mk.id}`),
          }),
        0,
      );
    });
  }

  const claimable = pos && !pos.claimed && pos.claimable > 0;

  return (
    <div className="market">
      <Link href="/" className="back">
        ← All markets
      </Link>
      <div className="card-top">
        <span className={`tag ${m.kind}`}>{m.kind === "govdao" ? `GovDAO proposal #${m.proposalId}` : "Community"}</span>
        <StatusPill m={m} />
      </div>
      <h1 className="q">{m.question}</h1>

      <div className="market-grid">
        <div>
          <OddsBar yesBps={m.yesBps} big />
          <div className="sides">
            <div className="side yes">
              <span>YES</span>
              <b>{pct(m.yesBps)}</b>
              <small>
                {gnot(m.yes)} GNOT staked, pays {mult(m.multYes)}
              </small>
            </div>
            <div className="side no">
              <span>NO</span>
              <b>{pct(10000 - m.yesBps)}</b>
              <small>
                {gnot(m.no)} GNOT staked, pays {mult(m.multNo)}
              </small>
            </div>
          </div>

          <div className="facts card">
            <div>
              <span>Pool</span>
              <b>{gnot(total)} GNOT</b>
            </div>
            <div>
              <span>Bettors</span>
              <b>{m.bettors}</b>
            </div>
            <div>
              <span>Fee</span>
              <b>{m.feeBps / 100}%</b>
            </div>
            <div>
              <span>{m.kind === "govdao" ? "Settles" : "Betting closes"}</span>
              <b>{m.kind === "govdao" ? "When GovDAO vote ends" : `${when(m.closeAt)} (${timeLeft(m.closeAt)})`}</b>
            </div>
            <div>
              <span>{m.kind === "govdao" ? "Settled by" : "Created by"}</span>
              <b>{m.kind === "govdao" ? "On-chain GovDAO result" : who(m.creator, m.creatorName)}</b>
            </div>
            {m.kind === "community" && (
              <div>
                <span>Creator bond</span>
                <b>{gnot(m.bond)} GNOT</b>
              </div>
            )}
          </div>

          {m.kind === "community" && (
            <p className="muted small">
              The creator proposes the result after betting closes. It only becomes final after a 48-hour challenge
              window: anyone who thinks it&apos;s wrong can dispute it by matching the {gnot(m.bond)} GNOT bond, and
              whoever turns out to be wrong loses their bond to the other side. The creator earns half of the market fee.
            </p>
          )}

          {m.kind === "govdao" && (
            <p className="muted small">
              This market reads the result directly from <code>gno.land/r/gov/dao</code>. Nobody, including the
              Verdict admin, can decide it.{" "}
              <a href={gnowebLink().replace(/\/r\/.*$/, `/r/gov/dao:${m.proposalId}`)} target="_blank" rel="noreferrer">
                View proposal #{m.proposalId} ↗
              </a>
            </p>
          )}

          {m.kind === "govdao" && (
            <GovVotes
              proposalId={m.proposalId}
              link={gnowebLink().replace(/\/r\/.*$/, `/r/gov/dao:${m.proposalId}`)}
            />
          )}
        </div>

        <aside className="card betbox">
          {!pending ? (
            <>
              <h3>Result: {m.outcome.toUpperCase()}</h3>
              <p className="muted small">
                {m.note}, {when(m.resolvedAt)}
              </p>
              {claimable ? (
                <button className="btn big full" disabled={busy} onClick={() => run("Claim", "Claim", [String(m.id)])}>
                  Claim {gnot(pos!.claimable)} GNOT
                </button>
              ) : pos?.claimed ? (
                <p>✅ You&apos;ve claimed this market.</p>
              ) : address && pos === undefined ? (
                <p className="muted">Checking your payout…</p>
              ) : address ? (
                <p className="muted">Nothing to claim on this market.</p>
              ) : (
                <button className="btn full" onClick={connect}>
                  Connect to check your payout
                </button>
              )}
            </>
          ) : bettingOpen ? (
            <>
              <h3>Place a bet</h3>
              <div className="seg">
                <button className={side === "yes" ? "on yes" : ""} onClick={() => setSide("yes")}>
                  YES {pct(m.yesBps)}
                </button>
                <button className={side === "no" ? "on no" : ""} onClick={() => setSide("no")}>
                  NO {pct(10000 - m.yesBps)}
                </button>
              </div>
              <label className="amt">
                <input
                  type="number"
                  min={MIN_BET_GNOT}
                  step="0.1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
                <span>GNOT</span>
              </label>
              <div className="quick">
                {QUICK.map((q) => (
                  <button key={q} onClick={() => setAmount(String(q))}>
                    {q}
                  </button>
                ))}
              </div>
              <div className="projection">
                <span>If {side.toUpperCase()} wins you get</span>
                <b>{gnot(projected)} GNOT</b>
              </div>
              {isCreator && m.kind === "community" ? (
                <p className="muted small">You created this market and resolve it, so you can&apos;t bet on it.</p>
              ) : (
                <button className={`btn big full ${side}`} disabled={busy} onClick={placeBet}>
                  {busy ? "Confirm in Adena…" : address ? `Bet ${amount || 0} GNOT on ${side.toUpperCase()}` : "Connect & bet"}
                </button>
              )}
              <p className="muted tiny">Payout estimate assumes no one else bets. Odds move as people bet.</p>
            </>
          ) : (
            <>
              <h3>Betting closed</h3>
              {m.kind === "govdao" ? (
                <>
                  <p className="muted small">Voting has ended. Anyone can settle this market from the GovDAO result.</p>
                  <button className="btn full" disabled={busy} onClick={() => run("Settle", "Settle", [String(m.id)])}>
                    Settle market
                  </button>
                </>
              ) : m.status === "proposed" ? (
                <>
                  <p>
                    Proposed result: <b className={m.proposed === "yes" ? "yes-txt" : m.proposed === "no" ? "no-txt" : ""}>{m.proposed.toUpperCase()}</b>
                  </p>
                  {inChallenge ? (
                    <>
                      <p className="muted small">
                        Final on {when(m.challengeEnds)} ({timeLeft(m.challengeEnds)} left) unless someone disputes it.
                      </p>
                      {!isCreator && (
                        <button
                          className="btn ghost full"
                          disabled={busy}
                          onClick={() => run("Dispute", "Dispute", [String(m.id)], m.bond)}
                        >
                          Dispute (post {gnot(m.bond)} GNOT bond)
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <p className="muted small">Nobody disputed it in 48 hours. Anyone can finalize it now.</p>
                      <button className="btn full" disabled={busy} onClick={() => run("Finalize", "Finalize", [String(m.id)])}>
                        Finalize market
                      </button>
                    </>
                  )}
                </>
              ) : m.status === "disputed" ? (
                <>
                  <p>
                    ⚖️ The creator proposed <b>{m.proposed.toUpperCase()}</b> and {short(m.disputer)} disputed it.
                  </p>
                  <p className="muted small">
                    The admin rules by {when(m.ruleBy)}. Whoever was wrong loses their bond. With no ruling by then, anyone can
                    void the market and everyone is refunded.
                  </p>
                  {isAdmin && (
                    <div className="resolve">
                      <button className="btn yes" disabled={busy} onClick={() => run("Rule YES", "Rule", [String(m.id), "yes"])}>
                        Rule YES
                      </button>
                      <button className="btn no" disabled={busy} onClick={() => run("Rule NO", "Rule", [String(m.id), "no"])}>
                        Rule NO
                      </button>
                      <button className="btn ghost" disabled={busy} onClick={() => run("Rule VOID", "Rule", [String(m.id), "void"])}>
                        Void
                      </button>
                    </div>
                  )}
                  {now >= m.ruleBy && (
                    <button className="btn ghost full" disabled={busy} onClick={() => run("Void & refund", "VoidExpired", [String(m.id)])}>
                      No ruling in time: void & refund everyone
                    </button>
                  )}
                </>
              ) : canPropose ? (
                <>
                  <p className="muted small">
                    You created this market. Propose the result before {when(m.resolveBy)}. It becomes final after a 48-hour
                    challenge window.
                  </p>
                  <div className="resolve">
                    <button className="btn yes" disabled={busy} onClick={() => run("Propose YES", "Resolve", [String(m.id), "yes"])}>
                      YES
                    </button>
                    <button className="btn no" disabled={busy} onClick={() => run("Propose NO", "Resolve", [String(m.id), "no"])}>
                      NO
                    </button>
                    <button className="btn ghost" disabled={busy} onClick={() => run("Propose void", "Resolve", [String(m.id), "void"])}>
                      Void
                    </button>
                  </div>
                </>
              ) : m.paused && m.status === "open" ? (
                <p className="muted small">Betting on this market is paused by the admin.</p>
              ) : (
                <p className="muted small">
                  Waiting for {who(m.creator, m.creatorName)} to propose the result, by {when(m.resolveBy)}. If they don&apos;t,
                  everyone is refunded.
                </p>
              )}
            </>
          )}

          {expired && (
            <button className="btn ghost full" disabled={busy} onClick={() => run("Void & refund", "VoidExpired", [String(m.id)])}>
              Deadline passed: void & refund everyone
            </button>
          )}

          {pos && (pos.yes > 0 || pos.no > 0) && (
            <div className="mypos">
              Your position: {pos.yes > 0 && <span className="yes-txt">{gnot(pos.yes)} YES</span>}{" "}
              {pos.no > 0 && <span className="no-txt">{gnot(pos.no)} NO</span>}
            </div>
          )}

          {toast && (
            <div className={`toast ${toast.kind}`}>
              {toast.msg}
              {toast.share && (
                <a className="btn small" href={toast.share} target="_blank" rel="noreferrer">
                  Share on X
                </a>
              )}
            </div>
          )}

          <a
            className="share"
            href={tweetURL(`"${m.question}"\n\nThe market says ${pct(m.yesBps)} YES. What do you think?`, `${SITE_URL}/m/${m.id}`)}
            target="_blank"
            rel="noreferrer"
          >
            Share this market ↗
          </a>
        </aside>
      </div>
    </div>
  );
}

// X turns "Gno.land" into a link and then shows that site's preview card instead
// of ours. A one-dot leader (U+2024) looks like a period but is not linkified.
function unlink(text: string) {
  return text.replace(/(\w)\.(?=(land|app|io|com|org|xyz|dev|net)\b)/gi, "$1\u2024");
}

function tweetURL(text: string, url: string) {
  return `https://x.com/intent/post?text=${encodeURIComponent(unlink(text))}&url=${encodeURIComponent(url)}`;
}
