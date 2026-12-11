"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { CreatorRow, LeaderEntry } from "@/lib/types";
import { gnot, who } from "@/lib/format";
import { ErrorBox, Spinner } from "@/components/ui";
import { useWallet } from "@/components/Wallet";

export default function Leaderboard() {
  const { address } = useWallet();
  const [rows, setRows] = useState<LeaderEntry[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [creators, setCreators] = useState<CreatorRow[]>([]);

  useEffect(() => {
    let alive = true;
    const load = () =>
      api
        .leaderboard(50)
        .then((r) => alive && (setRows(r), setErr(null)))
        .catch((e) => alive && setErr(e.message));
    const loadCreators = () =>
      api
        .creators(20)
        .then((c) => alive && setCreators(c))
        .catch(() => {});
    load();
    loadCreators();
    const t = setInterval(load, 20_000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, []);

  const anySettled = (rows || []).some((r) => r.settled > 0);

  return (
    <div className="board">
      <h1>Leaderboard</h1>
      <p className="muted">
        Ranked by profit on settled markets, then by correct calls. GNOT in markets that are still open shows as at
        stake, not as a loss.
      </p>
      {err && <ErrorBox msg={`Couldn't load the leaderboard: ${err}`} />}
      {!rows && !err && <Spinner />}
      {rows && rows.length === 0 && (
        <div className="empty">
          No bets yet. <Link href="/">Pick a market</Link> and be the first.
        </div>
      )}
      {rows && rows.length > 0 && (
        <>
          {!anySettled && <p className="small muted">No market has settled yet, so everyone is even for now.</p>}
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Forecaster</th>
                  <th>Profit (GNOT)</th>
                  <th>At stake (GNOT)</th>
                  <th>Bets</th>
                  <th>Wins</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.address} className={r.address === address ? "me" : ""}>
                    <td>{i + 1}</td>
                    <td>
                      {who(r.address, r.name)}
                      {r.address === address && " (you)"}
                    </td>
                    <td className={r.profit > 0 ? "yes-txt" : r.profit < 0 ? "no-txt" : "muted"}>
                      {r.profit > 0 ? "+" : ""}
                      {gnot(r.profit)}
                    </td>
                    <td>{r.atStake ? gnot(r.atStake) : "0"}</td>
                    <td>{r.bets}</td>
                    <td>{r.wins}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
      {creators.length > 0 && (
        <>
          <h2>Top market creators</h2>
          <p className="muted">Creators earn half of the fee on every market they open.</p>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Creator</th>
                  <th>Earned (GNOT)</th>
                </tr>
              </thead>
              <tbody>
                {creators.map((c, i) => (
                  <tr key={c.address} className={c.address === address ? "me" : ""}>
                    <td>{i + 1}</td>
                    <td>
                      {who(c.address, c.name)}
                      {c.address === address && " (you)"}
                    </td>
                    <td className="yes-txt">+{gnot(c.creatorEarned)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
