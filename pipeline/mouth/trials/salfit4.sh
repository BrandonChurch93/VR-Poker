#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# salfit4.sh <dir> <head's commit> <recipe.json>: as salfit2.sh with a trial recipe named (fit_mouth.py --fit): Sal's pair in <dir>/in fitted into <dir>/out.
cd /home/user/workspace/VR-Poker; here=pipeline/mouth; D=$1; H=$2; R=$3; mkdir -p $D/out
for tier in film rough; do
  python3 $here/fit_mouth.py --man sal --tier $tier --fit $R --in $D/in/sal-head.$tier.glb --out $D/out/sal-head.$tier.glb --report $D/out/sal.$tier.json --from $H > $D/out/fit.$tier.log 2>&1 || echo FAILED $tier
  echo "sal $tier: blob $(git hash-object $D/out/sal-head.$tier.glb | cut -c1-8) sha256 $(sha256sum $D/out/sal-head.$tier.glb | cut -c1-64) $(stat -c %s $D/out/sal-head.$tier.glb) B"
done
