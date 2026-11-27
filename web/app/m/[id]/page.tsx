import type { Metadata } from "next";
import MarketView from "@/components/MarketView";
import { getMarket } from "@/lib/chain";
import { pct } from "@/lib/format";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  try {
    const m = await getMarket(Number(id));
    if (m) {
      const desc = `Market says ${pct(m.yesBps)} YES. Bet GNOT on Verdict, the prediction market on Gno.land.`;
      return {
        title: `${m.question} · Verdict`,
        description: desc,
        openGraph: { title: m.question, description: desc },
        twitter: { card: "summary_large_image", title: m.question, description: desc },
      };
    }
  } catch {}
  return { title: "Market · Verdict" };
}

export default async function Page({ params }: Props) {
  const { id } = await params;
  return <MarketView id={Number(id)} />;
}
