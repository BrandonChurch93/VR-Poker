#!/bin/bash
# After B5822 (2): the page's own state for the look held on the player's seat (no face set by the tool): a count, and scratch
# stills (gl) of the standing rough and of the copy without the 42. Scratch stills, not a proof, sent to no one.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b4; W=/dev/shm/rr3/a0; L=$G/a0own.log; : > $L
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
[ "$(df -m / | awk 'NR==2{print $4}')" -ge 2000 ] || { say "under 2,000 MB free on /: not run"; exit 1; }
[ "$(sha256sum /dev/shm/sh/a0/rough.less42.glb | cut -c1-8)" = 083f1e87 ] || { say "no copy"; exit 1; }
J=$G/a0jobs.own.txt; : > $J
echo "own.with.13|rough|/dev/shm/t/w7.rough.glb|gl|13.3||" >> $J; echo "own.less42.13|rough|/dev/shm/sh/a0/rough.less42.glb|gl|13.3||" >> $J
echo "own.with.26|rough|/dev/shm/t/w7.rough.glb|gl|26.3||" >> $J; echo "own.less42.26|rough|/dev/shm/sh/a0/rough.less42.glb|gl|26.3||" >> $J
say "j2 tree $(git -C /tmp/w/j2 rev-parse HEAD | cut -c1-9) differs $(git -C /tmp/w/j2 status --short | wc -l); to draw $(wc -l < $J)"
rm -f $W/done.txt; ROOT=/tmp/w/j2 bash $S/stills_by_jobs_2.sh $J $W 4641
cat $W/done.txt >> $L; say "stills $(ls $W/own.*.png 2>/dev/null | wc -l), j2 differs $(git -C /tmp/w/j2 status --short | wc -l)"
cd $S && python3 -B stills_px_that_differ_with_their_places.py --split 777 --pair own26=$W/own.with.26.png,$W/own.less42.26.png --says "the page's own state for the look on the seat; 26.3, gl, rough 0ede6f9a against the copy without the 42" --out $G/a0.own.px26.json >> $L 2>&1
python3 -B stills_px_that_differ_with_their_places.py --split 754 --pair own13=$W/own.with.13.png,$W/own.less42.13.png --says "the page's own state for the look on the seat; 13.3, gl, rough 0ede6f9a against the copy without the 42" --out $G/a0.own.px13.json >> $L 2>&1
python3 - >> $L 2>&1 <<'PY'
import json
r = json.load(open('/dev/shm/rr3/a0/own.with.13.png.record.json')); print('page set', r.get('eyeShapesThePageHadSetAtTheStill'), 'balls', r.get('ballsTurnAtTheStillDeg'))
PY
rm -rf $D/__pycache__ $S/__pycache__; say done
