# Verdict

![Verdict: put your GNOT where your opinion is. Prediction markets on Gno.land](docs/cover.png)

**Put your GNOT where your opinion is.**

- **Web app:** [verdictt.vercel.app](https://verdictt.vercel.app)
- **Live realm (Onyx testnet):** [gno.land/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict](https://onyx.testnets.gno.land/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict)
- **Payout package:** [gno.land/p/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/parimutuel](https://onyx.testnets.gno.land/p/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/parimutuel)
- **Demo video:** [youtu.be/vUj7GicC3Mo](https://youtu.be/vUj7GicC3Mo)

Verdict is a prediction market on Gno.land. You bet GNOT on yes/no questions. Everyone on the winning side splits the pool.

Gno.land's mainnet went live with 3.26 million genesis accounts and very few apps to use GNOT in. Verdict gives holders one that is simple and social.

### Open a market in seconds
![Opening a market: a GovDAO proposal or any yes/no question](docs/create-market.gif)

### Bet from any wallet, share the odds
![Three wallets bet on a market, and the market is shared to X](docs/bet-flow.gif)

### Resolve and claim
![The creator resolves the market and winners claim their GNOT](docs/resolve-claim.gif)

## Try it in two minutes

1. Install the [Adena wallet](https://adena.app) and switch it to the Onyx testnet (`onyx-1`).
2. Get free test GNOT from the [faucet](https://faucet.gno.land).
3. Open [verdictt.vercel.app](https://verdictt.vercel.app), pick a market, choose YES or NO and approve in Adena.

No wallet? Every market, pool and result is readable without one, on the web app or straight from the [realm in gnoweb](https://onyx.testnets.gno.land/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict).

![How Verdict works: the web app and bots talk to the realm, which reads r/gov/dao and imports the parimutuel package](docs/how-it-works.png)

## What makes it Gno-native

![GovDAO markets settle themselves from the on-chain vote](docs/govdao.png)

- **The vote is the oracle.** A realm can read another realm, so GovDAO markets settle from `r/gov/dao` itself. No oracle, no admin.
- **No website required.** The realm renders its full UI through `Render()`, so Verdict works in gnoweb on its own.

  ![The Verdict realm in gnoweb: markets, a market page with positions, and its on-chain source](docs/gnoweb.gif)
- **A package other builders can import.** `p/.../parimutuel` keeps pool accounting coin-agnostic, for brackets, office pools or other markets.
- **Tested.** 17 tests across the realm and the package, including one that proves a fake status pasted into a proposal can't settle a market.

![The contract refuses to let a market's creator bet on it](docs/market.jpg)

## Submission checklist (Gnome Tavern)

| Requirement | Where |
|---|---|
| Live deployment on the Gno.land testnet | [Realm on Onyx](https://onyx.testnets.gno.land/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict) and [package](https://onyx.testnets.gno.land/p/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/parimutuel) |
| Public code repository | This repo (Apache-2.0) |
| Genuine Gno component | One realm and one reusable package, both in `gno.land/` |
| README | This file |
| Demo video | [youtu.be/vUj7GicC3Mo](https://youtu.be/vUj7GicC3Mo) |

## Two kinds of markets

| | GovDAO markets | Community markets |
|---|---|---|
| Question | "Will GovDAO proposal #N pass?" | Any yes/no question |
| Who opens it | Anyone, for a proposal that is open for votes | Anyone |
| Betting closes | Automatically, when voting ends | At the close time the creator sets |
| Resolution | **Trustless.** `Settle()` reads the result straight from `gno.land/r/gov/dao`. No oracle, no admin. | The creator resolves it. The creator **cannot bet** on their own market. |
| Safety net | Unresolved after 60 days → anyone can void it and refund everyone | Unresolved 7 days after close → anyone can void it and refund everyone |

The GovDAO kind only works on Gno. A Gno realm can read another realm's state directly, so the proposal's own on-chain result is the oracle.

## How payouts work (pari-mutuel)

![Worked payout example: 40 GNOT pool, 1% fee, winners split 39.6 GNOT by stake](docs/payout.png)

- Stakes on YES and NO go into one pool.
- If YES wins, each YES bettor gets `stake / total YES × (pool − fee)`. The same applies to NO.
- There is a 1% fee. It is taken **only** when the market has both winners and losers.
- If nobody backed the winning side, or the market is voided, everyone gets a **full refund**.
- Winners press **Claim** on the market page.

The math lives in a separate reusable package, **`gno.land/p/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/parimutuel`**. It is coin-agnostic and only keeps the ledger. Any realm can import it for its own pools, such as tournament brackets, office pools or "will it ship by Friday" bets. It uses 128-bit intermediate math, so large pools can't overflow.

## Using it (gnoweb)

The realm renders a full UI in gnoweb, so no separate frontend is needed:

| Path | What you see |
|---|---|
| `/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict` | Open markets with odds, recently resolved markets, total volume |
| `/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict:m/<id>` | Odds bar, pool sizes, payout multipliers, one-click bet buttons (1 / 10 / 100 GNOT), positions |
| `/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict:leaderboard` | Top forecasters by realized profit |
| `/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict:u/<address>` | Your positions and anything you can claim |
| `/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict:new` | Open a market |

### Functions

| Function | Who | Notes |
|---|---|---|
| `CreateGovDAOMarket(pid)` | anyone | Proposal must be open for votes. One market per proposal. |
| `CreateMarket(question, closeInHours)` | anyone | 1h to 90 days. Max 200 chars. |
| `Bet(id, side)` + `-send <n>ugnot` | anyone | `side` = `yes` / `no`. Minimum 0.1 GNOT. |
| `Settle(id)` | anyone | GovDAO markets, once the proposal is accepted or denied. |
| `Resolve(id, outcome)` | market creator | Community markets: `yes`, `no` or `void`, after close and within 7 days. |
| `VoidExpired(id)` | anyone | Refunds everyone after the resolution deadline. |
| `Claim(id)` | bettors | Pays winnings or refund. |
| `AdminVoid(id, reason)` | admin | Community markets only (spam or ambiguous questions). The admin **cannot** touch GovDAO markets. |
| `SetFee(bps)`, `SetFeeRecipient`, `TransferAdmin` | admin | Fee is capped at 3% and applies to new markets only. |

Read-only helpers for bots and other realms: `MarketCount`, `GetOdds`, `GetOutcome`, `PendingPayout`, `MarketForProposal`.

Events: `MarketCreated`, `BetPlaced`, `MarketResolved`, `Claimed`.

## Security notes

![Why nobody can rig it: four guarantees enforced by the contract](docs/trust.png)

- **Payments.** Every state-changing call requires a direct user call (`IsUserCall`). This means `OriginSend` always describes coins that really reached the realm. It is the same rule `r/demo/defi/atomicswap` uses.
- **GovDAO status parsing.** GovDAO doesn't export proposal status, so Verdict parses the status block that `r/gov/dao` renders. Proposal descriptions are author-controlled, so Verdict trusts only the **last** `### Stats` block, and only if the voting-list link follows it. A fake block pasted into a description can't settle a market (there is a test for this). If GovDAO ever changes its page format, parsing returns `UNKNOWN`. Bets and settlement then stop, and `VoidExpired` refunds everyone after the deadline. Funds can't be locked.
- **Conflict of interest.** Community market creators can't bet on markets they resolve.

## Develop and test

Requires the Gno toolchain (Linux, macOS or WSL).

```bash
git clone https://github.com/gnolang/gno && cd gno && make install

# put the code where the toolchain can resolve imports
cp -r /path/to/verdict/gno.land/p/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh examples/gno.land/p/
cp -r /path/to/verdict/gno.land/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh examples/gno.land/r/

gno test ./examples/gno.land/p/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/parimutuel/ -v
gno test ./examples/gno.land/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict/ -v

# local chain + gnoweb with hot reload
gnodev ./examples/gno.land/p/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/parimutuel ./examples/gno.land/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict
```

## Deploy (testnet)

```bash
gnokey add verdict                    # note the g1... address
# fund it from https://faucet.gno.land
./scripts/setns.sh g1YOURADDRESS      # rewrites "g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh" to your namespace
KEY=verdict NS=g1YOURADDRESS CHAINID=onyx-1 REMOTE=https://rpc.onyx.testnets.gno.land:443 ./scripts/deploy.sh
```

Onyx runs mainnet's rules. A new package is stored **inert** until the gpao approval oracle type-checks it and enables it. Check its status at [gpas.onyx.testnets.gno.land](https://gpas.latest.testnets.gno.land). The script waits for you to confirm that the package is enabled before it deploys the realm that imports it.

For the current testnet chain ID and RPC, see the [Gno networks list](https://docs.gno.land/resources/gnoland-networks).

## Web app (Vercel)

`web/` is a Next.js frontend: connect the Adena wallet, browse markets, bet in one click, create markets, a leaderboard, and a share-to-X card for every market. It reads chain state through the realm's JSON functions (`MarketsJSON`, `MarketJSON`, `UserJSON`, `LeaderboardJSON`) using `vm/qeval_json`. Writes go straight from the user's Adena wallet to the realm. The chain stays the only source of truth.

Run locally:

```bash
cd web
cp .env.example .env.local   # set NEXT_PUBLIC_REALM_PATH to your deployed realm
npm install && npm run dev   # http://localhost:3000
```

Deploy on Vercel:
1. Import the GitHub repo in Vercel and set **Root Directory** to `web`.
2. Add these environment variables:
   - `NEXT_PUBLIC_REALM_PATH`: `gno.land/r/<your-g1-address>/verdict`
   - `NEXT_PUBLIC_CHAIN_ID`: `onyx-1`
   - `NEXT_PUBLIC_RPC_URL`: `https://rpc.onyx.testnets.gno.land:443`
   - `NEXT_PUBLIC_GNOWEB_URL`: `https://onyx.testnets.gno.land`
   - `NEXT_PUBLIC_SITE_URL`: your Vercel URL
3. Deploy.

## License

Apache-2.0
