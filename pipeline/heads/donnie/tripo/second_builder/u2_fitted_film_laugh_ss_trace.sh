#!/bin/bash
# traces of the mouth's box of the fitted pair's and fitted trial u2's film laugh stills on the second drawer (ss); the dark run by parts; the outline of the two
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=/dev/shm/rr3/u2ss; cd $D
until grep -q "stills done" $R/done.txt 2>/dev/null; do sleep 4; done
cp /dev/shm/rr3/u1ss/pF.film.laugh.ss.png /dev/shm/rr3/u1ss/pF.film.laugh.ss.png.record.json $R/
for k in pF u2F; do g=/dev/shm/f/p.n.film.glb; [ $k = u2F ] && g=/dev/shm/f/u2.n.film.glb
  python3 -B trace_box.py --still $R/$k.film.laugh.ss.png --glb $g --box 700,515,885,615 --out $R/tr.$k.film.laugh.ss.json > $R/tr.$k.log 2>&1; echo "trace $k exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/tr.done.txt
  python3 -B dark_run_over_the_teeth_lit_and_unlit.py --trace $R/tr.$k.film.laugh.ss.json --record $R/$k.film.laugh.ss.png.record.json --glb $g --out $R/dark_run.$k.json > $R/dark_run.$k.log 2>&1; echo "dark run $k exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/tr.done.txt
done
python3 -B upper_lip_outline_of_two_traces.py --base $R/tr.pF.film.laugh.ss.json --trial $R/tr.u2F.film.laugh.ss.json --out $R/outline.F.json > $R/outline.F.log 2>&1; echo "outline fitted exit $?" >> $R/tr.done.txt
rm -rf $D/__pycache__; echo done >> $R/tr.done.txt
