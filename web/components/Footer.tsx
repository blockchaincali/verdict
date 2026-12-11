import Link from "next/link";
import { Logo } from "./Nav";
import { CHAIN_ID, GNOWEB_URL, IS_MAINNET, REALM_PATH, gnowebLink } from "@/lib/config";

export default function Footer() {
  const pkg = REALM_PATH.replace(/^gno\.land\/r\//, "/p/").replace(/\/verdict$/, "/parimutuel");
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <Logo />
          <p>
            Prediction markets for GNOT holders. Every bet, payout and result lives in a Gno.land realm. This site
            only reads and signs.
          </p>
        </div>
        <div>
          <h4>Use</h4>
          <Link href="/">Markets</Link>
          <Link href="/create">Open a market</Link>
          <Link href="/leaderboard">Leaderboard</Link>
        </div>
        <div>
          <h4>Verify</h4>
          <a href={gnowebLink()} target="_blank" rel="noreferrer">
            The realm on gnoweb
          </a>
          <a href={`${GNOWEB_URL}${pkg}`} target="_blank" rel="noreferrer">
            Payout math package
          </a>
          <a href="https://github.com/blockchaincali/verdict" target="_blank" rel="noreferrer">
            Source on GitHub
          </a>
        </div>
        <div>
          <h4>Get started</h4>
          <a href="https://adena.app" target="_blank" rel="noreferrer">
            Install Adena wallet
          </a>
          {!IS_MAINNET && (
            <a href="https://faucet.gno.land" target="_blank" rel="noreferrer">
              Get test GNOT
            </a>
          )}
          <a href="https://gno.land" target="_blank" rel="noreferrer">
            About Gno.land
          </a>
        </div>
      </div>
      <div className="wrap footer-base">
        <span>
          {IS_MAINNET
            ? `Live on Gno.land mainnet (${CHAIN_ID}). Bets use real GNOT.`
            : `Running on Gno.land testnet (${CHAIN_ID}). Test GNOT has no value.`}
        </span>
        <span>Built for the Gnome Tavern hackathon</span>
      </div>
    </footer>
  );
}
