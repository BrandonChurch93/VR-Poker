#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# salfit2.sh <dir> <head's commit>: Sal's head pair of that commit (already written to <dir>/in) with the mouth's inside fitted as fit/sal.json says (L4, fitB), by
# build.sh's own two lines with the trials' tool, into <dir>/out, with the fit's reports beside.
cd /home/user/workspace/VR-Poker; here=pipeline/mouth; D=$1; H=$2
for tier in film rough; do
  python3 $here/fit_mouth.py --man sal --tier $tier --in $D/in/sal-head.$tier.glb --out $D/out/sal-head.$tier.glb --report $D/out/sal.$tier.json --from $H > $D/out/fit.$tier.log 2>&1 || echo FAILED $tier
  echo "sal $tier: blob $(git hash-object $D/out/sal-head.$tier.glb | cut -c1-8) sha256 $(sha256sum $D/out/sal-head.$tier.glb | cut -c1-64) $(stat -c %s $D/out/sal-head.$tier.glb) B"
done
