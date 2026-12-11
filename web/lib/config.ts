export const REALM_PATH =
  process.env.NEXT_PUBLIC_REALM_PATH || "gno.land/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict";
export const CHAIN_ID = process.env.NEXT_PUBLIC_CHAIN_ID || "gnoland-1";
export const CHAIN_NAME = process.env.NEXT_PUBLIC_CHAIN_NAME || "Gno.land";
export const RPC_URL =
  process.env.NEXT_PUBLIC_RPC_URL || "https://rpc.gno.land:443";
export const GNOWEB_URL =
  process.env.NEXT_PUBLIC_GNOWEB_URL || "https://gno.land";
export const IS_MAINNET = CHAIN_ID === "gnoland-1";
export const NETWORK_LABEL = IS_MAINNET ? "Gno.land mainnet" : `${CHAIN_NAME} testnet`;
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/+$/, "");

/** gnoweb URL for a path inside the realm, e.g. "m/3". */
export function gnowebLink(sub = ""): string {
  const base = `${GNOWEB_URL}/${REALM_PATH.replace(/^gno\.land\//, "")}`;
  return sub ? `${base}:${sub}` : base;
}

export const UGNOT = 1_000_000;
export const MIN_BET_GNOT = 0.1;
