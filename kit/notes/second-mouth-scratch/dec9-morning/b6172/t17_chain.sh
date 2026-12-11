#!/bin/bash
# SCRATCH t17_chain.sh (t16_chain.sh with the two disk numbers of B6188 (3)) <label> <film glb> (B6109 (4)): ONE film page draw on bcbbbe7c of the film file named, no make, one process at a time, with a watcher
# that reads free disk each second, keeps the lowest with its clock in <label>.lowest and, under 3,050 MB (B6188 (3); it starts only at 3,250 MB or over), writes <label>.floor and stops the draw at once.
N=$1; GF=$2; D=/tmp/l99; C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; rm -f $D/$N.done $D/$N.wstop $D/$N.floor $D/$N.lowest; : > $D/$N.prog
CK(){ TZ=America/Boise date '+%-I:%M:%S %p'; }; DF(){ df -m /tmp | awk 'NR==2{print $4}'; }
P(){ echo "$1 $(CK) memory $(free -m | awk 'NR==2{print $7}') disk $(DF)" >> $D/$N.prog; }
[ -e /tmp/lay ] && [ "$3" != "lay" ] && { P "STOPPED: /tmp/lay stands"; echo stop > $D/$N.done; exit 1; }
[ -s $GF ] || { P "STOPPED: no film file"; echo stop > $D/$N.done; exit 1; }
[ $(free -m | awk 'NR==2{print $7}') -ge 1500 ] && [ $(DF) -ge 3250 ] || { P "STOPPED under a floor"; echo stop > $D/$N.done; exit 1; }
( m=999999; n=0; while [ ! -e $D/$N.wstop ]; do d=$(DF); n=$((n+1)); [ "$d" -lt "$m" ] && { m=$d; echo "$m MB at $(CK)" > $D/$N.lowest; }; echo $n > $D/$N.reads
    if [ "$d" -lt 3050 ]; then echo "UNDER THE FLOOR: $d MB at $(CK)" > $D/$N.floor; pkill -TERM -f "node /tmp/wtJ/node_modules/.bin/vitest"; sleep 4; pkill -f "ms-playwright/chromium"; pkill -f "vite --port"; break; fi; sleep 1; done ) &
P "before the film page draw, film $(sha256sum $GF | cut -c1-8)"
ENVV="DONNIE_MOUTHPAGE_FILM=$GF" bash /tmp/don/cap.sh $C $D/page_$N.film.log tests/world.donnie.mouthpage -t "film"
P "page film: $(cat $D/page_$N.film.log.capdone 2>/dev/null) $(ls $D/page_$N.film.log.stall 2>/dev/null) $(cat $D/$N.floor 2>/dev/null)"
touch $D/$N.wstop; wait
P "the watcher: lowest free disk $(cat $D/$N.lowest), $(cat $D/$N.reads) reads"
echo "ALL $(CK)" > $D/$N.done
