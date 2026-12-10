#!/bin/bash
# After B5822 (2): the page's own seat state on the drawer ss; the standing rough against the copy without the 45. Scratch stills, not a proof.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b4; W=/dev/shm/rr3/a0; L=$G/a0own.ss.log; : > $L
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
[ "$(df -m / | awk 'NR==2{print $4}')" -ge 2000 ] || { say "under 2,000 MB free on /: not run"; exit 1; }
[ "$(sha256sum /dev/shm/sh/a0/rough.less45.glb | cut -c1-8)" = 01b17c77 ] || { say "no copy"; exit 1; }
J=$G/a0jobs.own.ss.txt; : > $J
echo "own.with.ss.13|rough|/dev/shm/t/w7.rough.glb|ss|13.3||" >> $J; echo "own.less45.ss.13|rough|/dev/shm/sh/a0/rough.less45.glb|ss|13.3||" >> $J
echo "own.with.ss.26|rough|/dev/shm/t/w7.rough.glb|ss|26.3||" >> $J; echo "own.less45.ss.26|rough|/dev/shm/sh/a0/rough.less45.glb|ss|26.3||" >> $J
rm -f $W/done.txt; ROOT=/tmp/w/j2 bash $S/stills_by_jobs_2.sh $J $W 4641
cat $W/done.txt >> $L; say "j2 $(git -C /tmp/w/j2 rev-parse HEAD | cut -c1-9) differs $(git -C /tmp/w/j2 status --short | wc -l)"
cd $S && python3 -B stills_px_that_differ_with_their_places.py --split 777 --pair own26less45ss=$W/own.with.ss.26.png,$W/own.less45.ss.26.png --says "the page's own seat state; 26.3, ss, rough 0ede6f9a against the copy without the 45" --out $G/a0.own45.px26.ss.json >> $L 2>&1
python3 -B stills_px_that_differ_with_their_places.py --split 754 --pair own13less45ss=$W/own.with.ss.13.png,$W/own.less45.ss.13.png --says "the page's own seat state; 13.3, ss, rough 0ede6f9a against the copy without the 45" --out $G/a0.own45.px13.ss.json >> $L 2>&1
rm -rf $D/__pycache__ $S/__pycache__; say done
