#!/bin/bash
# SCRATCH t2_make.sh (B5889): does the branch's own tool, with Donnie's fit naming teethOne, write the one-draw pair? The same two steps as pipeline/mouth/build.sh (fit, then teeth_nodes.py with the knob), into /tmp.
F=9deed3b5ff9b4e0439e72243670eefe3c22e4953; D=/tmp/t2d; M=$D/mk; L=$D/make.log; rm -rf $M $D/make.done; mkdir -p $M; export PYTHONDONTWRITEBYTECODE=1
echo "start memory $(free -m | awk 'NR==2{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}') $(TZ=America/Boise date '+%-I:%M:%S %p')" > $L
cd $D/br || exit 1
for t in rough film; do
  GIT_NO_LAZY_FETCH=1 git -C /home/user/workspace/vr-poker show $F:public/assets/men/donnie-head.$t.glb > $M/in.$t.glb
  timeout 280 python3 pipeline/mouth/fit_mouth.py --man donnie --tier $t --in $M/in.$t.glb --out $M/fitted.$t.glb --report $M/report.$t.json --from $F > $M/fit.$t.log 2>&1; e=$?
  one="$(python3 -c "import json; print(json.load(open('pipeline/mouth/fit/donnie.json')).get('teethOne') or '')")"
  timeout 60 python3 pipeline/mouth/teeth_nodes.py $M/fitted.$t.glb $M/one.$t.glb --material donnie_clay_teeth --report $M/nodes.$t.json ${one:+--one "$one"} > /dev/null 2>>$L
  timeout 60 python3 pipeline/mouth/teeth_nodes.py $M/fitted.$t.glb $M/off.$t.glb --material donnie_clay_teeth --report $M/nodes.off.$t.json > /dev/null 2>>$L
  echo "$t: fit exit $e; with the knob ($one): $(sha256sum $M/one.$t.glb | cut -c1-8) $(stat -c %s $M/one.$t.glb) B, td1's file $(sha256sum /tmp/t1d/mkt/one.$t.glb | cut -c1-8); knob off: $(sha256sum $M/off.$t.glb | cut -c1-8) $(stat -c %s $M/off.$t.glb) B, the tip's file $(sha256sum /tmp/s113/tip/donnie-head.$t.glb | cut -c1-8) $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L
done
echo done > $D/make.done
