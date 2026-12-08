#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# pins.sh: the shop's pins tool with --check in /tmp/wt231 (B2952 (1)); writes nothing.
cd /tmp/wt231 || exit 1
S=$(date +%s); node node_modules/tsx/dist/cli.mjs tests/shop.nomoney.pins.tool.ts --check > /tmp/mi/pins.log 2>&1; rc=$?
echo "pins --check exit $rc wall $(( $(date +%s)-S )) s"; tail -6 /tmp/mi/pins.log | cut -c1-200
echo d > /tmp/mi/pins.done
