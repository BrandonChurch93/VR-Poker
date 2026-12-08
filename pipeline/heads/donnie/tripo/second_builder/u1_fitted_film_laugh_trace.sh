#!/bin/bash
# traces of the mouth's box of the FITTED film laugh stills (gl): the pair, then the trial; then the dark run by parts and the outline of the two
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=/dev/shm/rr3/u1; cd $D
for k in pF u1F; do g=/dev/shm/f/p.n.film.glb; [ $k = u1F ] && g=/dev/shm/f/u1.n.film.glb
  python3 -B trace_box.py --still $R/$k.film.laugh.png --glb $g --box 700,515,885,615 --out $R/tr.$k.film.laugh.json > $R/tr.$k.log 2>&1; echo "trace $k exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/trF.done.txt
  python3 -B dark_run_over_the_teeth_lit_and_unlit.py --trace $R/tr.$k.film.laugh.json --record $R/$k.film.laugh.png.record.json --glb $g --out $R/dark_run.$k.json > $R/dark_run.$k.log 2>&1; echo "dark run $k exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/trF.done.txt
done
python3 -B upper_lip_outline_of_two_traces.py --base $R/tr.pF.film.laugh.json --trial $R/tr.u1F.film.laugh.json --out $R/outline.F.json > $R/outline.F.log 2>&1; echo "outline exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/trF.done.txt
rm -rf $D/__pycache__; echo done >> $R/trF.done.txt
