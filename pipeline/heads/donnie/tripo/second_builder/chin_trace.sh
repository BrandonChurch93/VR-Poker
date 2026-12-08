#!/bin/bash
# the chin's trace: every px of the chin's lower part of the film laugh's stills (gl, ss), by trace_box.py
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; R=/dev/shm/rr3/ch; cd $D
for d in "" ".ss"; do
  python3 -B trace_box.py --still /dev/shm/rr3/s/film.laugh$d.png --glb $D/donnie-head.film.glb --box 727,620,876,726 --out $R/tr.film.laugh$d.chin.json > $R/tr.film.laugh$d.chin.log 2>&1
  echo "trace film.laugh$d exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $R/done.txt
done
rm -rf $D/__pycache__
