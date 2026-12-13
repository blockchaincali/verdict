#!/usr/bin/env bash
# Deploys the parimutuel package, then the verdict realm.
# Run scripts/setns.sh first so the paths use your namespace.
#
#   KEY=mykey NS=g1... CHAINID=onyx-1 REMOTE=https://rpc.onyx.testnets.gno.land:443 ./scripts/deploy.sh
#   KEY=mykey NS=g1... CHAINID=gnoland-1 REMOTE=https://rpc.gno.land:443 ./scripts/deploy.sh   (mainnet)
#
# Current testnet chain id and RPC: https://docs.gno.land/resources/gnoland-networks
set -euo pipefail

: "${KEY:?set KEY to your gnokey key name}"
: "${NS:?set NS to the namespace you passed to setns.sh}"
: "${CHAINID:?set CHAINID}"
: "${REMOTE:?set REMOTE}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

deploy() {
  local dir="$1" path="$2"
  echo ">> deploying $path"
  gnokey maketx addpkg \
    -pkgdir "$dir" \
    -pkgpath "$path" \
    -gas-fee 1000000ugnot \
    -gas-wanted 100000000 \
    -max-deposit 20000000ugnot \
    -broadcast \
    -chainid "$CHAINID" \
    -remote "$REMOTE" \
    "$KEY"
}

deploy "$ROOT/gno.land/p/$NS/parimutuel" "gno.land/p/$NS/parimutuel"

# Onyx and mainnet use the "inert" submission policy: a new package stays
# inactive until the gpao approval oracle type-checks it and enables it.
# The realm imports the package, so the package must be active first.
echo
echo "Package submitted. Check that it is approved before deploying the realm:"
if [ "$CHAINID" = "gnoland-1" ]; then
  echo "  open https://gno.land/p/$NS/parimutuel  (it shows the source once it is enabled)"
else
  echo "  https://gpas.latest.testnets.gno.land  ->  gno.land/p/$NS/parimutuel"
fi
read -r -p "Press Enter once it shows as enabled... "

deploy "$ROOT/gno.land/r/$NS/verdict" "gno.land/r/$NS/verdict"
echo "Realm submitted. Check gpas again for gno.land/r/$NS/verdict."

echo "Done. Open the realm in gnoweb: /r/$NS/verdict"
