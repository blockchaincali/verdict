#!/usr/bin/env bash
# Deploys the parimutuel package, then the verdict realm.
# Run scripts/setns.sh first so the paths use your namespace.
#
#   KEY=mykey NS=g1... CHAINID=<chain-id> REMOTE=https://rpc.<testnet>.gno.land:443 ./scripts/deploy.sh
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
    -gas-wanted 50000000 \
    -broadcast \
    -chainid "$CHAINID" \
    -remote "$REMOTE" \
    "$KEY"
}

deploy "$ROOT/gno.land/p/$NS/parimutuel" "gno.land/p/$NS/parimutuel"
deploy "$ROOT/gno.land/r/$NS/verdict" "gno.land/r/$NS/verdict"

echo "Done. Open the realm in gnoweb: /r/$NS/verdict"
