#!/bin/bash
# After B5834 (3) One: the two young looks of job 1077 (look-out 0.9 by the page) with a blink laid on top by the still's tool
# (eyeBlinkLeft and eyeBlinkRight at 1 and at 0.5; the page's other eye shapes kept; shapes that are not the eyes' at 0), the rough
# drawn from the seat's eye at fov 70, 1280 by 720, and a control at 13.3, 1600 by 900, with the standing rough and with the scratch
# copy in which every triangle of area 0 at rest draws nothing. Scratch stills, not a proof, sent to no one, not in git.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b5; W=/dev/shm/rr3/lo; L=$G/lob.log; : > $L
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
[ "$(df -m / | awk 'NR==2{print $4}')" -ge 2000 ] || { say "under 2,000 MB free on /: not run"; exit 1; }
T=$S/ring_still_with_the_looks_from_point_and_age.mjs
one() { # name head look from fov px blink
  xvfb-run -a node $T --root /tmp/w/j2 --tier rough --head $2 --place 0,1.25,0.898 --aim 0.827,1.26,0 --look $3 --from $4 --into 5 --px $6 --fov $5 --face blink$7 --shapes "{\"eyeBlinkLeft\":$7,\"eyeBlinkRight\":$7}" --drawer gl --port 4641 --out $W/$1.png > $W/$1.log 2>&1 < /dev/null; say "$1 exit $?"; }
R="-0.0012,1.2689,-0.5884 0,1.2,0.9"; Lk="0,1.2,0.9 0,1.1362,0"; P=()
for b in 1 0.5; do for k in R L; do [ $k = R ] && X=$R || X=$Lk
  one $k.b$b.70.with /dev/shm/t/w7.rough.glb $X 70 1280,720 $b; one $k.b$b.70.less673 /dev/shm/sh/a0/rough.less673.glb $X 70 1280,720 $b
  P+=(--pair $k.blink$b.fov70=$W/$k.b$b.70.with.png,$W/$k.b$b.70.less673.png)
done; done
for k in R L; do [ $k = R ] && X=$R || X=$Lk
  one $k.b0.5.13.with /dev/shm/t/w7.rough.glb $X 13.3 1600,900 0.5; one $k.b0.5.13.less673 /dev/shm/sh/a0/rough.less673.glb $X 13.3 1600,900 0.5
  P+=(--pair $k.blink0.5.fov13=$W/$k.b0.5.13.with.png,$W/$k.b0.5.13.less673.png)
done
cd $S && python3 -B stills_px_that_differ_with_their_places.py "${P[@]}" --out $G/lob.px.json >> $L 2>&1
rm -rf __pycache__; say "px read exit $?; j2 differs $(git -C /tmp/w/j2 status --short | wc -l)"
