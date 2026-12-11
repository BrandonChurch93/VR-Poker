#!/bin/bash
# SCRATCH wl14_chain.sh (B6100 (5)): the trial wl14, ONE make then ONE draw (the rough page), one process at a time, with a watcher that reads free disk each
# second, keeps the lowest with its clock in wl14.lowest and, under 3,000 MB, writes wl14.floor and stops the make and the draw at once. Nothing is carried.
D=/tmp/l95; GF=/tmp/l11/wl14.rough.glb; C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; rm -f $D/wl14.done $D/wl14.wstop $D/wl14.floor $D/wl14.lowest; : > $D/wl14.prog
CK(){ TZ=America/Boise date '+%-I:%M:%S %p'; }; DF(){ df -m /tmp | awk 'NR==2{print $4}'; }
P(){ echo "$1 $(CK) memory $(free -m | awk 'NR==2{print $7}') disk $(DF)" >> $D/wl14.prog; }
[ -e /tmp/lay ] && { P "STOPPED: /tmp/lay stands"; echo stop > $D/wl14.done; exit 1; }
[ $(free -m | awk 'NR==2{print $7}') -ge 1500 ] && [ $(DF) -ge 3200 ] || { P "STOPPED under a floor"; echo stop > $D/wl14.done; exit 1; }
( m=999999; n=0; while [ ! -e $D/wl14.wstop ]; do d=$(DF); n=$((n+1)); [ "$d" -lt "$m" ] && { m=$d; echo "$m MB at $(CK)" > $D/wl14.lowest; }; echo $n > $D/wl14.reads
    if [ "$d" -lt 3000 ]; then echo "UNDER THE FLOOR: $d MB at $(CK)" > $D/wl14.floor; pkill -TERM -f "fit_mouth.py|make_piece.py|teeth_nodes.py"; pkill -TERM -f "node /tmp/wtJ/node_modules/.bin/vitest"; sleep 4; pkill -f "ms-playwright/chromium"; pkill -f "vite --port"; break; fi; sleep 1; done ) &
P "before the make"
bash /tmp/l11/l11_make.sh wl14 $D/tool rough /tmp/l8/in.rough.glb 708fd2123fe4a05a212e9d5a2f9f4d2c3c24ca4a; P "after the make: $(tail -n 1 /tmp/l11/wl14.rough.log | cut -c1-120); lowest so far $(cat $D/wl14.lowest)"
if [ -e $D/wl14.floor ] || [ ! -s $GF ]; then P "STOPPED: $(cat $D/wl14.floor 2>/dev/null) no draw"; touch $D/wl14.wstop; wait; echo stop > $D/wl14.done; exit 1; fi
[ $(free -m | awk 'NR==2{print $7}') -ge 1500 ] && [ $(DF) -ge 3200 ] || { P "STOPPED under a floor before the draw"; touch $D/wl14.wstop; wait; echo stop > $D/wl14.done; exit 1; }
P "before the rough page draw, trial $(sha256sum $GF | cut -c1-8)"
ENVV="DONNIE_MOUTHPAGE_ROUGH=$GF" bash /tmp/don/cap.sh $C $D/page_wl14.rough.log tests/world.donnie.mouthpage -t "rough"
P "page rough: $(cat $D/page_wl14.rough.log.capdone 2>/dev/null) $(ls $D/page_wl14.rough.log.stall 2>/dev/null) $(cat $D/wl14.floor 2>/dev/null)"
touch $D/wl14.wstop; wait
P "the watcher: lowest free disk $(cat $D/wl14.lowest), $(cat $D/wl14.reads) reads"
echo "ALL $(CK)" > $D/wl14.done
