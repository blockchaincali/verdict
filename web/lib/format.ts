import { UGNOT } from "./config";

export function gnot(ugnot: number, digits = 2): string {
  const v = ugnot / UGNOT;
  return v.toLocaleString("en-US", {
    minimumFractionDigits: v !== 0 && Math.abs(v) < 1 ? 2 : 0,
    maximumFractionDigits: digits,
  });
}

export function pct(bps: number): string {
  return `${Math.round(bps / 100)}%`;
}

export function mult(bps: number): string {
  return bps ? `${(bps / 10_000).toFixed(2)}x` : "—";
}

export function short(addr: string): string {
  return addr.length > 14 ? `${addr.slice(0, 8)}…${addr.slice(-4)}` : addr;
}

/** "@name" for registered gno.land users, a short address otherwise. */
export function who(addr: string, name?: string): string {
  return name ? `@${name}` : short(addr);
}

export function when(unix: number): string {
  if (!unix) return "";
  return new Date(unix * 1000).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function timeLeft(unix: number): string {
  const s = unix - Date.now() / 1000;
  if (s <= 0) return "closed";
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  if (d > 0) return `${d}d ${h}h left`;
  if (h > 0) return `${h}h ${m}m left`;
  return `${m}m left`;
}
