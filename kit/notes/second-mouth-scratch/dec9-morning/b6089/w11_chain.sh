#!/bin/bash
# SCRATCH w11_chain.sh (B6089 (5)): the second make w11 (w13_chain.sh with the names changed and nothing else), ONE make then ONE draw (the film page), one process at a time, with a watcher that reads free disk each
# second, keeps the lowest with its clock in w11.lowest and, under 3,000 MB, writes w11.floor and stops the make and the draw at once. Nothing is carried.
D=/tmp/l90; GF=/tmp/l11/w11.film.glb; C=bcbbbe7cec31e2bd19432646fd0917d77837c39b; rm -f $D/w11.done $D/w11.wstop $D/w11.floor $D/w11.lowest; : > $D/w11.prog
CK(){ TZ=America/Boise date '+%-I:%M:%S %p'; }; DF(){ df -m /tmp | awk 'NR==2{print $4}'; }
P(){ echo "$1 $(CK) memory $(free -m | awk 'NR==2{print $7}') disk $(DF)" >> $D/w11.prog; }
[ -e /tmp/lay ] && { P "STOPPED: /tmp/lay stands"; echo stop > $D/w11.done; exit 1; }
[ $(free -m | awk 'NR==2{print $7}') -ge 1500 ] && [ $(DF) -ge 3200 ] || { P "STOPPED under a floor"; echo stop > $D/w11.done; exit 1; }
( m=999999; n=0; while [ ! -e $D/w11.wstop ]; do d=$(DF); n=$((n+1)); [ "$d" -lt "$m" ] && { m=$d; echo "$m MB at $(CK)" > $D/w11.lowest; }; echo $n > $D/w11.reads
    if [ "$d" -lt 3000 ]; then echo "UNDER THE FLOOR: $d MB at $(CK)" > $D/w11.floor; pkill -TERM -f "fit_mouth.py|make_piece.py|teeth_nodes.py"; pkill -TERM -f "node /tmp/wtJ/node_modules/.bin/vitest"; sleep 4; pkill -f "ms-playwright/chromium"; pkill -f "vite --port"; break; fi; sleep 1; done ) &
P "before the make"
bash /tmp/l11/l11_make.sh w11 $D/tool film /tmp/l38/in.film.glb 708fd2123fe4a05a212e9d5a2f9f4d2c3c24ca4a; P "after the make: $(tail -n 1 /tmp/l11/w11.film.log | cut -c1-120); lowest so far $(cat $D/w11.lowest)"
if [ -e $D/w11.floor ] || [ ! -s $GF ]; then P "STOPPED: $(cat $D/w11.floor 2>/dev/null) no draw"; touch $D/w11.wstop; wait; echo stop > $D/w11.done; exit 1; fi
[ $(free -m | awk 'NR==2{print $7}') -ge 1500 ] && [ $(DF) -ge 3200 ] || { P "STOPPED under a floor before the draw"; touch $D/w11.wstop; wait; echo stop > $D/w11.done; exit 1; }
P "before the film page draw, trial $(sha256sum $GF | cut -c1-8)"
ENVV="DONNIE_MOUTHPAGE_FILM=$GF" bash /tmp/don/cap.sh $C $D/page_w11.film.log tests/world.donnie.mouthpage -t "film"
P "page film: $(cat $D/page_w11.film.log.capdone 2>/dev/null) $(ls $D/page_w11.film.log.stall 2>/dev/null) $(cat $D/w11.floor 2>/dev/null)"
touch $D/w11.wstop; wait
P "the watcher: lowest free disk $(cat $D/w11.lowest), $(cat $D/w11.reads) reads"
echo "ALL $(CK)" > $D/w11.done
