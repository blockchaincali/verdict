"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { LeaderRow } from "@/lib/types";
import { gnot, short } from "@/lib/format";
import { ErrorBox, Spinner } from "@/components/ui";
import { useWallet } from "@/components/Wallet";

export default function Leaderboard() {
  const { address } = useWallet();
  const [rows, setRows] = useState<LeaderRow[] | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    api.leaderboard(50).then(setRows).catch((e) => setErr(e.message));
  }, []);

  return (
    <div>
      <h1>Leaderboard</h1>
      <p className="muted">Top forecasters by realized profit: claimed winnings minus GNOT wagered.</p>
      {err && <ErrorBox msg={err} />}
      {!rows && !err && <Spinner />}
      {rows && rows.length === 0 && <div className="empty">No bets yet. Be the first.</div>}
      {rows && rows.length > 0 && (
        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Forecaster</th>
              <th>Profit</th>
              <th>Wagered</th>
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
                <td className={r.profit >= 0 ? "yes-txt" : "no-txt"}>
                  {r.profit >= 0 ? "+" : ""}
                  {gnot(r.profit)}
                </td>
                <td>{gnot(r.wagered)}</td>
                <td>{r.bets}</td>
                <td>{r.wins}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
