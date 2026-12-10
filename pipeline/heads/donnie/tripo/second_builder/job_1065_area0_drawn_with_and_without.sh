#!/bin/bash
# B5822 (2), second read: scratch stills, not a proof, sent to no one. Rough 0ede6f9a from the seat at 26.3 and 13.3, drawer gl,
# eyeLookOutRight and eyeLookInLeft at 0.9 and every other eye shape at 0; with the file as it stands (twice), without the 20, without the 42.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b4; W=/dev/shm/rr3/a0; L=$G/a0draw.log; : > $L; mkdir -p $W /dev/shm/sh/a0
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
[ "$(df -m / | awk 'NR==2{print $4}')" -ge 2000 ] || { say "under 2,000 MB free on /: not run"; exit 1; }
J1=$G/triangles_of_area_0_at_rest_what_stands_behind_their_px_standing_rough.json; J2=$G/triangles_of_area_0_at_rest_what_stands_behind_their_px_at_0p9_standing_rough.json
cd $S && python3 -B rough_scratch_copy_with_named_triangles_drawing_nothing.py --in /dev/shm/t/w7.rough.glb --json $J1 --out /dev/shm/sh/a0/rough.less20.glb > $G/a0.less20.json 2>> $L
python3 -B rough_scratch_copy_with_named_triangles_drawing_nothing.py --in /dev/shm/t/w7.rough.glb --json $J1 --json $J2 --out /dev/shm/sh/a0/rough.less42.glb > $G/a0.less42.json 2>> $L
say "copies $(sha256sum /dev/shm/sh/a0/rough.less20.glb | cut -c1-8) $(sha256sum /dev/shm/sh/a0/rough.less42.glb | cut -c1-8) of $(sha256sum /dev/shm/t/w7.rough.glb | cut -c1-8)"
SH='{"eyeLookOutRight":0.9,"eyeLookInLeft":0.9,"eyeLookOutLeft":0,"eyeLookInRight":0,"eyeLookDownLeft":0,"eyeLookDownRight":0,"eyeLookUpLeft":0,"eyeLookUpRight":0,"eyeBlinkLeft":0,"eyeBlinkRight":0,"eyeSquintLeft":0,"eyeSquintRight":0,"eyeWideLeft":0,"eyeWideRight":0}'
J=$G/a0jobs.txt; : > $J
for v in "with|/dev/shm/t/w7.rough.glb" "again|/dev/shm/t/w7.rough.glb" "less20|/dev/shm/sh/a0/rough.less20.glb" "less42|/dev/shm/sh/a0/rough.less42.glb"; do n=${v%%|*}; h=${v#*|}
  echo "$n.26|rough|$h|gl|26.3|outRight0p9|$SH" >> $J; echo "$n.13|rough|$h|gl|13.3|outRight0p9|$SH" >> $J; done
say "j2 tree $(git -C /tmp/w/j2 rev-parse HEAD | cut -c1-9) differs $(git -C /tmp/w/j2 status --short | wc -l); to draw $(wc -l < $J)"
rm -f $W/done.txt; ROOT=/tmp/w/j2 bash $S/stills_by_jobs_2.sh $J $W 4641
cat $W/done.txt >> $L; say "stills $(ls $W/*.png 2>/dev/null | wc -l), j2 differs $(git -C /tmp/w/j2 status --short | wc -l)"
cd $S && python3 -B stills_px_that_differ_with_their_places.py --split 777 --pair again26=$W/with.26.png,$W/again.26.png --pair less20at26=$W/with.26.png,$W/less20.26.png --pair less42at26=$W/with.26.png,$W/less42.26.png --says "B5822 (2): seat, 26.3, gl, rough 0ede6f9a, eyeLookOutRight and eyeLookInLeft at 0.9" --out $G/a0.px26.json >> $L 2>&1
python3 -B stills_px_that_differ_with_their_places.py --split 754 --pair again13=$W/with.13.png,$W/again.13.png --pair less20at13=$W/with.13.png,$W/less20.13.png --pair less42at13=$W/with.13.png,$W/less42.13.png --says "B5822 (2): seat, 13.3, gl, rough 0ede6f9a, eyeLookOutRight and eyeLookInLeft at 0.9" --out $G/a0.px13.json >> $L 2>&1
rm -rf $D/__pycache__ $S/__pycache__; say done
