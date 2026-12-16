// Browser-side fetchers that go through our /api/q route.
import type { CreatorRow, GovProposal, LeaderEntry, Market, ProposalVotes, RealmConfig, UserRecord } from "./types";

async function get<T>(qs: string): Promise<T> {
  const r = await fetch(`/api/q?${qs}`, { cache: "no-store" });
  const body = await r.json();
  if (!r.ok) throw new Error(body?.error || `HTTP ${r.status}`);
  return body as T;
}

export const api = {
  markets: (offset = 0, limit = 50) => get<Market[]>(`fn=markets&offset=${offset}&limit=${limit}`),
  market: (id: number) => get<Market | null>(`fn=market&id=${id}`),
  user: (addr: string) => get<UserRecord>(`fn=user&addr=${encodeURIComponent(addr)}`),
  proposals: () => get<GovProposal[]>(`fn=proposals`),
  votes: (id: number) => get<ProposalVotes>(`fn=votes&id=${id}`),
  creators: (limit = 20) => get<CreatorRow[]>(`fn=creators&limit=${limit}`),
  config: () => get<RealmConfig>(`fn=config`),
  leaderboard: (limit = 50) => get<LeaderEntry[]>(`fn=leaderboard&limit=${limit}`),
};
