"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { LeaderEntry } from "@/lib/types";
import { gnot, short } from "@/lib/format";
import { ErrorBox, Spinner } from "@/components/ui";
import { useWallet } from "@/components/Wallet";

export default function Leaderboard() {
  const { address } = useWallet();
  const [rows, setRows] = useState<LeaderEntry[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const load = () =>
      api
        .leaderboard(50)
        .then((r) => alive && (setRows(r), setErr(null)))
        .catch((e) => alive && setErr(e.message));
    load();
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
                      {short(r.address)}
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
    </div>
  );
}
