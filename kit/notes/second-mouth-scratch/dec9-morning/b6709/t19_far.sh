#!/bin/bash
# SCRATCH t19_far.sh <name> <film glb> (B6709 (3)): ONE far-dots draw on film, on bcbbbe7c, of the film file named, no make, one process at a time.
# It is /tmp/l31/draw.sh's way "s" (the draw of Dec 10 that gave the base's records) with three things added: the film file is handed by
# DONNIE_FARDOTS_FILM; t17_chain.sh's watcher reads free disk each second, keeps the lowest with its clock in <name>.lowest and, under 3,050 MB,
# writes <name>.floor and stops the draw at once; nothing starts under 1,640 MB of memory, 1,640 MB on / or 3,250 MB on /tmp. The GL probe of
# draw.sh is left out. The keep copy of my far-dots file (/tmp/l17/b5995/fardots.keep.test.ts, 8eae833e: my test with one line added that keeps
# each tick's record where DONNIE_FARDOTS_KEEP names a folder) is laid in the run tree alone by /tmp/lay and taken off after; onec.sh puts the tree back.
# The records are kept under /tmp/l99/keep_<name>. The log: /tmp/l99/far_<name>.film.log.
N=$1; GF=$2; D=/tmp/l99; K=$D/keep_$N; T=/tmp/l17/b5995/fardots.keep.test.ts; C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; L=$D/far_$N.film.log
rm -f $D/$N.done $D/$N.wstop $D/$N.floor $D/$N.lowest; : > $D/$N.prog
CK(){ TZ=America/Boise date '+%-I:%M:%S %p'; }; DF(){ df -m /tmp | awk 'NR==2{print $4}'; }; RT(){ df -m / | awk 'NR==2{print $4}'; }; MM(){ free -m | awk 'NR==2{print $7}'; }
P(){ echo "$1 $(CK) memory $(MM) disk $(DF) root $(RT)" >> $D/$N.prog; }
[ -e /tmp/lay ] && { P "STOPPED: /tmp/lay stands"; echo stop > $D/$N.done; exit 1; }
[ -s "$GF" ] && [ -s $T ] || { P "STOPPED: no film file or no keep copy"; echo stop > $D/$N.done; exit 1; }
[ $(MM) -ge 1640 ] && [ $(RT) -ge 1640 ] && [ $(DF) -ge 3250 ] || { P "STOPPED under a floor"; echo stop > $D/$N.done; exit 1; }
rm -rf $K; mkdir -p $K /tmp/lay/tests; cp $T /tmp/lay/tests/world.donnie.fardots.test.ts
( m=999999; n=0; while [ ! -e $D/$N.wstop ]; do d=$(DF); n=$((n+1)); [ "$d" -lt "$m" ] && { m=$d; echo "$m MB at $(CK)" > $D/$N.lowest; }; echo $n > $D/$N.reads
    if [ "$d" -lt 3050 ]; then echo "UNDER THE FLOOR: $d MB at $(CK)" > $D/$N.floor; pkill -TERM -f "node /tmp/wtJ/node_modules/.bin/vitest"; sleep 4; pkill -f "ms-playwright/chromium"; pkill -f "vite --port"; break; fi; sleep 1; done ) &
P "before the far draw, film $(sha256sum $GF | cut -c1-8)"
ENVV="DONNIE_FARDOTS_KEEP=$K DONNIE_FARDOTS_FILM=$GF" bash /tmp/don/cap.sh $C $L tests/world.donnie.fardots -t "film"
rm -rf /tmp/lay
P "after the far draw: $(cat $L.capdone 2>/dev/null) $(ls $L.stall 2>/dev/null) $(cat $D/$N.floor 2>/dev/null); kept $(ls $K | wc -l) files, $(du -sm $K | cut -f1) MB"
touch $D/$N.wstop; wait
P "the watcher: lowest free disk $(cat $D/$N.lowest), $(cat $D/$N.reads) reads"
echo "ALL $(CK)" > $D/$N.done
