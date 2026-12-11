#!/bin/bash
# SCRATCH draw.sh <name> <test copy> <tier> <gl way: s or g> (B6025 (3)): ONE far draw as a read. The copy of my far-dots file is laid in the run tree
# alone by /tmp/lay, run once for the tier under cap.sh's wall cap (1,200 s; a stall: ONE print, then stop), and the tree is put back by onec.sh.
# Each tick's record is kept under /tmp/l31/keep_<name>. Way g runs under a display of my own (xvfb-run, number 97 and up) with LIBGL_ALWAYS_SOFTWARE=1;
# glprobe.mjs prints which GL the browser reports in the same shell before and after the draw. Disk and memory printed before and after;
# floors 3,000 MB disk (under 3,200 MB the draw is not opened: I clear my own old scratch first) and 1,500 MB memory.
N=$1; T=$2; TIER=$3; WAY=$4; D=/tmp/l31; K=$D/keep_$N; C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; L=$D/$N.log; rm -f $D/$N.done; : > $D/$N.prog
P(){ echo "$1 $(TZ=America/Boise date '+%-I:%M:%S %p') memory $(free -m | awk 'NR==2{print $7}') disk $(df -m /tmp | awk 'NR==2{print $4}')" >> $D/$N.prog; }
[ -e /tmp/lay ] && { P "STOPPED: /tmp/lay stands"; echo stop > $D/$N.done; exit 1; }
[ $(free -m | awk 'NR==2{print $7}') -ge 1500 ] && [ $(df -m /tmp | awk 'NR==2{print $4}') -ge 3200 ] || { P "STOPPED under a floor"; echo stop > $D/$N.done; exit 1; }
rm -rf $K; mkdir -p $K /tmp/lay/tests; cp $T /tmp/lay/tests/world.donnie.fardots.test.ts
P "before the far draw"
if [ "$WAY" = g ]; then export LIBGL_ALWAYS_SOFTWARE=1
  xvfb-run -a -n 97 bash -c "cd $D; timeout 60 node glprobe.mjs g 2>&1 | tail -1 > $D/$N.gl.before; ENVV='DONNIE_FARDOTS_KEEP=$K LIBGL_ALWAYS_SOFTWARE=1' bash /tmp/don/cap.sh $C $L tests/world.donnie.fardots -t '$TIER'; cd $D; timeout 60 node glprobe.mjs g 2>&1 | tail -1 > $D/$N.gl.after"
else (cd $D; timeout 60 node glprobe.mjs s 2>&1 | tail -1 > $D/$N.gl.before); ENVV="DONNIE_FARDOTS_KEEP=$K" bash /tmp/don/cap.sh $C $L tests/world.donnie.fardots -t "$TIER"; (cd $D; timeout 60 node glprobe.mjs s 2>&1 | tail -1 > $D/$N.gl.after); fi
rm -rf /tmp/lay
P "after the far draw: $(cat $L.capdone 2>/dev/null) $(ls $L.stall 2>/dev/null); kept $(ls $K | wc -l) files, $(du -sm $K | cut -f1) MB"
echo "ALL $(TZ=America/Boise date '+%-I:%M:%S %p')" > $D/$N.done
