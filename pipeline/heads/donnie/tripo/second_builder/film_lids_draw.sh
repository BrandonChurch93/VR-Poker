#!/bin/bash
# lids.sh FRAME N: one draw of the film lids' stills (lid_edge_stills.mjs, SwiftShader) on the page tree, with the clock of each png
# so that it can be said where the minutes go (the lead's 5:48 AM (2)): start to the first png = server, page load and first draw.
T=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; D=/dev/shm/rr3/lid; mkdir -p $D; O=$D/lid.film.$1.$2
echo "start $(date +%s) $(TZ=America/Boise date '+%-I:%M:%S %p')" > $O.times.txt
cd $T && node lid_edge_stills.mjs --root /tmp/w/j2 --out $O --head $T/donnie-head.film.glb --tier film --fov 13.3 --seed 2 --frame $1 > $O.log 2>&1 < /dev/null; x=$?
for f in a4 noL4 noR4 a1 none1; do [ -f $O/$f.png ] && echo "$f $(stat -c %Y $O/$f.png)" >> $O.times.txt; done
echo "end $(date +%s) exit $x $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $O.times.txt; exit $x
