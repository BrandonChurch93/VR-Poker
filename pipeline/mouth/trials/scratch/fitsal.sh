#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# fitsal.sh <outdir> [fit json] : fits both tiers of Sal's merge 24/25 pair into outdir with the reports beside
o=$1; fj=${2:-}; cd /home/user/workspace/VR-Poker; mkdir -p $o
for t in film rough; do
  python3 pipeline/mouth/fit_mouth.py --man sal --tier $t --in /tmp/sal24/sal-head.$t.glb --out $o/sal-head.$t.glb --report $o/sal.$t.json --from 4f4646b9a376c560af22628c0aa10d77237d09f3 ${fj:+--fit $fj} > $o/fit.$t.log 2>&1 || echo "FAILED $t"
  echo "$t $(sha256sum $o/sal-head.$t.glb | cut -c1-16)"
done
echo done > $o/fit.done
