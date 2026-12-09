#!/bin/bash
# B4395 (3): how far the men stand off between the form's fitting and the still (draw21, no PRE), then U and V fitted in the still's own pose (draw22, PRE=1).
cd /home/user/workspace/vr
D=/tmp/k/thirteen/teeth; F=/tmp/k/thirteen/form
U='{"dx":0.031,"dy":0.071,"y0":0.9395,"y1":1.04,"x0":0.05,"x1":0.115,"stop":{"eyes":[[0,1.25,0.9],[0,1.2,0.9]],"h":0.436,"clear":0.002,"close":0.004,"cut":true,"edge":0.004,"rounds":3}}'
V='{"normals":"file","dx":0.031,"dy":0.071,"y0":0.9395,"y1":1.04,"x0":0.05,"x1":0.115,"stop":{"eyes":[[0,1.25,0.9],[0,1.2,0.9]],"h":0.436,"clear":0.002,"close":0.004,"cut":true,"edge":0.004,"rounds":3}}'
run() { PRE=$6 PARTS="$5" FORM="$4" SEAT=$3 timeout 400 node $F/$7 $D/$1 $2 > $D/$1.log 2>&1; echo "$1 exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $D/chain7.log; sleep 10; }
T='[[600,400,601,401]]'; B='[[250,500,460,545]]'
run old_rough_close rough "" "$U" "$B" "" draw21.mjs
run old_film_seat film 1 "$U" "$T" "" draw21.mjs
run old_rough_seat rough 1 "$U" "$T" "" draw21.mjs
run Up_film_close film "" "$U" "$B" 1 draw22.mjs
run Up_rough_close rough "" "$U" "$B" 1 draw22.mjs
run Up_film_seat film 1 "$U" "$T" 1 draw22.mjs
run Up_rough_seat rough 1 "$U" "$T" 1 draw22.mjs
run Vp_film_close film "" "$V" "$B" 1 draw22.mjs
run Vp_rough_close rough "" "$V" "$B" 1 draw22.mjs
run Vp_film_seat film 1 "$V" "$T" 1 draw22.mjs
run Vp_rough_seat rough 1 "$V" "$T" 1 draw22.mjs
echo ALL >> $D/chain7.log
