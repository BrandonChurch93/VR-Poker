#!/bin/bash
# After B5843 (5): the joined line's tip bfa3d3fa taken as the page tree /tmp/w/j3. One young look (R of job 1077), rough, from the
# seat's eye at the game's size (fov 70, 1280 by 720), gl: the standing rough 0ede6f9a drawn in the old page tree j2 and in j3, and
# the joined line's own rough 6d6ee6fb drawn in j3. Px that differ, with their places. Scratch stills, not a proof, sent to no one,
# not in git. No head file changed; no build.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b5; W=/dev/shm/rr3/j3; L=$G/j3.log; mkdir -p $W; : > $L
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
[ "$(df -m / | awk 'NR==2{print $4}')" -ge 2000 ] || { say "under 2,000 MB free on /: not run"; exit 1; }
T=$S/ring_still_with_the_looks_from_point_and_age.mjs
one() { xvfb-run -a node $T --root $2 --tier rough --head $3 --place 0,1.25,0.898 --aim 0.827,1.26,0 --look -0.0012,1.2689,-0.5884 --from 0,1.2,0.9 --into 5 --px 1280,720 --fov 70 --drawer gl --port 4641 --out $W/$1.png > $W/$1.log 2>&1 < /dev/null; say "$1 exit $?"; }
one R.j2.w7 /tmp/w/j2 /dev/shm/t/w7.rough.glb
one R.j3.w7 /tmp/w/j3 /dev/shm/t/w7.rough.glb
one R.j3.join /tmp/w/j3 /tmp/w/j3/public/assets/men/donnie-head.rough.glb
cd $S && python3 -B stills_px_that_differ_with_their_places.py --pair R.w7.j2_against_j3=$W/R.j2.w7.png,$W/R.j3.w7.png --pair R.j3.w7_against_joins_rough=$W/R.j3.w7.png,$W/R.j3.join.png --out $G/j3.px.json >> $L 2>&1
rm -rf __pycache__; say "px read exit $?; j2 differs $(git -C /tmp/w/j2 status --short | wc -l); j3 differs $(git -C /tmp/w/j3 status --short | wc -l)"
