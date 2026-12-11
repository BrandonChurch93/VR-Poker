#!/bin/bash
# job 1267 (second builder; B6233 (1), after row (c)): THIS READ RAN WITH ITS NECK STEP AND THE JOIN'S FIT LEFT OUT (the
# stills of job 1261 are of the UNFITTED roughs); it is laid beside no read that ran with them.
# WHAT the near-black px of job 1261's eight stills are, as far as the head files say it: the standing rough 0ede6f9a and
# the x5 SCRATCH rough a8b7eb27 (in no commit, named and offered to no one), at rest from the seat, 26.3 and 13.3, gl and ss.
# It draws nothing; no browser; it writes no head file. A read on a scratch file: it calls nothing MET and places nothing.
S=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo/second_builder; G=/dev/shm/g/b1267; mkdir -p $G; L=$G/job_1267.log; X=/dev/shm/rr3/x5s
free=$(df -m / | awk 'NR>1{print $4}'); [ "$free" -ge 2000 ] || { echo "not run: $free MB free on /, under the floor" > $L; exit 3; }
cd $S; echo "start $(TZ=America/Boise date '+%-I:%M:%S %p') free $free MB; main $(git rev-parse HEAD | cut -c1-9), $(git status --short | wc -l) files differing" > $L
for r in "26.3 gl 688,150,954,313" "26.3 ss 688,150,954,313" "13.3 gl 576,0,1110,176" "13.3 ss 576,0,1110,176"; do set -- $r
  python3 -B near_black_px_of_a_still_by_the_heads_triangles.py --still standing=$X/hair.standing.rest.$2.$1.png --still x5=$X/hair.x5.rest.$2.$1.png --box $3 --pair rest=standing,x5 --says "Dec 11, job 1267: job 1261's stills at rest from the seat, $1, $2: A the standing rough 0ede6f9a, B the x5 scratch rough a8b7eb27, UNFITTED (the neck step and the fit left out); inside the box of job 1261's near-black read; a read on a scratch file" --out $G/x5_rest_near_black_by_the_heads_triangles.$2.$1.json > $G/read.$2.$1.log 2>&1
  echo "$1 $2 exit $? $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; grep -E '^rest \|' $G/read.$2.$1.log | cut -c1-300 >> $L
done
echo "end $(TZ=America/Boise date '+%-I:%M:%S %p') free $(df -m / | awk 'NR>1{print $4}') MB" >> $L
find $S/.. -name __pycache__ -exec rm -rf {} + 2>/dev/null
