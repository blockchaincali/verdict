import { NextRequest, NextResponse } from "next/server";
import { getConfig, getCreators, getGovProposals, getLeaderboardSettled, getMarket, getMarkets, getProposalVotes, getUser } from "@/lib/chain";

export const dynamic = "force-dynamic";

// GET /api/q?fn=markets|market|user|leaderboard&...
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  try {
    switch (q.get("fn")) {
      case "markets":
        return ok(await getMarkets(Number(q.get("offset") || 0), Number(q.get("limit") || 50)));
      case "market":
        return ok(await getMarket(Number(q.get("id"))));
      case "user":
        return ok(await getUser(String(q.get("addr") || "")));
      case "proposals":
        return ok(await getGovProposals(2));
      case "votes":
        return ok(await getProposalVotes(Number(q.get("id"))));
      case "creators":
        return ok(await getCreators(Number(q.get("limit") || 20)));
      case "config":
        return ok(await getConfig());
      case "leaderboard":
        return ok(await getLeaderboardSettled(Number(q.get("limit") || 50)));
    }
    return NextResponse.json({ error: "unknown fn" }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}

function ok(data: unknown) {
  return NextResponse.json(data, {
    headers: { "cache-control": "s-maxage=3, stale-while-revalidate=10" },
  });
}
