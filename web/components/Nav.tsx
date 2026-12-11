"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { WalletButton } from "./Wallet";
import { CHAIN_ID, NETWORK_LABEL } from "@/lib/config";

const LINKS = [
  { href: "/", label: "Markets" },
  { href: "/create", label: "Open a market" },
  { href: "/leaderboard", label: "Leaderboard" },
];

/** The mark: a V whose strokes are YES (jade) and NO (coral), meeting at a brass point. */
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <path d="M5 6 L16 25" stroke="var(--yes)" strokeWidth="5" strokeLinecap="round" />
      <path d="M27 6 L16 25" stroke="var(--no)" strokeWidth="5" strokeLinecap="round" />
      <circle cx="16" cy="25" r="3.6" fill="var(--brass)" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="logo" aria-label="Verdict home">
      <Mark />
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
    <>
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
            {NETWORK_LABEL}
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
    </header>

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
            {NETWORK_LABEL}
          </span>
        </div>
      </div>
    </>
  );
}
