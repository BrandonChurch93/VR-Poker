#!/bin/bash
# SCRATCH far_read.sh (B5995 (4a)): ONE far draw of the base's rough alone, as a read, no file of the tree changed for good: my own far test
# (tests/world.donnie.fardots.test.ts of bcbbbe7c) with two added lines (fardots.keep.test.ts beside this file) is laid in the run tree alone
# by /tmp/lay, run once for the rough tier under cap.sh's wall cap, and the tree is put back by onec.sh. The added lines keep each tick's
# record (the eye, the aim, the angle, every posed point in the room, the mesh's place in the room, the shapes' weights) under /tmp/l17/far_keep.
# Disk and memory printed before and after; floors 3,000 MB disk and 1,500 MB memory; one render process; a stall: ONE print by cap.sh, then stop.
D=/tmp/l17; K=$D/far_keep; C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; L=$D/far_read.rough.log; rm -f $D/far_read.done; : > $D/far_read.prog
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p') memory $(free -m | awk 'NR==2{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}')" >> $D/far_read.prog; }
[ -e /tmp/lay ] && { P "STOPPED: /tmp/lay stands"; echo stop > $D/far_read.done; exit 1; }
[ $(free -m | awk 'NR==2{print $7}') -ge 1500 ] && [ $(df -m /tmp | awk 'NR==2{print $4}') -ge 3000 ] || { P "STOPPED under a floor"; echo stop > $D/far_read.done; exit 1; }
rm -rf $K; mkdir -p $K /tmp/lay/tests; cp $D/b5995/fardots.keep.test.ts /tmp/lay/tests/world.donnie.fardots.test.ts
P "before the far draw"
ENVV="DONNIE_FARDOTS_KEEP=$K" bash /tmp/don/cap.sh $C $L tests/world.donnie.fardots -t "rough"
rm -rf /tmp/lay
P "after the far draw: $(cat $L.capdone 2>/dev/null) $(ls $L.stall 2>/dev/null); kept $(ls $K | wc -l) files, $(du -sm $K | cut -f1) MB"
echo "ALL $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/far_read.done
