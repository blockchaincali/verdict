// Thin wrapper over the Adena browser extension (window.adena).
import { CHAIN_ID, CHAIN_NAME, REALM_PATH, RPC_URL } from "./config";

type AdenaResponse<T = any> = {
  code: number;
  status: "success" | "failure";
  type: string;
  message: string;
  data: T;
};

interface Adena {
  AddEstablish(name: string): Promise<AdenaResponse>;
  GetAccount(): Promise<AdenaResponse<{ address: string; chainId: string; coins: string }>>;
  SwitchNetwork(chainId: string): Promise<AdenaResponse>;
  AddNetwork(n: { chainId: string; chainName: string; rpcUrl: string }): Promise<AdenaResponse>;
  DoContract(tx: any): Promise<AdenaResponse<{ hash: string; height: string }>>;
}

declare global {
  interface Window {
    adena?: Adena;
  }
}

export function getAdena(): Adena | null {
  return typeof window !== "undefined" && window.adena ? window.adena : null;
}

export class WalletError extends Error {}

/** Connects Adena, makes sure it is on the right chain, and returns the address. */
export async function connect(): Promise<string> {
  const adena = getAdena();
  if (!adena) {
    const mobile = typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
    throw new WalletError(
      mobile
        ? "No Adena wallet in this browser. To bet, open Verdict on a computer with the Adena extension installed (adena.app). You can still browse markets here."
        : "Adena wallet not found. Install it from adena.app, then refresh this page.",
    );
  }

  const est = await adena.AddEstablish("Verdict");
  if (est.status !== "success" && est.type !== "ALREADY_CONNECTED") {
    throw new WalletError(est.message || "Connection rejected");
  }
  await ensureChain(adena);

  const acc = await adena.GetAccount();
  if (acc.status !== "success" || !acc.data?.address) {
    throw new WalletError(acc.message || "Could not read account. Unlock Adena and try again.");
  }
  return acc.data.address;
}

async function ensureChain(adena: Adena) {
  const acc = await adena.GetAccount();
  if (acc.status === "success" && acc.data?.chainId === CHAIN_ID) return;

  let sw = await adena.SwitchNetwork(CHAIN_ID);
  if (sw.status !== "success") {
    await adena.AddNetwork({ chainId: CHAIN_ID, chainName: CHAIN_NAME, rpcUrl: RPC_URL });
    sw = await adena.SwitchNetwork(CHAIN_ID);
    if (sw.status !== "success") {
      throw new WalletError(`Please switch Adena to the ${CHAIN_NAME} network (${CHAIN_ID}).`);
    }
  }
}

/** Calls a function on the Verdict realm. `sendUgnot` attaches GNOT. Returns the tx hash. */
export async function call(
  caller: string,
  func: string,
  args: string[],
  sendUgnot = 0,
): Promise<string> {
  const adena = getAdena();
  if (!adena) throw new WalletError("Adena wallet not found.");
  await ensureChain(adena);

  const res = await adena.DoContract({
    messages: [
      {
        type: "/vm.m_call",
        value: {
          caller,
          send: sendUgnot > 0 ? `${Math.round(sendUgnot)}ugnot` : "",
          pkg_path: REALM_PATH,
          func,
          args,
        },
      },
    ],
    gasFee: 1_000_000,
    gasWanted: 50_000_000,
    memo: "verdict",
  });
  if (res.status !== "success") {
    throw new WalletError(cleanError(res.message || res.type || "Transaction failed"));
  }
  return res.data?.hash || "";
}

/** Turns VM panics like `...panic: betting is closed...` into a short message. */
function cleanError(msg: string): string {
  const m = msg.match(/panic:?\s*([^\n]+)/i) || msg.match(/abort[^:]*:\s*([^\n]+)/i);
  return (m ? m[1] : msg).slice(0, 200);
}
