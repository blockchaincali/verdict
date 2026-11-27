"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { call } from "@/lib/adena";
import type { GovProposal, Market } from "@/lib/types";
import { useWallet } from "./Wallet";

const POLL_MS = 20_000;

/** Ready-made community questions with a deadline computed from today. */
function communityIdeas(now = new Date()) {
  const fmt = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  const inDays = (n: number) => new Date(now.getTime() + n * 86400_000);
  // the coming Sunday (at least 3 days out)
  const sunday = inDays(((7 - now.getDay()) % 7 || 7) + (now.getDay() >= 4 ? 7 : 0));
  // end of this month, or of next month if this one ends within a week
  const soon = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const bump = soon.getTime() - now.getTime() < 7 * 86400_000 ? 1 : 0;
  const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1 + bump, 0);
  const nextMonthEnd = new Date(now.getFullYear(), now.getMonth() + 2 + bump, 0);
  const hoursUntil = (d: Date) => Math.max(1, Math.round((d.getTime() - now.getTime()) / 3600_000) - 24);
  return [
    { q: `Will GovDAO accept 3 or more new proposals before ${fmt(sunday)}?`, h: hoursUntil(sunday), tag: "Governance" },
    { q: `Will a new app launch on Gno.land mainnet before ${fmt(monthEnd)}?`, h: hoursUntil(monthEnd), tag: "Ecosystem" },
    { q: `Will GNOT trade above $0.10 on GnoSwap before ${fmt(nextMonthEnd)}?`, h: hoursUntil(nextMonthEnd), tag: "Price" },
    { q: `Will IBC transfers go live on Gno.land mainnet before ${fmt(nextMonthEnd)}?`, h: hoursUntil(nextMonthEnd), tag: "Ecosystem" },
    { q: `Will Gno.land have 10 or more validators before ${fmt(nextMonthEnd)}?`, h: hoursUntil(nextMonthEnd), tag: "Network" },
    { q: `Will the Gnome Tavern hackathon winners be announced on time (Dec 21)?`, h: hoursUntil(new Date(2026, 11, 20)), tag: "Community" },
  ].filter((i) => i.h >= 1);
}

/**
 * "Ready to open": live GovDAO proposals that have no market yet (one click opens
 * one), plus ready-made community questions. Polls the chain so a newly
 * submitted proposal shows up within seconds, flagged as new.
 */
export default function Suggestions({ markets, compact = false }: { markets: Market[] | null; compact?: boolean }) {
  const { address, connect } = useWallet();
  const router = useRouter();
  const [props, setProps] = useState<GovProposal[] | null>(null);
  const [fresh, setFresh] = useState<Set<number>>(new Set());
  const [busy, setBusy] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const firstIds = useRef<Set<number> | null>(null);

  useEffect(() => {
    let alive = true;
    const load = () =>
      api
        .proposals()
        .then((ps) => {
          if (!alive) return;
          if (!firstIds.current) {
            firstIds.current = new Set(ps.map((p) => p.id));
          } else {
            const added = ps.filter((p) => !firstIds.current!.has(p.id)).map((p) => p.id);
            if (added.length) setFresh((f) => new Set([...f, ...added]));
          }
          setProps(ps);
        })
        .catch(() => alive && setProps((p) => p ?? []));
    load();
    const t = setInterval(load, POLL_MS);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  const marketByProp = useMemo(() => {
    const m = new Map<number, Market>();
    for (const mk of markets || []) if (mk.kind === "govdao") m.set(mk.proposalId, mk);
    return m;
  }, [markets]);

  const live = (props || []).filter((p) => p.status === "ACTIVE");
  const ideas = useMemo(() => communityIdeas(), []);

  async function openGov(pid: number) {
    setErr(null);
    const who = address || (await connect());
    if (!who) return;
    setBusy(pid);
    try {
      await call(who, "CreateGovDAOMarket", [String(pid)]);
      for (let i = 0; i < 6; i++) {
        await new Promise((r) => setTimeout(r, 1500));
        const mk = await api.markets(0, 5).catch(() => []);
        const hit = mk.find((x) => x.kind === "govdao" && x.proposalId === pid);
        if (hit) {
          router.push(`/m/${hit.id}`);
          return;
        }
      }
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className={`suggest ${compact ? "compact" : ""}`} aria-labelledby="suggest-title">
      <div className="suggest-head">
        <h2 id="suggest-title">{compact ? "Or start from a suggestion" : "Ready to open"}</h2>
        <p className="muted small">
          Live GovDAO proposals appear here the moment voting opens. Questions below come with a sensible
          deadline.
        </p>
      </div>

      <div className="suggest-gov">
        {props === null ? (
          <div className="suggest-row muted small">Checking GovDAO for open proposals…</div>
        ) : live.length === 0 ? (
          <div className="suggest-row muted small">
            No GovDAO proposal is open for votes right now. This list checks every 20 seconds.
          </div>
        ) : (
          live.map((p) => {
            const mk = marketByProp.get(p.id);
            return (
              <div key={p.id} className={`suggest-row gov ${fresh.has(p.id) ? "is-new" : ""}`}>
                <div className="suggest-body">
                  <span className="suggest-tag gov">
                    GovDAO #{p.id} is open for votes{fresh.has(p.id) && <b className="new-badge">New</b>}
                  </span>
                  <span className="suggest-q">Will &ldquo;{p.title}&rdquo; pass?</span>
                </div>
                {mk ? (
                  <Link className="btn small ghost" href={`/m/${mk.id}`}>
                    Bet on it
                  </Link>
                ) : (
                  <button className="btn small" disabled={busy === p.id} onClick={() => openGov(p.id)}>
                    {busy === p.id ? "Confirm in Adena…" : "Open market"}
                  </button>
                )}
              </div>
            );
          })
        )}
        {err && <div className="errbox">⚠️ {err}</div>}
      </div>

      <div className="suggest-ideas">
        {ideas.map((i) => (
          <Link key={i.q} className="idea" href={`/create?q=${encodeURIComponent(i.q)}&h=${i.h}`}>
            <span className="suggest-tag">{i.tag}</span>
            <span className="suggest-q">{i.q}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
