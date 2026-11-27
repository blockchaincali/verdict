"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { WalletButton } from "./Wallet";
import { CHAIN_ID } from "@/lib/config";

const LINKS = [
  { href: "/", label: "Markets" },
  { href: "/create", label: "Open a market" },
  { href: "/leaderboard", label: "Leaderboard" },
];

export function Logo() {
  return (
    <Link href="/" className="logo" aria-label="Verdict home">
      <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
        <rect x="3" y="24" width="26" height="4" rx="1.5" fill="currentColor" opacity=".35" />
        <rect x="9" y="6" width="14" height="7" rx="2" transform="rotate(-30 16 9.5)" fill="var(--brass)" />
        <rect x="14.6" y="11" width="2.8" height="13" rx="1.4" transform="rotate(-30 16 17.5)" fill="currentColor" />
      </svg>
      <span>Verdict</span>
    </Link>
  );
}

export default function Nav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? path === "/" || path.startsWith("/m/") : path.startsWith(href));

  return (
    <header className={`nav ${open ? "is-open" : ""}`}>
      <div className="wrap nav-inner">
        <Logo />
        <nav className="nav-links" aria-label="Main">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={isActive(l.href) ? "active" : ""} aria-current={isActive(l.href) ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="nav-right">
          <span className="net" title={`Connected to Gno.land ${CHAIN_ID}`}>
            <span className="net-dot" />
            Onyx testnet
          </span>
          <div className="nav-wallet">
            <WalletButton />
          </div>
          <button
            className="burger"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </div>

      <div id="mobile-menu" className="sheet" hidden={!open}>
        <nav className="wrap sheet-links" aria-label="Mobile">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={isActive(l.href) ? "active" : ""}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="wrap sheet-foot">
          <WalletButton />
          <span className="net">
            <span className="net-dot" />
            Onyx testnet
          </span>
        </div>
      </div>
    </header>
  );
}
