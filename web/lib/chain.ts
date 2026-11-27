// Server-side reads from the Gno RPC. Only used in route handlers and server
// components, so the browser never talks to the RPC directly (no CORS issues).
import { REALM_PATH, RPC_URL } from "./config";
import type { LeaderRow, Market, UserRecord } from "./types";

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

export function getLeaderboard(limit = 50) {
  return qevalJSON<LeaderRow[]>(`LeaderboardJSON(${int(limit)})`);
}

function int(n: number): number {
  const v = Math.trunc(Number(n));
  if (!Number.isFinite(v) || v < 0 || v > 1_000_000_000) throw new Error("bad number");
  return v;
}
