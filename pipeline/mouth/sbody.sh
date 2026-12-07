#!/bin/bash
# sbody.sh <man> <Man> <tier> <fit dir> <stills dir> <faces...>: the body painted one unlit green (body_probe.py), the head with the piece painted magenta
# and the face baked in (the painted.<tier>.<face>.glb of spaint.sh, made here if not there), drawn from the seat (26.3 degrees) and the front; count_body.py --apart.
cd /tmp/wt26; W=/home/user/workspace/vr-poker; man=$1; Man=$2; t=$3; D=$4; O=$5; shift 5; B=$D/probe; mkdir -p $O $B
python3 $W/pipeline/mouth/body_probe.py --body /tmp/wt26/public/assets/men/$man-body.$t.glb --out $B/$man-body.$t.green.glb > $B/body.$t.note 2>&1
[ -f $B/painted.$t.glb ] || python3 $W/pipeline/mouth/paint_parts.py --glb $D/$man-head.$t.glb --out $B/painted.$t.glb --parts 1,2,3,4,5 --colour 1,0,1 > $B/painted.$t.note 2>&1
for f in "$@"; do
[ -f $B/painted.$t.$f.glb ] || python3 $W/pipeline/mouth/bake.py --man $man --glb $B/painted.$t.glb --face $f --out $B/painted.$t.$f.glb > $B/painted.$t.$f.note 2>&1
node pipeline/mouth/proof.mjs --man $Man --tiers $t --views ${VIEWS:-seat,front} --serve $B/painted.$t.$f.glb --body $B/$man-body.$t.green.glb --as ${f}body --out $O > $O/logb.$t.$f.txt 2>&1 || echo "FAILED body $f"
[ -f $B/plain.$t.$f.glb ] || python3 $W/pipeline/mouth/bake.py --man $man --glb $D/$man-head.$t.glb --face $f --out $B/plain.$t.$f.glb > $B/plain.$t.$f.note 2>&1
node pipeline/mouth/proof.mjs --man $Man --tiers $t --views ${VIEWS:-seat,front} --serve $B/plain.$t.$f.glb --body $B/$man-body.$t.green.glb --as ${f}bodyplain --out $O > $O/logbp.$t.$f.txt 2>&1 || echo "FAILED bodyplain $f"
done
for f in "$@"; do for v in $(echo ${VIEWS:-seat,front} | tr , ' '); do for k in body bodyplain; do echo "$f $v $k $(python3 $W/pipeline/mouth/count_body.py $O/${man}_${t}_${v}_${f}$k.png --apart)"; done; done; done
