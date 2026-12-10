#!/bin/bash
# job 1093 (second builder; B5893 (2), Dec 10): a read, no build, no head file changed. The row far_eye_dark of mine has a fixed box
# 496,381-512,396 on the page's still of the cards look (preset hand.before-draw, seed 1987, frame 33, view eyes, --page-eye-look, 26.3
# degrees from the seat, film, the page's own format). Draw that still once a drawer (gl, then swiftshader) by seat_pair.mjs on the tip's
# tree /tmp/w/j3 (the tip's own film file and the standing film file ecafd11e) and on my tree's turn /tmp/w/j2 (the standing film file),
# and count the dark px in the box and in a wider crop: does the box still hold the far eye at the tip's turn.
# Disk printed before each browser run; none under 2,000 MB; one browser at a time.
M=/home/user/workspace/VR-Poker; D=$M/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b9; W=/dev/shm/rr3/t7; L=$G/job1093.log
mkdir -p $G $W
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
say() { echo "$* $(mt)" >> $L; }
echo "job 1093 start $(mt) free $(free) MB" > $L
ST=/dev/shm/t/w7.film.glb
say "standing film $(sha256sum $ST | cut -c1-8); tip film $(sha256sum /tmp/w/j3/public/assets/men/donnie-head.film.glb | cut -c1-8)"
draw() { n=$1; root=$2; heads=$3; dr=$4; f=$(free); [ "$f" -ge 2000 ] || { say "$n not drawn: $f MB, under 2,000 MB"; return; }
  if [ "$dr" = gl ]; then xvfb-run -a node $D/seat_pair.mjs --root $root --tier film --port 4631 --drawer gl --out $W/$n --heads $heads --page-eye-look --faces '{"rest":{}}' --fov 26.3 > $W/$n.log 2>&1 < /dev/null
  else node $D/seat_pair.mjs --root $root --tier film --port 4631 --out $W/$n --heads $heads --page-eye-look --faces '{"rest":{}}' --fov 26.3 > $W/$n.log 2>&1 < /dev/null; fi
  say "$n exit $? (free before $f MB)"
  for p in $W/$n/*.film.rest.png; do [ -f "$p" ] || continue; h=$(basename $p .film.rest.png)
    python3 -B $S/dark_px_in_a_fixed_box_one_draw.py --still $p --box 496,381,512,396 --crop 420,330,620,450 --times 6 --view $W/$n.$h.view.png --out $G/fe.$n.$h.json >> $L 2>&1 || say "$n $h reader failed"
  done; }
for dr in gl ss; do
  draw tip.$dr /tmp/w/j3 tip=/tmp/w/j3/public/assets/men/donnie-head.film.glb,standing=$ST $dr
  draw own.$dr /tmp/w/j2 standing=$ST $dr
  say "PART $dr done"
done
rm -rf $S/__pycache__
say "trees: j2 $(cd /tmp/w/j2 && git status --short | wc -l) j3 $(cd /tmp/w/j3 && git status --short | wc -l) files differing; free $(free) MB; done"
