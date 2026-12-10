#!/bin/bash
# SCRATCH tipmake.sh (B5862 (3), the base's rule): do the joined tip bfa3d3fa's own tools make its own pair again by sha256, from the tip's record?
T=bfa3d3fa81434d2aed95b7bc658c187efdcc04c9; F=9deed3b5ff9b4e0439e72243670eefe3c22e4953; D=/tmp/t1d; L=$D/tipmake.log; M=$D/mkt; rm -rf $D/tip $M; mkdir -p $D/tip $M; export PYTHONDONTWRITEBYTECODE=1
echo "start memory $(free -m | awk 'NR==2{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}') $(TZ=America/Boise date '+%-I:%M:%S %p')" > $L
cd /home/user/workspace/vr-poker; timeout 120 git archive $T pipeline/mouth 2>>$L | tar -x -C $D/tip 2>>$L; echo "archive: $(ls $D/tip/pipeline/mouth 2>/dev/null | wc -l) files" >> $L
cd $D/tip || exit 1
for t in rough film; do
  GIT_NO_LAZY_FETCH=1 git -C /home/user/workspace/vr-poker show $F:public/assets/men/donnie-head.$t.glb > $M/in.$t.glb
  s=$(date +%s); timeout 280 python3 pipeline/mouth/fit_mouth.py --man donnie --tier $t --in $M/in.$t.glb --out $M/fitted.$t.glb --report $M/report.$t.json --from $F > $M/fit.$t.log 2>&1; e=$?
  timeout 60 python3 pipeline/mouth/teeth_nodes.py $M/fitted.$t.glb $M/two.$t.glb --material donnie_clay_teeth --report $M/nodes.$t.json > /dev/null 2>>$L
  echo "$t: in $(sha256sum $M/in.$t.glb | cut -c1-8); fit exit $e in $(( $(date +%s)-s )) s; made $(sha256sum $M/two.$t.glb 2>/dev/null | cut -c1-8) $(stat -c %s $M/two.$t.glb 2>/dev/null) B; the tip's file $(sha256sum /tmp/s113/tip/donnie-head.$t.glb | cut -c1-8) $(stat -c %s /tmp/s113/tip/donnie-head.$t.glb) B $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
done
echo done > $D/tipmake.done
