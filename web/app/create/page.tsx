"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { call } from "@/lib/adena";
import { api } from "@/lib/api";
import { GNOWEB_URL } from "@/lib/config";
import { useWallet } from "@/components/Wallet";

const IDEAS = [
  "Will GNOT trade above $0.10 on GnoSwap before Jan 31?",
  "Will IBC transfers go live on Gno.land mainnet before Mar 1?",
  "Will 10 new apps launch on Gno.land mainnet before Feb 1?",
];

export default function Create() {
  const { address, connect } = useWallet();
  const router = useRouter();
  const [mode, setMode] = useState<"govdao" | "community">("govdao");
  const [pid, setPid] = useState("");
  const [question, setQuestion] = useState("");
  const [hours, setHours] = useState("72");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) {
      setMode("community");
      setQuestion(q.slice(0, 200));
    }
  }, []);

  async function submit() {
    setErr(null);
    let who = address || (await connect());
    if (!who) return;
    setBusy(true);
    try {
      const before = await api.markets(0, 1).catch(() => []);
      if (mode === "govdao") {
        if (!/^\d+$/.test(pid)) throw new Error("Enter the proposal number, e.g. 12");
        await call(who, "CreateGovDAOMarket", [pid]);
      } else {
        const q = question.trim();
        if (!q) throw new Error("Write a yes/no question");
        if (q.length > 200) throw new Error("Keep it under 200 characters");
        const h = Number(hours);
        if (!(h >= 1 && h <= 2160)) throw new Error("Betting window must be 1 to 2160 hours");
        await call(who, "CreateMarket", [q, String(Math.round(h))]);
      }
      // find the new market id
      const lastId = before[0]?.id || 0;
      for (let i = 0; i < 6; i++) {
        await new Promise((r) => setTimeout(r, 1500));
        const now = await api.markets(0, 1).catch(() => []);
        if (now[0] && now[0].id > lastId) {
          router.push(`/m/${now[0].id}`);
          return;
        }
      }
      router.push("/");
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="create">
      <h1>Open a market</h1>
      <div className="seg wide">
        <button className={mode === "govdao" ? "on" : ""} onClick={() => setMode("govdao")}>
          GovDAO proposal
        </button>
        <button className={mode === "community" ? "on" : ""} onClick={() => setMode("community")}>
          Community question
        </button>
      </div>

      {mode === "govdao" ? (
        <div className="card form">
          <p>
            &quot;Will GovDAO proposal #N pass?&quot; These markets settle automatically from the on-chain vote, so
            they&apos;re the most trustworthy kind. The proposal must still be open for votes.
          </p>
          <label>
            Proposal number
            <input inputMode="numeric" placeholder="e.g. 12" value={pid} onChange={(e) => setPid(e.target.value)} />
          </label>
          <a className="small" href={`${GNOWEB_URL}/r/gov/dao`} target="_blank" rel="noreferrer">
            See open GovDAO proposals ↗
          </a>
        </div>
      ) : (
        <div className="card form">
          <p>
            Any yes/no question with a clear answer and a deadline. You resolve it after betting closes, and you
            can&apos;t bet on it yourself. If you don&apos;t resolve within 7 days, anyone can void it and every
            bettor is refunded.
          </p>
          <label>
            Question
            <textarea
              maxLength={200}
              rows={3}
              placeholder="Will … before …?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
            />
            <small className="muted">{question.length}/200</small>
          </label>
          <div className="ideas">
            {IDEAS.map((i) => (
              <button key={i} onClick={() => setQuestion(i)}>
                {i}
              </button>
            ))}
          </div>
          <label>
            Betting closes in (hours)
            <input inputMode="numeric" value={hours} onChange={(e) => setHours(e.target.value)} />
          </label>
        </div>
      )}

      {err && <div className="errbox">⚠️ {err}</div>}
      <button className="btn big" disabled={busy} onClick={submit}>
        {busy ? "Confirm in Adena…" : address ? "Create market" : "Connect & create"}
      </button>
    </div>
  );
}
