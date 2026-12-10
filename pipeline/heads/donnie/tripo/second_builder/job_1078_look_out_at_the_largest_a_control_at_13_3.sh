#!/bin/bash
# B5834 (3) One, a control for job 1077's 0 px: the same two young looks (5 ticks old, look-out at 0.9 by the page's own record), the
# rough drawn from the seat at 13.3 degrees, 1600 by 900 (not the game's size), with the standing rough and with the scratch copy in
# which every triangle of area 0 at rest draws nothing. It says whether the triangles stand at the front at all in these two states.
# Scratch stills, not a proof, sent to no one, not in git.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b5; W=/dev/shm/rr3/lo; L=$G/lo13.log; : > $L
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
[ "$(df -m / | awk 'NR==2{print $4}')" -ge 2000 ] || { say "under 2,000 MB free on /: not run"; exit 1; }
T=$S/ring_still_with_the_looks_from_point_and_age.mjs
one() { xvfb-run -a node $T --root /tmp/w/j2 --tier rough --head $2 --place 0,1.25,0.898 --aim 0.827,1.26,0 --look $3 --from $4 --into 5 --px 1600,900 --fov 13.3 --drawer gl --port 4641 --out $W/$1.png > $W/$1.log 2>&1 < /dev/null; say "$1 exit $?"; }
R="-0.0012,1.2689,-0.5884 0,1.2,0.9"; Lk="0,1.2,0.9 0,1.1362,0"
one R13.with /dev/shm/t/w7.rough.glb $R; one R13.less673 /dev/shm/sh/a0/rough.less673.glb $R; one L13.with /dev/shm/t/w7.rough.glb $Lk; one L13.less673 /dev/shm/sh/a0/rough.less673.glb $Lk
cd $S && python3 -B stills_px_that_differ_with_their_places.py --pair R13.gl.less673=$W/R13.with.png,$W/R13.less673.png --pair L13.gl.less673=$W/L13.with.png,$W/L13.less673.png --split 754 --out $G/lo13.px.json >> $L 2>&1
rm -rf __pycache__; say "px read exit $?; j2 differs $(git -C /tmp/w/j2 status --short | wc -l)"
