#!/bin/bash
# B5863 (3), by ring_still_root_named_flat_by_bit_planes.mjs, drawer gl: on the joined tip (tree j3, bfa3d3fa, its own pair), from the
# seat at 26.3 degrees (3x of the game's 70), 1600 by 900, both tiers, the laugh's peak with the idle body and with the body's own
# laugh (--action laugh, 176 ticks in of 476), each with its bit planes. The peak's shapes: job 1086's read on j3. Scratch, not a
# proof, sent to no one, not in git. No head file changed.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b6; W=/dev/shm/rr3/t3; rm -rf $W; mkdir -p $W; L=$G/flat.log; : > $L
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
free() { df -m / | awk 'NR==2{print $4}'; }
[ "$(free)" -ge 2000 ] || { say "under 2,000 MB free on /: not run"; exit 1; }
say "disk before $(free) MB"
SH3=$(cat $G/laughpeak.j3.shapes.json); T=$S/ring_still_root_named_flat_by_bit_planes.mjs
SEAT="--place 0,1.25,0.898 --aim 0.827,1.26,0 --fov 26.3 --px 1600,900 --look 0,1.25,0.898"
one() { n=$1; shift; xvfb-run -a node $T --root /tmp/w/j3 "$@" $SEAT --face laughpeak --shapes "$SH3" --flat --drawer gl --port 4641 --out $W/$n.png > $W/$n.log 2>&1 < /dev/null; say "$n exit $?"; }
for tier in rough film; do
  one tip.$tier.seat.laugh --tier $tier
  one tip.$tier.seat.bodylaugh --tier $tier --action laugh --acted 176 --lasts 476
done
say "px the same as job 1086's lit stills: $(for n in tip.rough.seat.laugh tip.film.seat.laugh tip.rough.seat.bodylaugh tip.film.seat.bodylaugh; do cmp -s $W/$n.png /dev/shm/rr3/t2/$n.png && echo -n "yes " || echo -n "no "; done)"
say "tree j3 $(cd /tmp/w/j3 && git status --short | wc -l) files differing; disk after $(free) MB"
say "done"
