// Server-side reads from the Gno RPC. Only used in route handlers and server
// components, so the browser never talks to the RPC directly (no CORS issues).
import { REALM_PATH, RPC_URL } from "./config";
import type { CreatorRow, GovProposal, ProposalVotes, LeaderEntry, LeaderRow, Market, RealmConfig, UserRecord } from "./types";

/** Evaluates `<realm>.<expr>` with vm/qeval_json and returns the first result's string value. */
async function qevalString(expr: string): Promise<string> {
  const data = Buffer.from(`${REALM_PATH}.${expr}`).toString("base64");
  const res = await fetch(RPC_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "abci_query",
      params: { path: "vm/qeval_json", data },
    }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`RPC HTTP ${res.status}`);
  const body = await res.json();
  if (body.error) throw new Error(body.error.message || "RPC error");
  const base = body?.result?.response?.ResponseBase;
  if (base?.Error) {
    throw new Error(base.Log || JSON.stringify(base.Error));
  }
  const raw = Buffer.from(base?.Data || "", "base64").toString("utf8");
  if (!raw || raw === "null") throw new Error("empty response");
  const parsed = JSON.parse(raw);
  // Older nodes return a bare array of TypedValues; current ones wrap it as {"results": [...]}.
  const values = Array.isArray(parsed) ? parsed : parsed?.results;
  const v = Array.isArray(values) ? values[0]?.V : undefined;
  if (!v || typeof v.value !== "string") {
    throw new Error("unexpected qeval_json shape: " + raw.slice(0, 200));
  }
  return v.value;
}

async function qevalJSON<T>(expr: string): Promise<T> {
  return JSON.parse(await qevalString(expr)) as T;
}

const ADDR_RE = /^g1[0-9a-z]{38}$/;

export function getMarkets(offset = 0, limit = 50) {
  return qevalJSON<Market[]>(`MarketsJSON(${int(offset)}, ${int(limit)})`);
}

export function getMarket(id: number) {
  return qevalJSON<Market | null>(`MarketJSON(${int(id)})`);
}

export function getUser(addr: string) {
  if (!ADDR_RE.test(addr)) throw new Error("bad address");
  return qevalJSON<UserRecord>(`UserJSON("${addr}")`);
}

export function getCreators(limit = 20) {
  return qevalJSON<CreatorRow[]>(`CreatorsJSON(${int(limit)})`);
}

export function getConfig() {
  return qevalJSON<RealmConfig>(`ConfigJSON()`);
}

export function getLeaderboard(limit = 50) {
  return qevalJSON<LeaderRow[]>(`LeaderboardJSON(${int(limit)})`);
}

function int(n: number): number {
  const v = Math.trunc(Number(n));
  if (!Number.isFinite(v) || v < 0 || v > 1_000_000_000) throw new Error("bad number");
  return v;
}

/** Renders a realm path with vm/qrender and returns the markdown. */
async function qrender(pkgPath: string, path: string): Promise<string> {
  const data = Buffer.from(`${pkgPath}:${path}`).toString("base64");
  const res = await fetch(RPC_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "abci_query", params: { path: "vm/qrender", data } }),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`RPC HTTP ${res.status}`);
  const body = await res.json();
  const base = body?.result?.response?.ResponseBase;
  if (base?.Error) throw new Error(base.Log || "render failed");
  return Buffer.from(base?.Data || "", "base64").toString("utf8");
}

/**
 * The newest GovDAO proposals, read from the list page of gno.land/r/gov/dao.
 * Each item looks like:
 *   ### [Prop #43 - Some title](/r/gov/dao:43)
 *   Author: ...
 *   Status: ACCEPTED
 * Used only for suggestions: market settlement reads the proposal page on-chain.
 */
export async function getGovProposals(pages = 2): Promise<GovProposal[]> {
  const out: GovProposal[] = [];
  const seen = new Set<number>();
  for (let page = 1; page <= pages; page++) {
    const md = await qrender("gno.land/r/gov/dao", page === 1 ? "" : `?page=${page}`);
    const re = /### \[Prop #(\d+) - ([\s\S]*?)\]\([^)]*\)\s*\n[\s\S]*?Status: (ACTIVE|ACCEPTED|REJECTED|UNKNOWN)/g;
    let m: RegExpExecArray | null;
    let found = 0;
    while ((m = re.exec(md))) {
      const id = Number(m[1]);
      if (seen.has(id)) continue;
      seen.add(id);
      found++;
      out.push({ id, title: unescapeMd(m[2]).trim(), status: m[3] as GovProposal["status"] });
    }
    if (found === 0) break;
  }
  return out.sort((a, b) => b.id - a.id);
}

function unescapeMd(s: string): string {
  return s.replace(/\\([\\`*_{}\[\]()#+\-.!|<>~])/g, "$1");
}

/** What a position pays on a resolved market, mirroring the realm's pari-mutuel math. */
function payoutFor(m: Market, yes: number, no: number): number {
  const total = m.yes + m.no;
  if (m.outcome === "void") return yes + no;
  const side = m.outcome === "yes" ? m.yes : m.no;
  const mine = m.outcome === "yes" ? yes : no;
  if (!mine || !side) return 0;
  const fee = side === total ? 0 : Math.floor((total * m.feeBps) / 10000);
  // BigInt avoids float error on large pools, like the realm's 128-bit mulDiv
  return Number((BigInt(mine) * BigInt(total - fee)) / BigInt(side));
}

/**
 * Leaderboard ranked by profit on SETTLED markets only, so an open bet never
 * shows as a loss. Open positions are reported separately as "at stake".
 */
export async function getLeaderboardSettled(limit = 50): Promise<LeaderEntry[]> {
  const [rows, markets] = await Promise.all([getLeaderboard(100), getMarkets(0, 100)]);
  const byId = new Map(markets.map((m) => [m.id, m]));
  const users = await Promise.all(rows.map((r) => getUser(r.address).catch(() => null)));
  const out: LeaderEntry[] = [];
  users.forEach((u, i) => {
    if (!u) return;
    let profit = 0, atStake = 0, wins = 0, settled = 0;
    for (const p of u.positions) {
      const m = byId.get(p.id);
      if (!m) continue;
      const stake = p.yes + p.no;
      if (m.outcome === "pending") {
        atStake += stake;
      } else {
        settled++;
        const pay = payoutFor(m, p.yes, p.no);
        profit += pay - stake;
        // a win = a correct call (a stake on the winning side), even if a one-sided pool paid back only the stake
        if ((m.outcome === "yes" && p.yes > 0) || (m.outcome === "no" && p.no > 0)) wins++;
      }
    }
    out.push({
      address: rows[i].address,
      name: rows[i].name || "",
      creatorEarned: rows[i].creatorEarned || 0,
      profit,
      atStake,
      bets: rows[i].bets,
      wins,
      settled,
    });
  });
  out.sort((a, b) => b.profit - a.profit || b.wins - a.wins || b.atStake - a.atStake);
  return out.slice(0, limit);
}

/**
 * Live vote shares on one GovDAO proposal, read from its gnoweb page
 * (the "### Stats" section). Display only: settlement is done by the realm.
 */
export async function getProposalVotes(id: number): Promise<ProposalVotes> {
  const md = await qrender("gno.land/r/gov/dao", String(int(id)));
  const num = (label: string) => {
    const m = md.match(new RegExp("\\b" + label + "[\\s*_]*PERCENT[\\s*_:]*([0-9.]+)\\s*%", "i"));
    return m ? Math.max(0, Math.min(100, Number(m[1]))) : 0;
  };
  let state: ProposalVotes["state"] = "unknown";
  if (/HAS BEEN ACCEPTED/i.test(md)) state = "accepted";
  else if (/HAS BEEN (REJECTED|DENIED)/i.test(md)) state = "rejected";
  else if (/open for votes/i.test(md)) state = "open";
  const tiers = (md.match(/Tiers eligible to vote:\s*([^\n]*)/i)?.[1] || "").replace(/[*_]/g, "").trim();
  return { id, state, yes: num("YES"), no: num("NO"), abstain: num("ABSTAIN"), tiers };
}
