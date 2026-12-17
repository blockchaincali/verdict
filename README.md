# Verdict

[![CI](https://github.com/blockchaincali/verdict/actions/workflows/ci.yml/badge.svg)](https://github.com/blockchaincali/verdict/actions/workflows/ci.yml) [![Live on Gno.land mainnet](https://img.shields.io/badge/Gno.land-mainnet-4fd1a1)](https://gno.land/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict) [![Tests](https://img.shields.io/badge/tests-21%20passing-4fd1a1)](#)

![Verdict: put your GNOT where your opinion is. Prediction markets on Gno.land](docs/cover.gif)

**Put your GNOT where your opinion is.**

- **Web app:** [verdictt.vercel.app](https://verdictt.vercel.app)
- **Live realm on Gno.land mainnet:** [gno.land/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict](https://gno.land/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict)
- **Payout package on mainnet:** [gno.land/p/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/parimutuel](https://gno.land/p/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/parimutuel)
- **Testnet (Onyx):** [realm](https://onyx.testnets.gno.land/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict) · [package](https://onyx.testnets.gno.land/p/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/parimutuel)
- **Demo video:** [youtu.be/1FZ1VKi0-rE](https://youtu.be/1FZ1VKi0-rE)

Verdict is a prediction market on Gno.land. You bet GNOT on yes/no questions. Everyone on the winning side splits the pool.

Gno.land's mainnet went live with 3.26 million genesis accounts and very few apps to use GNOT in. Verdict gives holders one that is simple and social.

### Open a market in seconds
![Opening a market: a GovDAO proposal or any yes/no question](docs/create-market.gif)

### Bet from any wallet, share the odds
![Three wallets bet on a market, and the market is shared to X](docs/bet-flow.gif)

### Resolve and claim
![The creator resolves the market and winners claim their GNOT](docs/resolve-claim.gif)

## Try it in two minutes

1. Install the [Adena wallet](https://adena.app) on Gno.land mainnet (`gnoland-1`) and hold a little GNOT. Bets start at 0.1 GNOT.
2. Get free test GNOT from the [faucet](https://faucet.gno.land).
3. Open [verdictt.vercel.app](https://verdictt.vercel.app), pick a market, choose YES or NO and approve in Adena.

No wallet? Every market, pool and result is readable without one, on the web app or straight from the [realm in gnoweb](https://gno.land/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict).

![How Verdict works: the web app and bots talk to the realm, which reads r/gov/dao and imports the parimutuel package](docs/how-it-works.gif)

## What makes it Gno-native

![GovDAO markets settle themselves from the on-chain vote](docs/govdao.png)

- **The vote is the oracle.** A realm can read another realm, so GovDAO markets settle from `r/gov/dao` itself. No oracle, no admin.
- **No website required.** The realm renders its full UI through `Render()`, so Verdict works in gnoweb on its own.

  ![The Verdict realm in gnoweb: markets, a market page with positions, and its on-chain source](docs/gnoweb.gif)
- **A package other builders can import.** `p/.../parimutuel` keeps pool accounting coin-agnostic, for brackets, office pools or other markets.
- **Live GovDAO vote on every market.** Each GovDAO market page in the web app shows the proposal's current YES, NO and abstain shares, read live from `r/gov/dao`, so bettors can watch the vote move before it's decided.
- **Tested on every push.** 21 tests across the realm and the package, including one that proves a fake status pasted into a proposal can't settle a market. GitHub Actions runs them, plus a typecheck and build of the web app, on every commit.

![The contract refuses to let a market's creator bet on it](docs/market.jpg)

## Submission checklist (Gnome Tavern)

| Requirement | Where |
|---|---|
| Live deployment on Gno.land mainnet | [Realm](https://gno.land/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict) and [package](https://gno.land/p/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/parimutuel) on `gnoland-1` |
| Live deployment on the Gno.land testnet | [Realm on Onyx](https://onyx.testnets.gno.land/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict) and [package](https://onyx.testnets.gno.land/p/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/parimutuel) |
| Public code repository | This repo (Apache-2.0) |
| Genuine Gno component | One realm and one reusable package, both in `gno.land/` |
| README | This file |
| Demo video | [youtu.be/1FZ1VKi0-rE](https://youtu.be/1FZ1VKi0-rE) |

## Two kinds of markets

| | GovDAO markets | Community markets |
|---|---|---|
| Question | "Will GovDAO proposal #N pass?" | Any yes/no question |
| Who opens it | Anyone, for a proposal that is open for votes | Anyone |
| Betting closes | Automatically, when voting ends | At the close time the creator sets |
| Opening cost | Free | A **creator bond** (2 GNOT), returned once the market is final |
| Resolution | **Trustless.** `Settle()` reads the result straight from `gno.land/r/gov/dao`. No oracle, no admin. | **Optimistic, with a challenge window.** The creator proposes the result; it becomes final only after **48 hours** with no dispute. Anyone can dispute by matching the bond; the admin rules, and whoever was wrong loses their bond to the other side. The creator **cannot bet** on their own market. |
| Creator reward | Half of the market fee | Half of the market fee |
| Safety net | Unresolved after 60 days → anyone can void it and refund everyone | No proposal 7 days after close → anyone can void it and refund everyone (bond to treasury). A dispute with no ruling in 14 days → anyone can void it, and both bonds are returned |

The GovDAO kind only works on Gno. A Gno realm can read another realm's state directly, so the proposal's own on-chain result is the oracle.

## How payouts work (pari-mutuel)

![Worked payout example: 40 GNOT pool, 1% fee, winners split 39.6 GNOT by stake](docs/payout.png)

- Stakes on YES and NO go into one pool.
- If YES wins, each YES bettor gets `stake / total YES × (pool − fee)`. The same applies to NO.
- There is a 1% fee. It is taken **only** when the market has both winners and losers. **Half goes to the market's creator**, so asking good questions pays.
- If nobody backed the winning side, or the market is voided, everyone gets a **full refund**.
- Winners press **Claim** on the market page.

The math lives in a separate reusable package, **`gno.land/p/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/parimutuel`**. It is coin-agnostic and only keeps the ledger. Any realm can import it for its own pools, such as tournament brackets, office pools or "will it ship by Friday" bets. It uses 128-bit intermediate math, so large pools can't overflow.

## Using it (gnoweb)

The realm renders a full UI in gnoweb, so no separate frontend is needed:

| Path | What you see |
|---|---|
| `/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict` | Open markets with odds, recently resolved markets, total volume |
| `/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict:m/<id>` | Odds bar, pool sizes, payout multipliers, one-click bet buttons (1 / 10 / 100 GNOT), positions |
| `/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict:leaderboard` | Top forecasters by realized profit, and top market creators by fees earned |
| `/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict:u/<address>` | Your positions and anything you can claim |
| `/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict:new` | Open a market |

### Functions

| Function | Who | Notes |
|---|---|---|
| `CreateGovDAOMarket(pid)` | anyone | Proposal must be open for votes. One market per proposal. |
| `CreateMarket(question, closeInHours)` + `-send` bond | anyone | 1h to 90 days. Max 200 chars. Attach the creator bond (2 GNOT). |
| `Bet(id, side)` + `-send <n>ugnot` | anyone | `side` = `yes` / `no`. Minimum 0.1 GNOT, maximum 100 GNOT per bet during launch. |
| `Settle(id)` | anyone | GovDAO markets, once the proposal is accepted or denied. |
| `Resolve(id, outcome)` | market creator | Community markets: **proposes** `yes`, `no` or `void`, after close and within 7 days. Starts the 48h challenge window. |
| `Dispute(id)` + `-send` bond | anyone but the creator | During the challenge window. Attach the same bond as the creator. |
| `Finalize(id)` | anyone | After an undisputed challenge window. Makes the result final and returns the creator's bond. |
| `Rule(id, outcome)` | admin | Disputed markets only. Both bonds go to whoever was right. |
| `VoidExpired(id)` | anyone | Refunds everyone after a missed deadline (no proposal, no ruling, or a GovDAO market that never settled). |
| `Claim(id)` | bettors | Pays winnings or refund. |
| `AdminVoid(id, reason)` | admin | Undisputed community markets only (spam or ambiguous questions). The admin **cannot** touch GovDAO markets. |
| `SetPaused(id, bool)` | admin | Freezes betting on one market. Resolution and claims keep working. |
| `SetFee(bps)`, `SetFeeRecipient`, `SetCreatorBond`, `SetMaxBet`, `TransferAdmin` | admin | Fee is capped at 3% and applies to new markets only. |

Read-only helpers for bots and other realms: `MarketCount`, `MarketStatus`, `GetOdds`, `GetOutcome`, `PendingPayout`, `MarketForProposal`, `CreatorBond`, `MaxBet`, `DisplayName`, plus `MarketsJSON`, `MarketJSON`, `UserJSON`, `LeaderboardJSON`, `CreatorsJSON` and `ConfigJSON`.

Addresses are shown as **@usernames** wherever the owner registered one in `gno.land/r/sys/users`.

Events: `MarketCreated`, `BetPlaced`, `OutcomeProposed`, `OutcomeDisputed`, `DisputeRuled`, `MarketResolved`, `BondPaid`, `MarketPaused`, `Claimed`.

## Security notes

![Why nobody can rig it: four guarantees enforced by the contract](docs/trust.png)

- **Payments.** Every state-changing call requires a direct user call (`IsUserCall`). This means `OriginSend` always describes coins that really reached the realm. It is the same rule `r/demo/defi/atomicswap` uses.
- **GovDAO status parsing.** GovDAO doesn't export proposal status, so Verdict parses the status block that `r/gov/dao` renders. Proposal descriptions are author-controlled, so Verdict trusts only the **last** `### Stats` block, and only if the voting-list link follows it. A fake block pasted into a description can't settle a market (there is a test for this). If GovDAO ever changes its page format, parsing returns `UNKNOWN`. Bets and settlement then stop, and `VoidExpired` refunds everyone after the deadline. Funds can't be locked.
- **Conflict of interest.** Community market creators can't bet on markets they resolve, and can't dispute their own proposal.
- **No instant results.** A creator's answer only becomes final after a 48-hour public challenge window, backed by bonds on both sides. A wrong answer costs the creator their bond.
- **No locked funds.** Every path ends in a payout or a refund: no proposal, no ruling or no GovDAO result all lead to `VoidExpired` after a deadline.

## Develop and test

Requires the Gno toolchain (Linux, macOS or WSL).

```bash
git clone https://github.com/gnolang/gno && cd gno && make install

# run each package's tests from its own folder (this is what CI runs)
cd /path/to/verdict/gno.land/p/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/parimutuel && gno test . -v
cd /path/to/verdict/gno.land/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict && gno test . -v

# local chain + gnoweb with hot reload
gnodev ./examples/gno.land/p/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/parimutuel ./examples/gno.land/r/g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh/verdict
```

## Deploy

```bash
gnokey add verdict                    # note the g1... address
# fund it from https://faucet.gno.land
./scripts/setns.sh g1YOURADDRESS      # rewrites "g1ur6vq9feg6ehnvgysf2chm49a6z3yguzf80rjh" to your namespace
KEY=verdict NS=g1YOURADDRESS CHAINID=onyx-1 REMOTE=https://rpc.onyx.testnets.gno.land:443 ./scripts/deploy.sh

# mainnet
KEY=verdict NS=g1YOURADDRESS CHAINID=gnoland-1 REMOTE=https://rpc.gno.land:443 ./scripts/deploy.sh
```

Mainnet package paths are permanent.

Onyx and mainnet store a new package **inert** until the package approver checks it and enables it. Until then its gnoweb page says "Not Yet Enabled". The script waits for you to confirm that the package is enabled before it deploys the realm that imports it.

For the current testnet chain ID and RPC, see the [Gno networks list](https://docs.gno.land/resources/gnoland-networks).

## Web app (Vercel)

`web/` is a Next.js frontend: connect the Adena wallet, browse markets, bet in one click, create markets, propose, dispute and finalize results, a leaderboard with top creators, and a share-to-X card for every market. It reads chain state through the realm's JSON functions (`MarketsJSON`, `MarketJSON`, `UserJSON`, `LeaderboardJSON`, `CreatorsJSON`, `ConfigJSON`) using `vm/qeval_json`. Writes go straight from the user's Adena wallet to the realm. The chain stays the only source of truth.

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
   - `NEXT_PUBLIC_CHAIN_ID`: `gnoland-1` (or `onyx-1` for testnet)
   - `NEXT_PUBLIC_RPC_URL`: `https://rpc.gno.land:443` (or `https://rpc.onyx.testnets.gno.land:443`)
   - `NEXT_PUBLIC_GNOWEB_URL`: `https://gno.land` (or `https://onyx.testnets.gno.land`)
   - `NEXT_PUBLIC_SITE_URL`: your Vercel URL
3. Deploy.

## Credits

Verdict's own code is Apache-2.0. It builds on:

- **Gno packages, deployed on-chain:** `gno.land/p/nt/avl/v0`, `gno.land/p/nt/ufmt/v0`, `gno.land/p/moul/md/v0`, `gno.land/p/moul/txlink/v0`, plus `gno.land/r/gov/dao` (read for GovDAO results) and `gno.land/r/sys/users` (usernames). These are part of [gnolang/gno](https://github.com/gnolang/gno) and are used under its license.
- **Web app:** [Next.js](https://nextjs.org) and [React](https://react.dev) (MIT).
- **Wallet:** [Adena](https://adena.app), through its injected browser API.
- **Fonts:** [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque) and [Instrument Sans](https://fonts.google.com/specimen/Instrument+Sans), via Fontsource (SIL Open Font License 1.1).

## License

Apache-2.0
