#!/bin/bash
# fitsalN.sh <outdir> [fit json] : Sal's pair of e8ca5442 fitted into outdir, both tiers
o=$1; fj=${2:-}; cd /home/user/workspace/VR-Poker; mkdir -p $o
for t in rough film; do
  python3 pipeline/mouth/fit_mouth.py --man sal --tier $t --in ${SALIN:-/tmp/sal26}/sal-head.$t.glb --out $o/sal-head.$t.glb --report $o/sal.$t.json --from ${SALFROM:-e8ca54427134d08acafa18dc8fdceb858c0d6985} ${fj:+--fit $fj} > $o/fit.$t.log 2>&1 || echo "FAILED $t"
  echo "$t $(sha256sum $o/sal-head.$t.glb | cut -c1-64) $(stat -c %s $o/sal-head.$t.glb)"
done
echo done > $o/fit.done
