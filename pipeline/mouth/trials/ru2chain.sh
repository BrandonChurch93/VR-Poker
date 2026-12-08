#!/bin/bash
# ru2chain.sh: B3916, the rest of the sheet's draw steps, one at a time through slot.sh; stops at the first FAILED (B3671 (1): no second try).
S=/tmp/wtfit/public/assets/men; R=/tmp/salRU2/out
run() { out=$(/tmp/mi/slot.sh /tmp/mi/ru2draw.sh "$@" 2>&1); echo "$out"; case "$out" in *FAILED*|*STOPPED*) echo "CHAIN STOPPED at $*"; echo d > /tmp/mi/ru2chain.done; exit 1;; esac; [ $(df -m / | tail -1 | awk '{print $4}') -ge 1000 ] || { echo "CHAIN STOPPED: under 1,000 MB free after $*"; echo d > /tmp/mi/ru2chain.done; exit 1; }; }
run take film ru2 $R
run take rough stands $S; run take rough ru2 $R
for t in film rough; do run faces $t stands $S; run faces $t ru2 $R; done
for t in film rough; do run speech $t stands $S; run speech $t ru2 $R; done
echo d > /tmp/mi/ru2chain.done
