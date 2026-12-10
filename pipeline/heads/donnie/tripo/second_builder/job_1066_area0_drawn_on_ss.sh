#!/bin/bash
# After B5822 (2): the same scratch stills on the drawer ss (rows are read on both drawers). Not a proof, sent to no one.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b4; W=/dev/shm/rr3/a0; L=$G/a0draw.ss.log; : > $L
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
[ "$(df -m / | awk 'NR==2{print $4}')" -ge 2000 ] || { say "under 2,000 MB free on /: not run"; exit 1; }
[ "$(sha256sum /dev/shm/sh/a0/rough.less42.glb | cut -c1-8)" = 083f1e87 ] || { say "no copy"; exit 1; }
SH='{"eyeLookOutRight":0.9,"eyeLookInLeft":0.9,"eyeLookOutLeft":0,"eyeLookInRight":0,"eyeLookDownLeft":0,"eyeLookDownRight":0,"eyeLookUpLeft":0,"eyeLookUpRight":0,"eyeBlinkLeft":0,"eyeBlinkRight":0,"eyeSquintLeft":0,"eyeSquintRight":0,"eyeWideLeft":0,"eyeWideRight":0}'
J=$G/a0jobs.ss.txt; : > $J
echo "with.ss.13|rough|/dev/shm/t/w7.rough.glb|ss|13.3|outRight0p9|$SH" >> $J; echo "less42.ss.13|rough|/dev/shm/sh/a0/rough.less42.glb|ss|13.3|outRight0p9|$SH" >> $J
echo "with.ss.26|rough|/dev/shm/t/w7.rough.glb|ss|26.3|outRight0p9|$SH" >> $J; echo "less42.ss.26|rough|/dev/shm/sh/a0/rough.less42.glb|ss|26.3|outRight0p9|$SH" >> $J
echo "again.ss.13|rough|/dev/shm/t/w7.rough.glb|ss|13.3|outRight0p9|$SH" >> $J
say "j2 tree $(git -C /tmp/w/j2 rev-parse HEAD | cut -c1-9) differs $(git -C /tmp/w/j2 status --short | wc -l); to draw $(wc -l < $J)"
rm -f $W/done.txt; ROOT=/tmp/w/j2 bash $S/stills_by_jobs_2.sh $J $W 4641
cat $W/done.txt >> $L; say "stills $(ls $W/*.ss.*.png 2>/dev/null | wc -l), j2 differs $(git -C /tmp/w/j2 status --short | wc -l)"
cd $S && python3 -B stills_px_that_differ_with_their_places.py --split 777 --pair less42at26ss=$W/with.ss.26.png,$W/less42.ss.26.png --says "after B5822 (2): seat, 26.3, ss, rough 0ede6f9a, eyeLookOutRight and eyeLookInLeft at 0.9" --out $G/a0.px26.ss.json >> $L 2>&1
python3 -B stills_px_that_differ_with_their_places.py --split 754 --pair again13ss=$W/with.ss.13.png,$W/again.ss.13.png --pair less42at13ss=$W/with.ss.13.png,$W/less42.ss.13.png --says "after B5822 (2): seat, 13.3, ss, rough 0ede6f9a, eyeLookOutRight and eyeLookInLeft at 0.9" --out $G/a0.px13.ss.json >> $L 2>&1
rm -rf $D/__pycache__ $S/__pycache__; say done
