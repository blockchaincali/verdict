#!/usr/bin/env bash
# Rewrites the placeholder namespace "verdictns" to your deploy namespace
# (your g1... address, or a registered username) in every file and path.
#
#   ./scripts/setns.sh g1yourAddressHere
set -euo pipefail

NS="${1:?usage: setns.sh <g1address-or-username>}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

grep -rl "verdictns" "$ROOT/gno.land" "$ROOT/README.md" | while read -r f; do
  sed -i.bak "s/verdictns/${NS}/g" "$f" && rm -f "$f.bak"
done

for kind in p r; do
  if [ -d "$ROOT/gno.land/$kind/verdictns" ]; then
    mv "$ROOT/gno.land/$kind/verdictns" "$ROOT/gno.land/$kind/$NS"
  fi
done

echo "Namespace set to $NS"
echo "  package: gno.land/p/$NS/parimutuel"
echo "  realm:   gno.land/r/$NS/verdict"
