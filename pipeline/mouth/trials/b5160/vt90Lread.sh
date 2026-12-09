#!/bin/bash
# vt90Lread.sh: reads VT90L against b5160/BARS_i.md: the laugh (B5136's bars with the level trial in the refit's place) and the widest speech shape. Fits
# nothing, draws nothing.
cd /home/user/workspace/VR-Poker; B=pipeline/mouth/trials/b5160; P=/tmp/mouth-proof/vparts; V=$P/vt90L
python3 pipeline/mouth/trials/b5057/lowertop.py vt90L_film_seat6 $V/vince_film_seat6_laugh.png $V/vince_film_seat6_laugh.parts.png 0,0,1080,1080 vt90L_film_seat $V/vince_film_seat_laugh.png $V/vince_film_seat_laugh.parts.png 0,0,1080,1080 > $B/lowertop.vt90L.json
(cd $P && python3 /home/user/workspace/VR-Poker/pipeline/mouth/trials/b5098/endpieces.py vt90L/vince_film_seat6_laugh.parts.png vt90L/vince_film_seat_laugh.parts.png vt89/vince_film_seat6_laugh.parts.png vt89/vince_film_seat_laugh.parts.png) > $B/endpieces.vt90L.laugh.txt
(cd $P && python3 /home/user/workspace/VR-Poker/pipeline/mouth/trials/b4918/finds.py vt90L/vince_film_seat6_laugh.png) > $B/finds.vt90L.film.seat6.txt 2>&1
python3 pipeline/mouth/trials/b5136/outside.py $P/vt89 $P/vt90L > $B/outside.vt89_vt90L.txt
for l in vt89w vt90Lw; do python3 pipeline/mouth/trials/b5057/lowertop.py ${l}_film_seat6 $P/$l/vince_film_seat6_aaWidest.png $P/$l/vince_film_seat6_aaWidest.parts.png 0,0,1080,1080 ${l}_film_seat $P/$l/vince_film_seat_aaWidest.png $P/$l/vince_film_seat_aaWidest.parts.png 0,0,1080,1080 > $B/lowertop.$l.json 2> $B/lowertop.$l.err || echo "lowertop $l stopped: $(tail -1 $B/lowertop.$l.err)"; done
(cd $P && python3 /home/user/workspace/VR-Poker/pipeline/mouth/trials/b5098/endpieces.py vt89w/vince_film_seat6_aaWidest.parts.png vt90Lw/vince_film_seat6_aaWidest.parts.png vt89w/vince_film_seat_aaWidest.parts.png vt90Lw/vince_film_seat_aaWidest.parts.png) > $B/endpieces.aaWidest.txt 2>&1
python3 $B/wsread.py $P/vt89w $P/vt90Lw > $B/wsread.vt89_vt90L.txt 2>&1
for t in rough film; do echo "$t: VT90L sha256 $(sha256sum /tmp/vinB/VT90L/vince-head.$t.glb | cut -d' ' -f1) blob $(git hash-object /tmp/vinB/VT90L/vince-head.$t.glb | cut -c1-8) $(stat -c %s /tmp/vinB/VT90L/vince-head.$t.glb) B; VT89 sha256 $(sha256sum /tmp/vinB/VT89/vince-head.$t.glb | cut -d' ' -f1)"; done > $B/files.vt90L.txt
