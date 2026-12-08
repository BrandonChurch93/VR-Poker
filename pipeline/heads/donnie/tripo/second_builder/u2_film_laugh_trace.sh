#!/bin/bash
# traces of the mouth's box of trial u2's film laugh stills (gl): raw, then fitted; the dark run by parts; the outline against the pair's traces
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=/dev/shm/rr3/u2; cd $D
for k in u2 u2F; do g=/dev/shm/t/u2.film.glb; [ $k = u2F ] && g=/dev/shm/f/u2.n.film.glb
  python3 -B trace_box.py --still $R/$k.film.laugh.png --glb $g --box 700,515,885,615 --out $R/tr.$k.film.laugh.json > $R/tr.$k.log 2>&1; echo "trace $k exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/tr.done.txt
  python3 -B dark_run_over_the_teeth_lit_and_unlit.py --trace $R/tr.$k.film.laugh.json --record $R/$k.film.laugh.png.record.json --glb $g --out $R/dark_run.$k.json > $R/dark_run.$k.log 2>&1; echo "dark run $k exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/tr.done.txt
done
python3 -B upper_lip_outline_of_two_traces.py --base /dev/shm/rr3/lp/tr.film.laugh.json --trial $R/tr.u2.film.laugh.json --out $R/outline.raw.json > $R/outline.raw.log 2>&1; echo "outline raw exit $?" >> $R/tr.done.txt
python3 -B upper_lip_outline_of_two_traces.py --base /dev/shm/rr3/u1/tr.pF.film.laugh.json --trial $R/tr.u2F.film.laugh.json --out $R/outline.F.json > $R/outline.F.log 2>&1; echo "outline fitted exit $?" >> $R/tr.done.txt
rm -rf $D/__pycache__; echo done >> $R/tr.done.txt
