export type Outcome = "pending" | "yes" | "no" | "void";

export interface Market {
  id: number;
  kind: "community" | "govdao";
  question: string;
  creator: string;
  proposalId: number;
  createdAt: number;
  closeAt: number; // 0 for GovDAO markets (close when voting ends)
  resolveBy: number;
  resolvedAt: number;
  outcome: Outcome;
  note: string;
  yes: number; // ugnot
  no: number; // ugnot
  yesBps: number; // 0..10000
  multYes: number; // bps, 25000 = 2.5x
  multNo: number;
  bettors: number;
  feeBps: number;
}

export interface Position {
  id: number;
  yes: number;
  no: number;
  claimed: boolean;
  claimable: number;
}

export interface UserRecord {
  address: string;
  wagered?: number;
  returned?: number;
  profit?: number;
  bets?: number;
  wins?: number;
  positions: Position[];
}

export interface LeaderRow {
  address: string;
  profit: number;
  wagered: number;
  bets: number;
  wins: number;
}

export interface GovProposal {
  id: number;
  title: string;
  status: "ACTIVE" | "ACCEPTED" | "REJECTED" | "UNKNOWN";
}

export interface LeaderEntry {
  address: string;
  profit: number;
  atStake: number;
  bets: number;
  wins: number;
  settled: number;
}
