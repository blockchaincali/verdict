"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Market } from "@/lib/types";
import { gnot, pct } from "@/lib/format";

const MOTTO = "Put your GNOT where your opinion is.";

// Shown when there are no live markets yet. They open the create form prefilled.
const STARTERS = [
  "Will GNOT trade above $0.10 before Jan 31?",
  "Will IBC transfers go live on Gno.land mainnet by March?",
];

type Line = { text: string; market?: Market; starter?: boolean };

const TYPE_MS = 42;
const DELETE_MS = 16;
const HOLD_MOTTO = 2600;
const HOLD_QUESTION = 3800;

/**
 * The hero headline. It types the motto, clears it, then types a real open
 * market from the chain (most GNOT in play first) and shows its live odds
 * underneath, then goes back to the motto.
 */
export default function Typewriter({ markets }: { markets: Market[] | null }) {
  const lines = useMemo<Line[]>(() => {
    const open = (markets || [])
      .filter((m) => m.outcome === "pending" && (m.kind === "govdao" || m.closeAt > Date.now() / 1000))
      .sort((a, b) => b.yes + b.no - (a.yes + a.no))
      .slice(0, 3);
    const qs: Line[] = open.length
      ? open.map((m) => ({ text: m.question, market: m }))
      : STARTERS.map((t) => ({ text: t, starter: true }));
    // motto between every question
    return qs.flatMap((q) => [{ text: MOTTO }, q]);
  }, [markets]);

  const [idx, setIdx] = useState(0);
  // start with the full motto on screen, so the first frame matches the static version
  const [shown, setShown] = useState(MOTTO);
  const [phase, setPhase] = useState<"typing" | "holding" | "deleting">("holding");
  const [reduced, setReduced] = useState(true);
  const linesRef = useRef(lines);
  linesRef.current = lines;

  // Static headline when motion is reduced, and on phones: a fixed headline reads
  // better on a small screen and keeps the main thread free for taps.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 680px)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const line = linesRef.current[idx % linesRef.current.length];
    const full = line.text;
    let t: ReturnType<typeof setTimeout>;

    if (phase === "typing") {
      if (shown.length < full.length) {
        t = setTimeout(() => setShown(full.slice(0, shown.length + 1)), TYPE_MS + (full[shown.length] === " " ? 30 : 0));
      } else {
        t = setTimeout(() => setPhase("holding"), 0);
      }
    } else if (phase === "holding") {
      t = setTimeout(() => setPhase("deleting"), line.market || line.starter ? HOLD_QUESTION : HOLD_MOTTO);
    } else {
      if (shown.length > 0) {
        t = setTimeout(() => setShown(shown.slice(0, -1)), DELETE_MS);
      } else {
        t = setTimeout(() => {
          setIdx((i) => (i + 1) % linesRef.current.length);
          setPhase("typing");
        }, 280);
      }
    }
    return () => clearTimeout(t);
  }, [shown, phase, idx, reduced]);

  const line = lines[idx % lines.length];
  const longest = lines.reduce((a, l) => (l.text.length > a.length ? l.text : a), MOTTO);
  const done = phase === "holding";

  if (reduced) {
    const top = lines.find((l) => l.market)?.market;
    return (
      <div className="tw">
        <h1 className="tw-text">{MOTTO}</h1>
        {top && (
          <Link href={`/m/${top.id}`} className="tw-static">
            <span className="tw-label">{top.kind === "govdao" ? "Live GovDAO market" : "Live market"}</span>
            <span className="tw-static-q">{top.question}</span>
            <span className="tw-static-row">
              <span className="tw-mini">
                <span className="tw-mini-yes" style={{ width: `${top.yesBps / 100}%` }} />
              </span>
              <span className="yes-txt">{pct(top.yesBps)} yes</span>
              <span className="tw-pool">{gnot(top.yes + top.no)} GNOT in play</span>
            </span>
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="tw">
      <h1 className="tw-text" aria-label={MOTTO}>
        {/* invisible copy of the longest line reserves exactly the height needed */}
        <span className="tw-ghost" aria-hidden="true">
          {longest}
        </span>
        <span className="tw-live" aria-hidden="true">
          {shown}
          <span className={`tw-caret ${phase === "holding" ? "blink" : ""}`} />
        </span>
      </h1>
      <div className={`tw-readout ${done && (line.market || line.starter) ? "on" : ""}`} aria-live="polite">
        {line.market ? (
          <>
            <span className="tw-label">{line.market.kind === "govdao" ? "Live GovDAO market" : "Live market"}</span>
            <span className="tw-mini">
              <span className="tw-mini-yes" style={{ width: `${line.market.yesBps / 100}%` }} />
            </span>
            <span className="yes-txt">{pct(line.market.yesBps)} yes</span>
            <span className="tw-pool">{gnot(line.market.yes + line.market.no)} GNOT in play</span>
            <Link className="tw-link" href={`/m/${line.market.id}`}>
              Take a side
            </Link>
          </>
        ) : line.starter ? (
          <>
            <span className="tw-label">Nobody has asked this yet</span>
            <Link className="tw-link" href={`/create?q=${encodeURIComponent(line.text)}`}>
              Open this market
            </Link>
          </>
        ) : null}
      </div>
    </div>
  );
}
