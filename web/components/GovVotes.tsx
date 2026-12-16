"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import type { ProposalVotes } from "@/lib/types";

/** Live GovDAO vote shares for the proposal a market is about, refreshed every 20s. */
export default function GovVotes({ proposalId, link }: { proposalId: number; link: string }) {
  const [v, setV] = useState<ProposalVotes | null>(null);

  useEffect(() => {
    let alive = true;
    const load = () =>
      api
        .votes(proposalId)
        .then((r) => alive && setV(r))
        .catch(() => {});
    load();
    const t = setInterval(load, 20_000);
    return () => {
      alive = false;
      clearInterval(t);
    };
  }, [proposalId]);

  if (!v) return null;
  const rows: [string, number, string][] = [
    ["Yes", v.yes, "var(--yes)"],
    ["No", v.no, "var(--no)"],
    ["Abstain", v.abstain, "var(--faint)"],
  ];
  const voted = v.yes + v.no + v.abstain;
  const label =
    v.state === "open" ? "Voting now" : v.state === "accepted" ? "Accepted" : v.state === "rejected" ? "Rejected" : "Vote";

  return (
    <div className="card govvotes">
      <div className="govvotes-head">
        <h3>
          {v.state === "open" && <span className="livedot" aria-hidden />}
          How GovDAO is voting on #{proposalId}
        </h3>
        <span className={`pill ${v.state === "open" ? "live" : "closed"}`}>{label}</span>
      </div>
      {rows.map(([name, val, color]) => (
        <div className="govvotes-row" key={name}>
          <span>{name}</span>
          <div className="govvotes-track">
            <div style={{ width: `${val}%`, background: color }} />
          </div>
          <b>{val % 1 === 0 ? val : val.toFixed(1)}%</b>
        </div>
      ))}
      <p className="muted small">
        {voted < 100 && v.state === "open"
          ? `${(100 - voted).toFixed(voted % 1 === 0 ? 0 : 1)}% of voting power hasn't voted yet. `
          : ""}
        {v.tiers ? `Eligible: ${v.tiers}. ` : ""}Read live from <code>r/gov/dao</code>.{" "}
        <a href={link} target="_blank" rel="noreferrer">
          Open the proposal ↗
        </a>
      </p>
    </div>
  );
}
