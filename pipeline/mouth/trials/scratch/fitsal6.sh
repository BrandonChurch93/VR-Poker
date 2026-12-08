#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# fitsal6.sh <outdir> <fit json> <tiers...> : the Sal pair of merge 31 (b09bcdfe) fitted
o=$1; fj=$2; shift 2; cd /home/user/workspace/VR-Poker; mkdir -p $o
for t in "$@"; do
  python3 pipeline/mouth/fit_mouth.py --man sal --tier $t --in /tmp/sal33/sal-head.$t.glb --out $o/sal-head.$t.glb --report $o/sal.$t.json --from b09bcdfe52a3adfe6f39c46996284419596c6aed --fit $fj > $o/fit.$t.log 2>&1 || echo "FAILED $t"
  echo "$t $(sha256sum $o/sal-head.$t.glb | cut -c1-64) $(stat -c %s $o/sal-head.$t.glb)"
done
echo done > $o/fit.done
