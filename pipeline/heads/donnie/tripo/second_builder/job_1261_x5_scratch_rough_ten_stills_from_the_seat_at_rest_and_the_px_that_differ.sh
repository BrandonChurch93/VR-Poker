#!/bin/bash
# job 1261 (second builder), row (c) on the x5 scratch rough (B6233 (1)): TEN STILLS, ONE CAMERA (the seat's: place 0,1.25,0.898;
# aim 0.827,1.26,0; 1600 by 900; 26.3 and 13.3; tier rough; my tree's page /tmp/w/j2), AT REST, on both drawers (gl, ss):
# the standing rough 0ede6f9a and the scratch rough of rule x5 a8b7eb27, each laid in over the page's own by the stills tool
# (the UNFITTED files, as every still of a trial rough before; the neck step and the join's fit are not in these stills);
# and the standing rough drawn AGAIN at 13.3 on each drawer (what two drawings of one file differ by).
# Then the px that differ between two stills of one drawer and angle, counted, with the box that holds them.
# A read on a scratch file: it calls nothing MET, places nothing, writes no head file, draws on no still. No px-over-8 bar is
# worded for the hairline: the numbers are printed against no bar. Stills go to /dev/shm/rr3/x5s (outside the tree); they go
# to no one. One browser at a time.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b61; W=/dev/shm/rr3/x5s; mkdir -p $G $W; L=$G/job_1261.log
free=$(df -m / | awk 'NR>1{print $4}'); echo "job 1261 start $(TZ=America/Boise date '+%-I:%M:%S %p') free on / $free MB; main $(git -C $S rev-parse HEAD | cut -c1-9), $(git -C $S status --short | wc -l) files differing" > $L
[ "$free" -ge 2000 ] || { echo "not run: under the floor" >> $L; exit 3; }
[ "$(sha256sum /dev/shm/t/x5.rough.glb | cut -c1-8)" = a8b7eb27 ] && [ "$(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8)" = 0ede6f9a ] || { echo "not run: a head file is not the one named" >> $L; exit 4; }
# B4934: my own old scratch stills cleared before a new draw (job 1230's, whose px records are in rhf6/stills2/ of this branch)
rm -f /dev/shm/rr3/ws7/*.png; rm -f $W/*.png $W/*.log $W/*.json $W/done.txt
echo "j2 $(git -C /tmp/w/j2 rev-parse HEAD | cut -c1-9) differs $(git -C /tmp/w/j2 status --short | wc -l)" >> $L
J=$G/stills_jobs.txt; : > $J
for A in 26.3 13.3; do for D in gl ss; do
  echo "hair.standing.rest.$D.$A|rough|/dev/shm/t/w7.rough.glb|$D|$A||" >> $J; echo "hair.x5.rest.$D.$A|rough|/dev/shm/t/x5.rough.glb|$D|$A||" >> $J
done; done
for D in gl ss; do echo "hair.again.rest.$D.13.3|rough|/dev/shm/t/w7.rough.glb|$D|13.3||" >> $J; done
ROOT=/tmp/w/j2 TOOL=$S/ring_still_root_named_at_every_hook.mjs bash $S/stills_by_jobs_2.sh $J $W 4643
cat $W/done.txt >> $L; echo "stills $(ls $W/*.png 2>/dev/null | wc -l); j2 differs $(git -C /tmp/w/j2 status --short | wc -l)" >> $L
cd $S
for D in gl ss; do
  echo "== AGAIN $D 13.3: the standing rough drawn twice (free $(df -m / | awk 'NR>1{print $4}') MB)" >> $L
  python3 -B two_stills_cropped_alike_at_1x.py --a $W/hair.standing.rest.$D.13.3.png --b $W/hair.again.rest.$D.13.3.png --split-at 800 --says "the standing rough 0ede6f9a drawn twice from the seat at 13.3, at rest, drawer $D: the px that differ; no cut" --record $G/x5_stills_px_that_differ_again.$D.13.3.json >> $L 2>&1
  for A in 26.3 13.3; do
    echo "== x5 $D $A (free $(df -m / | awk 'NR>1{print $4}') MB)" >> $L
    python3 -B two_stills_cropped_alike_at_1x.py --a $W/hair.standing.rest.$D.$A.png --b $W/hair.x5.rest.$D.$A.png --split-at 800 --says "the standing rough 0ede6f9a and the scratch rough of rule x5 a8b7eb27 from the seat at $A, at rest, drawer $D: the px that differ; no cut; a read on a scratch file" --record $G/x5_stills_px_that_differ_rest.$D.$A.json >> $L 2>&1
  done
done
for f in $W/*.png; do echo "$(sha256sum $f | cut -c1-16) $(basename $f) head $(python3 -B -c "import json,sys; r=json.load(open(sys.argv[1])); print(str(r.get('head',r.get('headSha256','')))[:120])" $f.record.json 2>/dev/null)" >> $L; done
echo "end $(TZ=America/Boise date '+%-I:%M:%S %p') free on / $(df -m / | awk 'NR>1{print $4}') MB" >> $L; rm -rf __pycache__
