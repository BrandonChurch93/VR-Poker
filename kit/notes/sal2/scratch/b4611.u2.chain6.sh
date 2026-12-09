#!/bin/bash
# B4421: U with no normal made again (form.normals "file"), to part the form's own shading from the made-again normals'.
cd /home/user/workspace/vr
D=/tmp/k/thirteen/u2; F=/tmp/k/thirteen/form
U='{"normals":"file","dx":0.031,"dy":0.071,"y0":0.9395,"y1":1.04,"x0":0.05,"x1":0.115,"stop":{"eyes":[[0,1.25,0.9],[0,1.2,0.9]],"h":0.436,"clear":0.002,"close":0.004,"cut":true,"edge":0.004,"rounds":3}}'
run() { FORM="$4" SEAT=$3 node $F/draw20.mjs $D/$1 $2 > $D/$1.log 2>&1; echo "$1 exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $D/chain6.log; sleep 10; }
run Uf_rough_close rough "" "$U"
run Uf_rough_seat rough 1 "$U"
run Uf_film_close film "" "$U"
run Uf_film_seat film 1 "$U"
echo ALL >> $D/chain6.log
