"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { connect as adenaConnect, getAdena } from "@/lib/adena";
import { short } from "@/lib/format";

type Ctx = {
  address: string | null;
  connecting: boolean;
  error: string | null;
  connect: () => Promise<string | null>;
  disconnect: () => void;
};

const WalletCtx = createContext<Ctx | null>(null);
const KEY = "verdict.addr";

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [address, setAddress] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved && getAdena()) setAddress(saved);
    } catch {}
  }, []);

  const connect = useCallback(async () => {
    setConnecting(true);
    setError(null);
    try {
      const a = await adenaConnect();
      setAddress(a);
      try {
        localStorage.setItem(KEY, a);
      } catch {}
      return a;
    } catch (e) {
      setError((e as Error).message);
      return null;
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAddress(null);
    try {
      localStorage.removeItem(KEY);
    } catch {}
  }, []);

  return (
    <WalletCtx.Provider value={{ address, connecting, error, connect, disconnect }}>
      {children}
    </WalletCtx.Provider>
  );
}

export function useWallet(): Ctx {
  const c = useContext(WalletCtx);
  if (!c) throw new Error("useWallet outside WalletProvider");
  return c;
}

export function WalletButton() {
  const { address, connecting, error, connect, disconnect } = useWallet();
  if (address) {
    return (
      <button className="btn ghost" onClick={disconnect} title="Disconnect">
        <span className="dot" /> {short(address)}
      </button>
    );
  }
  return (
    <div className="wallet">
      <button className="btn" onClick={connect} disabled={connecting}>
        {connecting ? "Connecting…" : "Connect Adena"}
      </button>
      {error && <div className="wallet-err">{error}</div>}
    </div>
  );
}
