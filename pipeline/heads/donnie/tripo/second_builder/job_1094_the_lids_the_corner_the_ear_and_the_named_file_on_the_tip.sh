#!/bin/bash
# job 1094 (second builder; B5910 (2), Dec 10): reads, no build, no head file changed. On the tip's tree /tmp/w/j3 (bfa3d3fa), the
# standing pair (rough 0ede6f9a, film ecafd11e) handed by --head, one draw a drawer, each row drawn as its own script drew it on my tree:
#   named   far eye: seat_pair.mjs, the cards look frame 33, film, the NAMED file 657a61c8; read by the row's rule on one draw
#   held    lid's edge at the look held on the player, 26.3: ring_still.mjs, the file and its whole-ball counting copy, both tiers;
#           lid_edge.py --step 1.3 and lid_edge_lamp_left_out.py --step 1.3
#   laugh   lid's edge at laughPeakA62f, look held, 26.3 and 13.3, both tiers; the same two readers
#   corner  corner's black, rough: neck_probe.mjs (you+widestSpeech; the tool hands the look's turn 24.39,2.66,5.7 itself) and
#           corner_black.py --rows 2918,2919,2920 --bag 8721:9163 --skin 0:7519
#   ear     pale rim and wedge/dash, rough, at rest: game_three_views.mjs (the tool sets the head's turn itself), his file beside,
#           lit and grey; pale_rim_at_the_hairs_foot.py and wedge_and_dash_px.py
# gl first for every part, then swiftshader. Nothing is laid into any json of the folder; every report goes to /dev/shm/g/b10.
# Disk printed before each browser run; none under 2,000 MB; one browser at a time.
M=/home/user/workspace/VR-Poker; D=$M/pipeline/heads/donnie/tripo; S=$D/second_builder; G=/dev/shm/g/b10; W=/dev/shm/rr3/t8; L=$G/job1094.log; J=/tmp/w/j3
mkdir -p $G $W; cd $D || exit 1
mt() { TZ=America/Boise date '+%-I:%M:%S %p'; }
free() { df -m / | tail -1 | awk '{print $4}'; }
say() { echo "$* $(mt)" >> $L; }
ok() { f=$(free); [ "$f" -ge 2000 ] && return 0; say "$1 not drawn: $f MB, under 2,000 MB"; return 1; }
echo "job 1094 start $(mt) free $(free) MB" > $L
RO=/dev/shm/t/w7.rough.glb; FI=/dev/shm/t/w7.film.glb; NM=/dev/shm/t/named.film.glb
say "rough $(sha256sum $RO | cut -c1-8) film $(sha256sum $FI | cut -c1-8) named $(sha256sum $NM | cut -c1-8) his $(sha256sum /tmp/tripo/his.inframe.glb | cut -c1-8)"
LAUGH='{"jawOpen":0.6,"mouthSmileLeft":1,"mouthSmileRight":1,"cheekSquintLeft":0.75,"cheekSquintRight":0.75,"mouthLowerDownLeft":1,"mouthLowerDownRight":1,"mouthUpperUpLeft":0.25,"mouthUpperUpRight":0.25,"browOuterUpLeft":0.34,"browOuterUpRight":0.38,"browInnerUp":0.36}'
python3 -B pupil_mark.py mark --glb $RO --out $W/wb.rough.glb --whole-ball --pupil magenta --marks-as-in /dev/shm/x/205d.rough.glb --report $W/wb.rough.json > $W/mark.rough.log 2>&1; say "mark rough exit $?"
python3 -B pupil_mark.py mark --glb $FI --out $W/wb.film.glb --whole-ball --pupil magenta --report $W/wb.film.json > $W/mark.film.log 2>&1; say "mark film exit $?"
named() { dr=$1; n=named.$dr; ok $n || return
  if [ $dr = gl ]; then xvfb-run -a node seat_pair.mjs --root $J --tier film --port 4631 --drawer gl --out $W/$n --heads named=$NM --page-eye-look --faces '{"rest":{}}' --fov 26.3 > $W/$n.log 2>&1 < /dev/null
  else node seat_pair.mjs --root $J --tier film --port 4631 --out $W/$n --heads named=$NM --page-eye-look --faces '{"rest":{}}' --fov 26.3 > $W/$n.log 2>&1 < /dev/null; fi
  say "$n exit $?"
  python3 -B $S/far_eye_dark_one_draw_by_the_rows_own_rule.py --box 496,381,512,396 --out $G/fe.rule.named.$dr.json tip.$dr.named=$W/$n/named.film.rest.png tip.$dr.standing=/dev/shm/rr3/t7/tip.$dr/standing.film.rest.png >> $L 2>&1 || say "$n reader failed"; }
ring() { n=$1; tier=$2; head=$3; fov=$4; dr=$5; shift 5; ok $n || return
  xvfb-run -a node ring_still.mjs --root $J --tier $tier --head $head --out $W/$n.png --place 0,1.25,0.898 --aim 0.827,1.26,0 --fov $fov --look 0,1.25,0.898 --px 1280,720 "$@" --drawer $dr --port 4634 > $W/$n.log 2>&1 < /dev/null; say "$n exit $?"; }
readlid() { k=$1; tier=$2
  for r in lid_edge lid_edge_lamp_left_out; do python3 -B $r.py $W/n.$k.png $W/wb.$k.png --mark-report $W/wb.$tier.json --step 1.3 --report $G/$k.$r.json > $G/$k.$r.txt 2>&1; say "$k $r exit $?"; done; }
lids() { dr=$1
  for tier in rough film; do h=$RO; [ $tier = film ] && h=$FI
    k=held.$tier.26.$dr; ring n.$k $tier $h 26.3 $dr; ring wb.$k $tier $W/wb.$tier.glb 26.3 $dr; readlid $k $tier
  done
  for tier in rough film; do h=$RO; [ $tier = film ] && h=$FI
    for fov in 26.3 13.3; do k=laugh.$tier.${fov%%.*}.$dr
      ring n.$k $tier $h $fov $dr --face laughPeakA62f --shapes "$LAUGH"; ring wb.$k $tier $W/wb.$tier.glb $fov $dr --face laughPeakA62f --shapes "$LAUGH"; readlid $k $tier
    done
  done; }
corner() { ok corner || return; R=$W/corner; rm -rf $R; mkdir -p $R
  ( cd $J && node $D/neck_probe.mjs --root $J --tier rough --head $RO --out $R --aim 0.827,1.26,0 --fov 26.3 \
      --looks '{"you":[24.39,2.66,5.7]}' --faces '{"widestSpeech":{"viseme_aa":1,"jawOpen":0.749}}' \
      --stills you+widestSpeech --dumps --dumps-of-stills-only --port 4641 > $W/corner.probe.log 2>&1 < /dev/null ); say "corner neck_probe exit $?"
  python3 -B corner_black.py $R/dump.rough you+widestSpeech $R/*.rough.you+widestSpeech.png --rows 2918,2919,2920 --bag 8721:9163 --skin 0:7519 --report $G/corner.rough.json > $G/corner.txt 2>&1; say "corner corner_black exit $?"; }
ear() { dr=$1; DRW=gl; [ $dr = ss ] && DRW=swiftshader
  for p in lit grey; do X=(); [ $p = grey ] && X=(--paint grey); n=ear.$dr.$p; ok $n || continue
    xvfb-run -a node from_the_hairs_builder/game_three_views.mjs --root $J --tier rough --heads file=$RO --his /tmp/tripo/his.inframe.glb --hisShader --views rest:0:0 --cams x3:26.3:0.698:1.320:0.041 --format 1920,1080 --drawer $DRW --port 4621 "${X[@]}" --out $W/$n > $W/$n.log 2>&1 < /dev/null; say "$n exit $?"
  done
  python3 -B pale_rim_at_the_hairs_foot.py --draws "$dr:$W/ear.$dr.lit:$W/ear.$dr.grey" --out $G/pale_rim.$dr.json > $G/pale_rim.$dr.txt 2>&1; say "pale_rim $dr exit $?"
  python3 -B wedge_and_dash_px.py --draws "$dr:$W/ear.$dr.lit" --out $G/wedge.$dr.json > $G/wedge.$dr.txt 2>&1; say "wedge $dr exit $?"; }
named gl; say "PART named gl done"
lids gl; say "PART lids gl done"
corner; say "PART corner done"
ear gl; say "PART ear gl done"
named ss; say "PART named ss done"
lids ss; say "PART lids ss done"
ear ss; say "PART ear ss done"
rm -rf $D/__pycache__ $D/from_the_hairs_builder/__pycache__ $S/__pycache__
say "trees: j3 $(cd $J && git status --short | wc -l) main-tracked $(cd $M && git status --short -uno | wc -l) files differing; free $(free) MB; done"
