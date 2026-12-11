"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { call } from "@/lib/adena";
import { api } from "@/lib/api";
import { GNOWEB_URL } from "@/lib/config";
import { useWallet } from "@/components/Wallet";
import Suggestions from "@/components/Suggestions";
import type { Market } from "@/lib/types";

function CreateForm() {
  const { address, connect } = useWallet();
  const router = useRouter();
  const [mode, setMode] = useState<"govdao" | "community">("govdao");
  const [pid, setPid] = useState("");
  const [question, setQuestion] = useState("");
  const [hours, setHours] = useState("72");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [markets, setMarkets] = useState<Market[] | null>(null);
  const [bond, setBond] = useState(2_000_000);

  useEffect(() => {
    api.markets(0, 100).then(setMarkets).catch(() => setMarkets([]));
    api.config().then((c) => setBond(c.creatorBond)).catch(() => {});
  }, []);

  // ?q= and ?h= come from suggestions (also when clicked on this same page)
  const sp = useSearchParams();
  const search = sp.toString();
  useEffect(() => {
    const q = sp.get("q");
    const h = sp.get("h");
    if (q) {
      setMode("community");
      setQuestion(q.slice(0, 200));
      if (h && /^\d+$/.test(h)) setHours(h);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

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
        await call(who, "CreateMarket", [q, String(Math.round(h))], bond);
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
            Any yes/no question with a clear answer and a deadline. You can&apos;t bet on it yourself. Opening it
            locks a <b>{(bond / 1_000_000).toFixed(2)} GNOT creator bond</b>. After betting closes you propose the
            result; it becomes final after a 48-hour window in which anyone can dispute it by matching your bond. Get it
            right and you get your bond back plus <b>half of the market fee</b>. If you don&apos;t propose within 7 days,
            anyone can void the market, every bettor is refunded and the bond goes to the treasury.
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

      <Suggestions markets={markets} compact />
    </div>
  );
}

export default function Create() {
  return (
    <Suspense fallback={null}>
      <CreateForm />
    </Suspense>
  );
}
