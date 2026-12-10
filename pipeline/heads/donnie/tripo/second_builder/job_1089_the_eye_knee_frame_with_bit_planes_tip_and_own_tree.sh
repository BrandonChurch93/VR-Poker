#!/bin/bash
# B5878 (2)(a): the frame tests/world.eye.knee.test.ts reads Donnie through (place 0,1.32,0.85, aim 0.86,1.24,0.0, 26.3 degrees, 640
# by 640, his look on 0,1.32,0.85 since 1080), drawn by ring_still_root_named_flat_by_bit_planes.mjs with its bit planes, drawer gl,
# both tiers: on the tip (j3, bfa3d3fa, its own pair) and in my own tree (j2, the standing pair). Then which px of the test's two
# fixed boxes (215,225 to 284,284 and 315,225 to 384,284, its far edges not counted) and of the whole frame the two eyeballs' draws
# cover. The test itself is not run. Scratch, not a proof, sent to no one, not in git. No head file changed.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b7; W=/dev/shm/rr3/t5; rm -rf $W; mkdir -p $W $G; L=$G/knee.log; : > $L
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
free() { df -m / | awk 'NR==2{print $4}'; }
[ "$(free)" -ge 2000 ] || { say "under 2,000 MB free on /: not run"; exit 1; }
say "disk before $(free) MB"
T=$S/ring_still_root_named_flat_by_bit_planes.mjs; V="--place 0,1.32,0.85 --aim 0.86,1.24,0.0 --fov 26.3 --px 640,640 --look 0,1.32,0.85"
one() { n=$1; shift; xvfb-run -a node $T "$@" $V --flat --drawer gl --port 4641 --out $W/$n.png > $W/$n.log 2>&1 < /dev/null; say "$n exit $?"; }
for tier in rough film; do
  one tip.$tier --root /tmp/w/j3 --tier $tier
  one own.$tier --root /tmp/w/j2 --tier $tier --head /dev/shm/t/w7.$tier.glb
done
for n in tip.rough tip.film own.rough own.film; do for b in boxL=215,225,284,284 boxR=315,225,384,284 whole=0,0,639,639; do
  python3 -B $S/flat_parts_px_in_a_box_by_bit_planes.py --still $W/$n.png --box ${b#*=} --out $G/knee.$n.${b%%=*}.json > $G/knee.$n.${b%%=*}.txt 2>&1
done; done
rm -rf $S/__pycache__
say "trees: j2 $(cd /tmp/w/j2 && git status --short | wc -l) j3 $(cd /tmp/w/j3 && git status --short | wc -l) files differing; disk after $(free) MB"
say "done"
