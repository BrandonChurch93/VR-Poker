cd /home/user/workspace/vr
git rev-parse HEAD
F='{"dx":0.031,"dy":0.071,"y0":0.9395,"y1":1.04,"x0":0.05,"x1":0.115}'
D=/tmp/k/thirteen/form
g() { grep -v "sal meshes\|cream vertices" | tail -3; }
FORM="$F" node $D/draw10.mjs $D/t rough 2>&1 | g; sleep 10
SEAT=1 node $D/draw10.mjs $D/sa rough 2>&1 | g; sleep 10
SEAT=1 FORM="$F" node $D/draw10.mjs $D/st rough 2>&1 | g; sleep 10
FORM="$F" node $D/draw10.mjs $D/t film 2>&1 | g; sleep 10
SEAT=1 node $D/draw10.mjs $D/sa film 2>&1 | g; sleep 10
SEAT=1 FORM="$F" node $D/draw10.mjs $D/st film 2>&1 | g
echo DONE $(TZ=America/Boise date '+%-I:%M:%S %p')
