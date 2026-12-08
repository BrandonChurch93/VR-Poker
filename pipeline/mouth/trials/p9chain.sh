#!/bin/bash
# p9chain.sh: B3951, the sheet's draw steps on p9's pose (the scratch tree /tmp/wt231 with the faces' 791aad6e8 laid over dafddb6ae: live.ts and its test),
# one at a time through slot.sh; stops at the first FAILED (B3671 (1): no second try). stands = f7bf99f0d's pair; ru3 = the trial RU3 (keys 4.91 / 10.54).
export RU2SET=p9; S=/tmp/wtfit/public/assets/men; R=/tmp/salRU3/out
run() { out=$(/tmp/mi/slot.sh /tmp/mi/ru2draw.sh "$@" 2>&1); echo "$out"; case "$out" in *FAILED*|*STOPPED*) echo "CHAIN STOPPED at $*"; echo d > /tmp/mi/p9chain.done; exit 1;; esac; [ $(df -m / | tail -1 | awk '{print $4}') -ge 1000 ] || { echo "CHAIN STOPPED: under 1,000 MB free after $*"; echo d > /tmp/mi/p9chain.done; exit 1; }; }
for t in rough film; do run take $t stands $S; run take $t ru3 $R; done
for t in rough film; do run faces $t stands $S; run faces $t ru3 $R; done
for t in rough film; do run speech $t stands $S; run speech $t ru3 $R; done
echo d > /tmp/mi/p9chain.done
