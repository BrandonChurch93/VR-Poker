#!/bin/bash
# job 1095 (second builder; B5910 (2), Dec 10): reads, no build, no head file changed. After job 1094 on the tip's tree /tmp/w/j3:
#   laughr  ring_still.mjs with a face fails on the tip's ROUGH page ("no donnie_head_mount"; film drew). So the rough laugh pairs
#           (laughPeakA62f, look held, 1280x720, 26.3 and 13.3; the file and its whole-ball counting copy of job 1094) are drawn by
#           second_builder/ring_still_root_named_flat_by_bit_planes.mjs (lit, no flat), then lid_edge.py and lid_edge_lamp_left_out.py
#   cards   the look at his cards (frame 33) and the shut eye (eyeBlink 1, balls at rest), both tiers: seat_pair.mjs as
#           cards_look_and_shut_eye_draws.sh drew them; then lid_page_rows.py (held of job 1094's stills, cards, blink) into a scratch
#           json a drawer (the row's own putting-together: edges, specks, shut eye)
# gl first, then swiftshader. Nothing is laid into any json of the folder. Disk printed before each browser run; none under 2,000 MB.
M=/home/user/workspace/VR-Poker; D=$M/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b10; W=/dev/shm/rr3/t8; L=$G/job1095.log; J=/tmp/w/j3
cd $D || exit 1
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
say() { echo "$* $(mt)" >> $L; }
ok() { f=$(free); [ "$f" -ge 2000 ] && return 0; say "$1 not drawn: $f MB, under 2,000 MB"; return 1; }
echo "job 1095 start $(mt) free $(free) MB" > $L
RO=/dev/shm/t/w7.rough.glb; FI=/dev/shm/t/w7.film.glb
LAUGH='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
ring() { n=$1; head=$2; fov=$3; dr=$4; ok $n || return
  xvfb-run -a node $S/ring_still_root_named_flat_by_bit_planes.mjs --root $J --tier rough --head $head --out $W/$n.png --place 0,1.25,0.898 --aim 0.827,1.26,0 --fov $fov --look 0,1.25,0.898 --px 1280,720 --face laughPeakA62f --shapes "$LAUGH" --drawer $dr --port 4641 > $W/$n.log 2>&1 < /dev/null; say "$n exit $?"; }
laughr() { dr=$1; for fov in 26.3 13.3; do k=laugh.rough.${fov%%.*}.$dr
    ring n.$k $RO $fov $dr; ring wb.$k $W/wb.rough.glb $fov $dr
    for r in lid_edge lid_edge_lamp_left_out; do python3 -B $r.py $W/n.$k.png $W/wb.$k.png --mark-report $W/wb.rough.json --step 1.3 --report $G/$k.$r.json > $G/$k.$r.txt 2>&1; say "$k $r exit $?"; done
  done; }
cards() { dr=$1; DRW=swiftshader; X=; [ $dr = gl ] && DRW=gl && X="xvfb-run -a"
  for tier in rough film; do h=$RO; [ $tier = film ] && h=$FI
    n=cards.$tier.$dr; ok $n && { $X node seat_pair.mjs --drawer $DRW --root $J --tier $tier --port 4631 --out $W/$n --heads named=$h,wb=$W/wb.$tier.glb --page-eye-look --faces '{"rest":{}}' --fov 26.3 > $W/$n.log 2>&1 < /dev/null; say "$n exit $?"; }
    n=blink.$tier.$dr; ok $n && { $X node seat_pair.mjs --drawer $DRW --root $J --tier $tier --port 4631 --out $W/$n --heads named=$h,wb=$W/wb.$tier.glb --eyes-at-rest --faces '{"blink":{"eyeBlinkLeft":1,"eyeBlinkRight":1}}' --fov 26.3 > $W/$n.log 2>&1 < /dev/null; say "$n exit $?"; }
    python3 -B lid_page_rows.py --tier $tier --mark-report $W/wb.$tier.json --held $W/n.held.$tier.26.$dr.png,$W/wb.held.$tier.26.$dr.png --cards $W/cards.$tier.$dr/named.$tier.rest.png,$W/cards.$tier.$dr/wb.$tier.rest.png --blink $W/blink.$tier.$dr/named.$tier.blink.png,$W/blink.$tier.$dr/wb.$tier.blink.png --out $G/pagerows.$dr.json > $G/pagerows.$tier.$dr.txt 2>&1; say "pagerows $tier $dr exit $?"
  done; }
laughr gl; say "PART laughr gl done"
cards gl; say "PART cards gl done"
laughr ss; say "PART laughr ss done"
cards ss; say "PART cards ss done"
rm -rf $D/__pycache__ $S/__pycache__
say "trees: j3 $(cd $J && git status --short | wc -l) main-tracked $(cd $M && git status --short -uno | wc -l) files differing; free $(free) MB; done"
