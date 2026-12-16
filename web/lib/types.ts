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
  status: MarketStatus;
  creatorName: string; // registered gno.land username, "" if none
  bond: number; // creator bond in ugnot (community markets)
  proposed: "" | "yes" | "no" | "void";
  challengeEnds: number;
  disputer: string;
  ruleBy: number;
  paused: boolean;
}

export interface CreatorRow {
  address: string;
  name: string;
  creatorEarned: number;
}

export type MarketStatus = "open" | "closed" | "proposed" | "disputed" | "resolved";

export interface RealmConfig {
  creatorBond: number;
  maxBet: number;
  minBet: number;
  feeBps: number;
  creatorShareBps: number;
  challengeWindow: number; // seconds
  admin: string;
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
  name?: string;
  creatorEarned?: number;
  wagered?: number;
  returned?: number;
  profit?: number;
  bets?: number;
  wins?: number;
  positions: Position[];
}

export interface LeaderRow {
  address: string;
  name: string;
  creatorEarned: number;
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
  name: string;
  creatorEarned: number;
  profit: number;
  atStake: number;
  bets: number;
  wins: number;
  settled: number;
}

export interface ProposalVotes {
  id: number;
  state: "open" | "accepted" | "rejected" | "unknown";
  yes: number; // percent of voting power, 0-100
  no: number;
  abstain: number;
  tiers: string;
}
