import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { WalletButton, WalletProvider } from "@/components/Wallet";
import { CHAIN_ID, SITE_URL, gnowebLink } from "@/lib/config";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Verdict · Prediction markets on Gno.land",
  description:
    "Put your GNOT where your opinion is. Bet on GovDAO votes and community questions. GovDAO markets settle straight from on-chain governance.",
  openGraph: {
    title: "Verdict · Prediction markets on Gno.land",
    description: "Put your GNOT where your opinion is.",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <WalletProvider>
          <header className="nav">
            <div className="wrap nav-inner">
              <Link href="/" className="logo">
                <span className="logo-mark">⚖</span> Verdict
              </Link>
              <nav className="links">
                <Link href="/">Markets</Link>
                <Link href="/create">Create</Link>
                <Link href="/leaderboard">Leaderboard</Link>
              </nav>
              <WalletButton />
            </div>
          </header>
          <main className="wrap">{children}</main>
          <footer className="wrap footer">
            <span>
              Runs fully on-chain on Gno.land ({CHAIN_ID}). This site is a window onto the{" "}
              <a href={gnowebLink()} target="_blank" rel="noreferrer">
                Verdict realm
              </a>
              .
            </span>
            <span>
              <a href="https://github.com/blockchaincali/verdict" target="_blank" rel="noreferrer">
                GitHub
              </a>
            </span>
          </footer>
        </WalletProvider>
      </body>
    </html>
  );
}
