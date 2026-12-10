#!/bin/bash
# After B5863 (2), of my own list: what the head files ALONE change on the joined tip's page. The standing pair (rough 0ede6f9a, film
# ecafd11e) served over the page's own on the tip's tree j3 (bfa3d3fa), the same eight frames as job 1086 (rest and the laugh's peak,
# close and from the seat, both tiers), by the same tool, drawer gl; then the px that differ against job 1086's stills of the tip's own
# pair (/dev/shm/rr3/t2/tip.*.png), eight pairs, counts and boxes, no bar. Scratch, not a proof, sent to no one, not in git.
D=/home/user/workspace/VR-Poker/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b6; W=/dev/shm/rr3/t4; rm -rf $W; mkdir -p $W; L=$G/alone.log; : > $L
say() { echo "$* $(TZ=America/Boise date '+%-I:%M:%S %p')" >> $L; }
free() { df -m / | awk 'NR==2{print $4}'; }
[ "$(free)" -ge 2000 ] || { say "under 2,000 MB free on /: not run"; exit 1; }
say "disk before $(free) MB"
SH3=$(cat $G/laughpeak.j3.shapes.json); T=$S/ring_still_that_names_the_root_on_any_tip.mjs
CLOSE="--place 0,1.32,0.85 --aim 0.999,1.255,-0.205 --fov 6.0 --px 640,640 --look 0,1.32,0.85"; SEAT="--place 0,1.25,0.898 --aim 0.827,1.26,0 --fov 26.3 --px 1600,900 --look 0,1.25,0.898"
one() { n=$1; shift; [ "$(free)" -ge 2000 ] || { say "$n not drawn: under 2,000 MB"; return; }; xvfb-run -a node $T --root /tmp/w/j3 "$@" --drawer gl --port 4641 --out $W/$n.png > $W/$n.log 2>&1 < /dev/null; say "$n exit $?"; }
P=()
for tier in rough film; do for v in close seat; do [ $v = close ] && V=$CLOSE || V=$SEAT
  one w7.$tier.$v.rest --tier $tier --head /dev/shm/t/w7.$tier.glb $V
  one w7.$tier.$v.laugh --tier $tier --head /dev/shm/t/w7.$tier.glb $V --face laughpeak --shapes "$SH3"
  for st in rest laugh; do P+=(--pair $tier.$v.$st.standing_against_tips_pair=$W/w7.$tier.$v.$st.png,/dev/shm/rr3/t2/tip.$tier.$v.$st.png); done
done; done
python3 -B $S/stills_px_that_differ_with_their_places.py "${P[@]}" --out $G/alone.px.json > $G/alone.px.log 2>&1; say "px exit $?"
rm -rf $S/__pycache__
say "tree j3 $(cd /tmp/w/j3 && git status --short | wc -l) files differing; disk after $(free) MB"
say "done"
