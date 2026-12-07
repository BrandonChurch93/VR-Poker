#!/bin/bash
# fitvin3.sh <outdir> <fit json> <tiers...> : Vince's pair of 85191cf93 (B2283 (1); /tmp/vin85: pipeline/heads/vince/tripo/built/ of that commit, film blob 94558afb, rough blob f12b7c71) fitted into outdir
o=$1; fj=$2; shift 2; cd /home/user/workspace/VR-Poker; mkdir -p $o
for t in "$@"; do
  python3 pipeline/mouth/fit_mouth.py --man vince --tier $t --in /tmp/vin85/vince-head.$t.glb --out $o/vince-head.$t.glb --report $o/vince.$t.json --from 85191cf93d310283f156554357230d20db9931a6 --fit $fj > $o/fit.$t.log 2>&1 || echo "FAILED $t"
  echo "$t sha256 $(sha256sum $o/vince-head.$t.glb | cut -c1-64) blob $(git hash-object $o/vince-head.$t.glb | cut -c1-8) $(stat -c %s $o/vince-head.$t.glb) B"
done
echo done > $o/fit.done
